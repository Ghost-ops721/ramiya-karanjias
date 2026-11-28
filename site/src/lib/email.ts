/**
 * Transactional email via Brevo (free plan: 300 emails/day).
 * Needs BREVO_API_KEY and EMAIL_FROM (a sender verified in Brevo). Without them it only logs.
 */
export async function sendEmail(msg: { to: string; subject: string; html: string; replyTo?: { email: string; name?: string } }) {
  const key = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.log(`[email not configured] would send "${msg.subject}" to ${msg.to}`);
    return false;
  }
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: from, name: "Ramiyar Karanjia website" },
      to: [{ email: msg.to }],
      subject: msg.subject,
      htmlContent: msg.html,
      ...(msg.replyTo ? { replyTo: msg.replyTo } : {}),
    }),
  });
  if (!res.ok) console.error("Brevo send failed:", res.status, await res.text().catch(() => ""));
  return res.ok;
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
