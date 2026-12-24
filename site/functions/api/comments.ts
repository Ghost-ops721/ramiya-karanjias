import { escapeHtml, sendEmail } from "../../src/lib/email";
import { istDay } from "../../src/lib/stats";
import { commit, firestoreConfigured, getArticle, json, newId, underCap } from "../_lib/google";

const MAX_EMAILS_PER_DAY = 40; // keeps a spam wave from flooding his inbox or Brevo's 300/day

/** A visitor's comment: saved as "pending" (shown only after approval) and emailed to Dr. Karanjia. */
export const onRequestPost: PagesFunction<{ ASSETS: Fetcher }> = async (ctx) => {
  if (!firestoreConfigured()) return json({ error: "Comments are not available right now." }, 503);
  let b: Record<string, unknown>;
  try {
    b = await ctx.request.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }

  const slug = String(b.slug ?? "");
  const name = String(b.name ?? "").trim().slice(0, 80);
  const email = String(b.email ?? "").trim().slice(0, 120);
  const text = String(b.text ?? "").trim().slice(0, 5000);
  const parent = typeof b.parent === "string" && /^[\w-]{1,40}$/.test(b.parent) ? b.parent : null;

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || text.length < 2) {
    return json({ error: "Please fill in your comment, name and a valid email." }, 400);
  }
  const article = await getArticle(ctx, slug);
  if (!article) return json({ error: "Article not found." }, 404);

  // Bots fill the hidden "website" box, post within seconds of loading, or paste many links. Pretend success.
  const isSpam = String(b.website ?? "") !== "" || Number(b.elapsed ?? 0) < 3000 || (text.match(/https?:\/\//g) ?? []).length > 2;

  const id = newId();
  await commit([
    {
      doc: `comments/${id}`,
      set: { slug, parent, name, email, text, status: isSpam ? "spam" : "pending", isAuthor: false },
      serverTime: ["createdAt"],
      mustNotExist: true,
    },
  ]);

  if (!isSpam) {
    try {
      if (await underCap(`comment-emails-${istDay()}`, MAX_EMAILS_PER_DAY)) {
        const site = "https://ramiyarkaranjia.com";
        await sendEmail({
          to: process.env.COMMENT_NOTIFY_TO || "ramiyark@gmail.com",
          replyTo: { email, name },
          subject: `New comment on “${article.title}”`,
          html: `<div style="font-family:Georgia,serif;font-size:17px;line-height:1.6;color:#161410">
<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) wrote on <a href="${site}/article/${slug}">${escapeHtml(article.title)}</a>:</p>
<blockquote style="border-left:3px solid #6b2d1a;margin:0;padding:4px 14px;white-space:pre-wrap">${escapeHtml(text)}</blockquote>
<p>It is waiting for your approval. <a href="https://admin.ramiyarkaranjia.com/comments" style="font-weight:bold">Approve or reply in the admin →</a></p>
<p style="color:#555;font-size:14px">Or reply to this email to answer ${escapeHtml(name)} directly.</p></div>`,
        });
      }
    } catch (err) {
      console.error("comment email failed:", err); // the comment itself is saved either way
    }
  }
  return json({ ok: true, id });
};
