import { createHmac, timingSafeEqual } from "crypto";
import { escapeHtml } from "@/lib/email";

export { ALL_LISTS, MAIN_LIST, TOPICS } from "@/lib/newsletter-topics";
export const SENDER = { name: "Dr. Ramiyar P. Karanjia", email: "newsletter@ramiyarkaranjia.com" };
export const REPLY_TO = "ramiyark@gmail.com";
/** Bump when the privacy notice changes in a way that matters; stored with each consent. */
export const NOTICE_VERSION = "privacy-2026-11-29";
export const SITE = "https://ramiyarkaranjia.com";

export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 120;

/** Calls the Brevo REST API. Throws with Brevo's message on failure. */
export async function brevo<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch(`https://api.brevo.com/v3${path}`, {
    method: init.method ?? "GET",
    headers: { "api-key": key, accept: "application/json", ...(init.body ? { "content-type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw Object.assign(new Error(`Brevo ${res.status}: ${await res.text()}`), { status: res.status });
  return (res.status === 204 ? null : await res.json()) as T;
}

/**
 * Per-subscriber token for the "choose topics / unsubscribe" link, so nobody can change someone else's
 * settings by guessing an email. Stored on the Brevo contact as NL_TOKEN for use in newsletter links.
 */
export function tokenFor(email: string) {
  const secret = process.env.NEWSLETTER_SECRET;
  if (!secret) throw new Error("NEWSLETTER_SECRET is not set");
  return createHmac("sha256", secret).update(email.trim().toLowerCase()).digest("base64url").slice(0, 24);
}
export function checkToken(email: string, token: string) {
  try {
    const a = Buffer.from(tokenFor(email));
    const b = Buffer.from(token);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** The newsletter email. {{ … }} tags are filled in by Brevo for each subscriber. */
export function newsletterHtml(a: { slug: string; title: string; excerpt: string }, note: string, topic: string | null) {
  const url = `${SITE}/article/${a.slug}`;
  const p = (t: string) => `<p style="margin:0 0 16px">${escapeHtml(t).replace(/\n/g, "<br>")}</p>`;
  return `<!doctype html><html><body style="margin:0;background:#f6f1e7">
<div style="font-family:Georgia,serif;font-size:19px;line-height:1.6;color:#161410;max-width:600px;margin:0 auto;padding:28px 22px;background:#fffdf8">
<p style="font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#6b2d1a;margin:0 0 6px">Ramiyar Karanjia${topic ? ` · ${escapeHtml(topic)}` : ""}</p>
<h1 style="font-size:28px;line-height:1.25;font-weight:normal;margin:0 0 18px"><a href="${url}" style="color:#161410;text-decoration:none">${escapeHtml(a.title)}</a></h1>
${note ? note.split(/\n{2,}/).map(p).join("") : ""}
${a.excerpt ? `<p style="margin:0 0 16px;color:#333">${escapeHtml(a.excerpt)}</p>` : ""}
<p style="margin:26px 0"><a href="${url}" style="background:#6b2d1a;color:#ffffff;padding:14px 26px;text-decoration:none;font-weight:bold;border-radius:4px;display:inline-block">Read the full article</a></p>
<hr style="border:0;border-top:1px solid #e3dccd;margin:28px 0 18px">
<p style="font-size:14px;color:#666;margin:0 0 8px">You receive this because you subscribed to new articles from ramiyarkaranjia.com.</p>
<p style="font-size:14px;color:#666;margin:0 0 8px"><a href="${SITE}/newsletter/preferences?e={{ contact.EMAIL }}&amp;t={{ contact.NL_TOKEN }}" style="color:#6b2d1a">Choose your topics or delete your details</a> · <a href="{{ unsubscribe }}" style="color:#6b2d1a">Unsubscribe</a> · <a href="${SITE}/privacy" style="color:#6b2d1a">Privacy notice</a></p>
<p style="font-size:14px;color:#666;margin:0">Dr. Ramiyar P. Karanjia, Dadar Athornan Institute, Dadar (East), Mumbai 400 014, India · Reply to this email to write to Dr. Karanjia.</p>
</div></body></html>`;
}
