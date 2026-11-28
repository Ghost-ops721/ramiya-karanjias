import { getArticle } from "@/lib/content";
import { verifyAdminIdToken } from "@/lib/firebase-admin";
import { MAIN_LIST, REPLY_TO, SENDER, SITE, TOPICS, brevo, newsletterHtml, tokenFor } from "@/lib/newsletter";

const json = (body: object, status = 200) => Response.json(body, { status });
type Campaign = { id: number; name: string; subject: string; status: string; sentDate?: string; recipients?: { lists?: number[] }; statistics?: { globalStats?: Record<string, number> } };

async function admin(req: Request) {
  const h = req.headers.get("authorization") ?? "";
  return verifyAdminIdToken(h.startsWith("Bearer ") ? h.slice(7) : "");
}

/** Subscriber counts per list, today's sending allowance, and the last newsletters with opens/clicks. */
export async function GET(req: Request) {
  try {
    await admin(req);
  } catch {
    return json({ error: "Forbidden" }, 403);
  }
  try {
    const [lists, account, campaigns] = await Promise.all([
      brevo<{ lists: { id: number; uniqueSubscribers: number }[] }>("/contacts/folders/3/lists?limit=50"),
      brevo<{ plan: { type: string; credits: number }[] }>("/account"),
      brevo<{ campaigns?: Campaign[] }>("/emailCampaigns?limit=10&sort=desc&statistics=globalStats"),
    ]);
    const count = (id: number) => lists.lists.find((l) => l.id === id)?.uniqueSubscribers ?? 0;
    return json({
      everyone: count(MAIN_LIST),
      topics: TOPICS.map((t) => ({ id: t.id, label: t.label, count: count(t.list) })),
      emailsLeftToday: account.plan.find((p) => p.type === "free")?.credits ?? null,
      sent: (campaigns.campaigns ?? []).map((c) => ({
        id: c.id,
        subject: c.subject,
        status: c.status,
        sentDate: c.sentDate ?? null,
        audience: c.recipients?.lists?.includes(MAIN_LIST) ? "Everyone" : (TOPICS.find((t) => c.recipients?.lists?.includes(t.list))?.label ?? "-"),
        delivered: c.statistics?.globalStats?.delivered ?? 0,
        opened: c.statistics?.globalStats?.uniqueViews ?? 0,
        clicked: c.statistics?.globalStats?.uniqueClicks ?? 0,
      })),
    });
  } catch (err) {
    console.error("newsletter overview failed:", err);
    return json({ error: "Could not reach Brevo" }, 502);
  }
}

/** { action: "test" | "send", slug, topic: id | null, subject, note } */
export async function POST(req: Request) {
  let who: { email?: string };
  try {
    who = await admin(req);
  } catch {
    return json({ error: "Forbidden" }, 403);
  }
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const article = await getArticle(String(b.slug ?? ""));
  if (!article) return json({ error: "Article not found" }, 404);
  const topic = TOPICS.find((t) => t.id === b.topic) ?? null;
  const subject = String(b.subject ?? "").trim().slice(0, 150) || article.title;
  const note = String(b.note ?? "").trim().slice(0, 2000);

  try {
    if (b.action === "test") {
      // Same email, with the subscriber-only links pointing at the admin's own settings.
      const html = newsletterHtml(article, note, topic?.label ?? null)
        .replaceAll("{{ unsubscribe }}", `${SITE}/newsletter`)
        .replace("{{ contact.EMAIL }}", encodeURIComponent(who.email!))
        .replace("{{ contact.NL_TOKEN }}", tokenFor(who.email!));
      await brevo("/smtp/email", { method: "POST", body: { sender: SENDER, replyTo: { email: REPLY_TO }, to: [{ email: who.email }], subject: `[TEST] ${subject}`, htmlContent: html } });
      return json({ ok: true, to: who.email });
    }
    if (b.action === "send") {
      const { id } = await brevo<{ id: number }>("/emailCampaigns", {
        method: "POST",
        body: {
          name: `${article.title} → ${topic?.label ?? "Everyone"} (${new Date().toISOString().slice(0, 10)})`,
          subject,
          sender: SENDER,
          replyTo: REPLY_TO,
          htmlContent: newsletterHtml(article, note, topic?.label ?? null),
          recipients: { listIds: [topic?.list ?? MAIN_LIST] },
        },
      });
      await brevo(`/emailCampaigns/${id}/sendNow`, { method: "POST" });
      return json({ ok: true, id });
    }
    return json({ error: "Bad request" }, 400);
  } catch (err) {
    console.error("newsletter send failed:", err);
    return json({ error: (err as Error).message.slice(0, 300) }, 502);
  }
}
