import { adminDb, isFirebaseConfigured } from "@/lib/firebase-admin";
import { ALL_LISTS, MAIN_LIST, NOTICE_VERSION, SITE, TOPICS, brevo, checkToken, tokenFor, validEmail } from "@/lib/newsletter";
import { istDay } from "@/lib/stats";

const DOI_TEMPLATE = 1; // Brevo template "Newsletter – please confirm" (tag: optin)
const MAX_OPTINS_PER_DAY = 60; // Brevo free plan sends 300 emails/day in total
const json = (body: object, status = 200) => Response.json(body, { status });
const topicLists = (ids: unknown) => TOPICS.filter((t) => Array.isArray(ids) && ids.includes(t.id)).map((t) => t.list);
const contactPath = (email: string) => `/contacts/${encodeURIComponent(email)}?identifierType=email_id`;

/**
 * Newsletter actions from the public site:
 * - subscribe: sends a "please confirm" email; the reader is added only after clicking it (double opt-in).
 * - save: change topics (needs the private link's token).
 * - delete: unsubscribe and erase the reader's details from Brevo (needs the token).
 */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }
  const email = String(b.email ?? "").trim().toLowerCase().replace(/ /g, "+"); // "+" in a link arrives as a space
  if (!validEmail(email)) return json({ error: "Please enter a valid email address." }, 400);

  try {
    if (b.action === "subscribe") {
      if (b.consent !== true) return json({ error: "Please tick the box to agree before subscribing." }, 400);
      // Bots fill the hidden box or submit within seconds. Pretend success.
      if (String(b.website ?? "") !== "" || Number(b.elapsed ?? 0) < 3000) return json({ ok: true });
      if (isFirebaseConfigured() && !(await underDailyCap())) {
        return json({ error: "Too many sign-ups today. Please try again tomorrow." }, 429);
      }
      const name = String(b.name ?? "").trim().slice(0, 60);
      await brevo("/contacts/doubleOptinConfirmation", {
        method: "POST",
        body: {
          email,
          includeListIds: [MAIN_LIST, ...topicLists(b.topics)],
          templateId: DOI_TEMPLATE,
          redirectionUrl: `${SITE}/newsletter/confirmed`,
          attributes: {
            ...(name ? { FIRSTNAME: name } : {}),
            NL_TOKEN: tokenFor(email),
            CONSENT: `${new Date().toISOString()} website form, ${NOTICE_VERSION}`,
          },
        },
      });
      return json({ ok: true });
    }

    if (!checkToken(email, String(b.token ?? ""))) return json({ error: "This link is not valid. Please use the link in your newsletter email." }, 403);

    if (b.action === "save") {
      const keep = topicLists(b.topics);
      await brevo(contactPath(email), {
        method: "PUT",
        body: { listIds: [MAIN_LIST, ...keep], unlinkListIds: TOPICS.map((t) => t.list).filter((l) => !keep.includes(l)) },
      });
      return json({ ok: true });
    }
    if (b.action === "delete") {
      await brevo(contactPath(email), { method: "DELETE" });
      return json({ ok: true });
    }
    return json({ error: "Bad request" }, 400);
  } catch (err) {
    if ((err as { status?: number }).status === 404) return json({ error: "We could not find this subscription. It may already be removed." }, 404);
    console.error("newsletter failed:", err);
    return json({ error: "Something went wrong. Please try again later." }, 500);
  }
}

/** Current subscription for the preferences page (needs the token). */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const email = (u.searchParams.get("e") ?? "").trim().toLowerCase().replace(/ /g, "+");
  if (!validEmail(email) || !checkToken(email, u.searchParams.get("t") ?? "")) return json({ error: "invalid" }, 403);
  try {
    const c = await brevo<{ listIds: number[]; emailBlacklisted: boolean }>(contactPath(email));
    const lists = c.listIds.filter((l) => ALL_LISTS.includes(l));
    return json({ subscribed: !c.emailBlacklisted && lists.includes(MAIN_LIST), topics: TOPICS.filter((t) => lists.includes(t.list)).map((t) => t.id) });
  } catch (err) {
    if ((err as { status?: number }).status === 404) return json({ subscribed: false, topics: [] });
    console.error("newsletter lookup failed:", err);
    return json({ error: "failed" }, 500);
  }
}

async function underDailyCap() {
  const db = adminDb();
  const counter = db.collection("meta").doc(`newsletter-optins-${istDay()}`);
  return db.runTransaction(async (t) => {
    const n = Number((await t.get(counter)).get("n") ?? 0);
    if (n >= MAX_OPTINS_PER_DAY) return false;
    t.set(counter, { n: n + 1 }, { merge: true });
    return true;
  });
}
