import { FieldValue } from "firebase-admin/firestore";
import { adminDb, isFirebaseConfigured } from "@/lib/firebase-admin";
import { EVENT_NAMES, TRACKED_PATH, istDay } from "@/lib/stats";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|monitor/i;
const OWN = /(^|\.)ramiyarkaranjia\.com$|^localhost$|\.vercel\.app$/;
const done = () => new Response(null, { status: 204 });

/** Cookieless page-view / event counter → stats/{day}. Stores counts only: no IPs, no cookies. */
export async function POST(req: Request) {
  if (!isFirebaseConfigured()) return done();
  const ua = req.headers.get("user-agent") ?? "";
  const origin = req.headers.get("origin") ?? req.headers.get("referer") ?? "";
  let originHost = "";
  try {
    originHost = new URL(origin).hostname;
  } catch {}
  // ponytail: origin + UA checks stop casual junk, not a determined spammer; add rate limiting if stats ever look gamed.
  if (!ua || BOT.test(ua) || !OWN.test(originHost)) return done();

  let b: { p?: unknown; v?: unknown; r?: unknown; e?: unknown; l?: unknown };
  try {
    b = JSON.parse(await req.text());
  } catch {
    return new Response(null, { status: 400 });
  }

  const inc = FieldValue.increment(1);
  const data: Record<string, unknown> = { day: istDay() };

  if (typeof b.e === "string" && b.e in EVENT_NAMES) {
    const label = String(b.l ?? "").replace(/[^\w .\-()]/g, "").slice(0, 80) || "-";
    data.events = { [`${EVENT_NAMES[b.e as keyof typeof EVENT_NAMES]} · ${label}`]: inc };
  } else {
    const path = typeof b.p === "string" ? b.p : "";
    if (!TRACKED_PATH.test(path)) return done();
    data.views = inc;
    data.pages = { [path]: inc };
    if (b.v === 1) data.visitors = inc;
    // Referrer is sent only on the landing page of a visit, so this counts where visits came from.
    if (typeof b.r === "string") {
      let host = "(direct)";
      try {
        const h = new URL(b.r).hostname.replace(/^www\./, "");
        if (h && !OWN.test(h)) host = h;
      } catch {}
      data.refs = { [host.slice(0, 80)]: inc };
    }
    const country = req.headers.get("x-vercel-ip-country");
    if (country && /^[A-Z]{2}$/.test(country)) data.countries = { [country]: inc };
  }

  try {
    await adminDb().collection("stats").doc(data.day as string).set(data, { merge: true });
  } catch (err) {
    console.error("track failed:", err);
  }
  return done();
}
