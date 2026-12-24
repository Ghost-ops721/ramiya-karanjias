/**
 * Firestore (REST) and Firebase-login checks for Cloudflare Pages Functions.
 * firebase-admin does not run on Cloudflare, so this signs the service-account token itself with jose.
 * Env (Cloudflare secrets): FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY, ADMIN_EMAILS.
 * FIRESTORE_EMULATOR_HOST (local tests only) sends Firestore calls to the emulator instead.
 */
import { SignJWT, createRemoteJWKSet, decodeJwt, importPKCS8, jwtVerify, type JWTPayload } from "jose";

const env = (k: string): string => process.env[k] ?? "";
const projectId = () => env("FIREBASE_ADMIN_PROJECT_ID") || "ramiyar-karanjia";
const docRoot = () => `projects/${projectId()}/databases/(default)/documents`;
const apiBase = () =>
  env("FIRESTORE_EMULATOR_HOST") ? `http://${env("FIRESTORE_EMULATOR_HOST")}/v1` : "https://firestore.googleapis.com/v1";

export const firestoreConfigured = () =>
  Boolean(env("FIRESTORE_EMULATOR_HOST") || (env("FIREBASE_ADMIN_CLIENT_EMAIL") && env("FIREBASE_ADMIN_PRIVATE_KEY")));

let token: { value: string; exp: number } | null = null; // reused by later requests in the same isolate
async function accessToken(): Promise<string> {
  if (env("FIRESTORE_EMULATOR_HOST")) return "owner";
  const now = Math.floor(Date.now() / 1000);
  if (token && token.exp - 60 > now) return token.value;
  const key = await importPKCS8(env("FIREBASE_ADMIN_PRIVATE_KEY").replace(/\\n/g, "\n"), "RS256");
  const assertion = await new SignJWT({ scope: "https://www.googleapis.com/auth/datastore" })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(env("FIREBASE_ADMIN_CLIENT_EMAIL"))
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(key);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!res.ok) throw new Error(`Google token ${res.status}: ${await res.text()}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: j.access_token, exp: now + j.expires_in };
  return token.value;
}

/** A map key as one Firestore field-path segment (keys here contain "/", "|", "·", spaces). */
const seg = (k: string) => (/^[a-zA-Z_][a-zA-Z_0-9]*$/.test(k) ? k : "`" + k.replace(/[`\\]/g, "\\$&") + "`");
export const fieldPath = (...keys: string[]) => keys.map(seg).join(".");

type Value = { stringValue: string } | { booleanValue: boolean } | { nullValue: null } | { integerValue: string };
export const val = (v: string | boolean | null | number): Value =>
  v === null ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(v) } : { stringValue: v };

export type Write = {
  /** "collection/docId" */
  doc: string;
  /** plain top-level fields to set (merged: other fields are kept) */
  set?: Record<string, string | boolean | null | number>;
  /** field paths (see fieldPath) to add 1 to */
  increment?: string[];
  serverTime?: string[];
  mustNotExist?: boolean;
};

/** One atomic commit. Returns each write's transform results (e.g. a counter's new value). */
export async function commit(writes: Write[]): Promise<{ transformResults?: { integerValue?: string }[] }[]> {
  const body = {
    writes: writes.map((w) => ({
      update: { name: `${docRoot()}/${w.doc}`, fields: Object.fromEntries(Object.entries(w.set ?? {}).map(([k, v]) => [k, val(v)])) },
      updateMask: { fieldPaths: Object.keys(w.set ?? {}).map((k) => seg(k)) },
      updateTransforms: [
        ...(w.increment ?? []).map((fieldPath) => ({ fieldPath, increment: { integerValue: "1" } })),
        ...(w.serverTime ?? []).map((fieldPath) => ({ fieldPath, setToServerValue: "REQUEST_TIME" })),
      ],
      ...(w.mustNotExist ? { currentDocument: { exists: false } } : {}),
    })),
  };
  const res = await fetch(`${apiBase()}/${docRoot()}:commit`, {
    method: "POST",
    headers: { authorization: `Bearer ${await accessToken()}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Firestore commit ${res.status}: ${await res.text()}`);
  return ((await res.json()) as { writeResults: { transformResults?: { integerValue?: string }[] }[] }).writeResults;
}

/** Adds 1 to counter doc `meta/{name}` and says whether it is still within `max` (for daily caps). */
export async function underCap(name: string, max: number): Promise<boolean> {
  const [r] = await commit([{ doc: `meta/${name}`, increment: ["n"] }]);
  return Number(r.transformResults?.[0]?.integerValue ?? 0) <= max;
}

/** Firestore-style 20-character id. */
export const newId = () => {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => abc[b % abc.length]).join("");
};

const firebaseJwks = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

/** Checks a Firebase login token (from the admin) and that its email is on ADMIN_EMAILS. Throws otherwise. */
export async function verifyAdmin(req: Request): Promise<JWTPayload & { email: string }> {
  const h = req.headers.get("authorization") ?? "";
  const idToken = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!idToken) throw new Error("No login token");
  // The local Auth emulator issues unsigned tokens; FIREBASE_AUTH_EMULATOR_HOST is never set in production.
  const payload = env("FIREBASE_AUTH_EMULATOR_HOST")
    ? decodeJwt(idToken)
    : (await jwtVerify(idToken, firebaseJwks, { issuer: `https://securetoken.google.com/${projectId()}`, audience: projectId() })).payload;
  const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
  const allowed = env("ADMIN_EMAILS").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!email || !allowed.includes(email)) throw new Error("Not an allowlisted admin");
  return { ...payload, email };
}

/** Title + excerpt of a published article, from /articles.json written at build time (no Firestore read). */
export async function getArticle(ctx: { request: Request; env: { ASSETS: { fetch: typeof fetch } } }, slug: string) {
  const res = await ctx.env.ASSETS.fetch(new URL("/articles.json", ctx.request.url));
  if (!res.ok) return null;
  const all = (await res.json()) as Record<string, { title: string; excerpt: string }>;
  return Object.hasOwn(all, slug) ? { slug, ...all[slug] } : null;
}

export const json = (body: object, status = 200) => Response.json(body, { status });
