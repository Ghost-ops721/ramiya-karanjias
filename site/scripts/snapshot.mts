/**
 * Reads everything the public site shows from Firestore ONCE and writes .snapshot.json for `next build`.
 * Without it every page would read Firestore during the build (~1,500+ reads per build; free plan: 50k/day).
 *
 * Credentials: FIREBASE_ADMIN_PROJECT_ID / _CLIENT_EMAIL / _PRIVATE_KEY (CI), else gcloud application-default (this Mac).
 * Run: npx tsx scripts/snapshot.mts
 */
import { writeFileSync } from "fs";
import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || "ramiyar-karanjia";
const email = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const key = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
initializeApp({ projectId, credential: email && key ? cert({ projectId, clientEmail: email, privateKey: key }) : applicationDefault() });
const db = getFirestore();

const [articles, settings, nav, comments] = await Promise.all([
  db.collection("articles").select("slug", "title", "source", "content", "published").get(),
  db.collection("settings").doc("site").get(),
  db.collection("nav").doc("sections").get(),
  db.collection("comments").where("status", "==", "approved").get(),
]);
if (articles.empty) throw new Error("No articles in Firestore: refusing to build an empty site");

const bySlug: Record<string, unknown[]> = {};
for (const d of comments.docs) {
  const c = d.data();
  (bySlug[c.slug] ??= []).push({
    id: d.id,
    parent: c.parent ?? null,
    name: String(c.name ?? ""),
    text: String(c.text ?? ""),
    createdAt: c.createdAt?.toDate?.().toISOString() ?? new Date(0).toISOString(),
    isAuthor: c.isAuthor === true,
  });
}

writeFileSync(
  ".snapshot.json",
  JSON.stringify({
    articles: Object.fromEntries(articles.docs.map((d) => [d.id, d.data()])),
    settings: settings.data() ?? null,
    nav: nav.data() ?? null,
    comments: bySlug,
  }),
);
console.log(`snapshot: ${articles.size} articles, ${comments.size} approved comments, ${articles.size + comments.size + 2} reads`);
