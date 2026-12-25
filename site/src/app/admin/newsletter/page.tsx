"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { listArticles, loadNav, type AdminArticle } from "@/components/admin/saveContent";
import { useAdminFetch } from "@/components/admin/useAdminFetch";
import { btnOutline, btnSolid } from "@/lib/buttons";
import { TOPICS } from "@/lib/newsletter-topics";

type Overview = {
  everyone: number;
  topics: { id: string; label: string; count: number }[];
  emailsLeftToday: number | null;
  sent: { id: number; subject: string; status: string; sentDate: string | null; audience: string; delivered: number; opened: number; clicked: number }[];
};

export default function NewsletterAdminPage() {
  const { user } = useAdminAuth();
  const adminFetch = useAdminFetch();
  const [ov, setOv] = useState<Overview | null>(null);
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [sectionOf, setSectionOf] = useState<Map<string, string>>(new Map());
  const [slug, setSlug] = useState("");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState("");

  const refresh = () =>
    adminFetch("/api/admin/newsletter")
      .then((r) => r.json())
      .then((d) => {
        setOv(d);
        setError("");
      })
      .catch((e) => {
        console.error(e);
        setError((e as Error).message);
      });

  useEffect(() => {
    refresh();
    Promise.all([listArticles(), loadNav()])
      .then(([a, n]) => {
        setArticles(a.filter((x) => x.published && !x.trashed).sort((x, y) => (y.updatedAt?.getTime() ?? 0) - (x.updatedAt?.getTime() ?? 0)));
        setSectionOf(new Map(n.sections.flatMap((s) => s.items.map((i) => [i.slug, s.id] as [string, string]))));
      })
      .catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const article = articles.find((a) => a.slug === slug);
  const audience = topic ? ov?.topics.find((t) => t.id === topic) : null;
  const people = audience ? audience.count : (ov?.everyone ?? 0);
  const tooMany = ov?.emailsLeftToday != null && people > ov.emailsLeftToday;
  const suggested = useMemo(() => TOPICS.find((t) => (t.sections as readonly string[]).includes(sectionOf.get(slug) ?? ""))?.id ?? "", [slug, sectionOf]);

  function pick(s: string) {
    setSlug(s);
    setSubject(articles.find((a) => a.slug === s)?.title ?? "");
    setMsg(null);
  }

  async function run(action: "test" | "send") {
    if (action === "send" && !confirm(`Send “${subject}” to ${people} people now? This cannot be undone.`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await adminFetch("/api/admin/newsletter", { method: "POST", body: JSON.stringify({ action, slug, topic: topic || null, subject, note }) });
      const d = await r.json();
      setMsg({ ok: true, text: action === "test" ? `Test email sent to ${d.to}. Check your inbox.` : `Sent to ${people} people. Opens and clicks will appear below.` });
      if (action === "send") {
        setSlug("");
        setNote("");
        refresh();
      }
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const field = "admin-field mt-1 w-full px-3 py-2 text-[1rem]";
  return (
    <div className="max-w-5xl">
      <h1 className="text-[1.8rem] font-normal text-ink">Newsletter</h1>
      <p className="mt-1 max-w-3xl text-ink-soft">
        Email a new article to subscribers. People join from the website and confirm by email; every email lets them change topics or
        unsubscribe.
      </p>
      {error ? (
        <div className="mt-4 max-w-3xl text-[#d63638]" role="alert">
          <p className="font-semibold">Could not load the newsletter. Please refresh.</p>
          <p className="mt-1 break-words text-[0.95rem]">{error}</p>
        </div>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="border border-rule bg-white">
          <h2 className="border-b border-rule px-4 py-3 text-[1.08rem] font-semibold text-ink">Send an article</h2>
          <div className="space-y-4 p-4">
            <label className="block text-[1rem] text-ink-soft">
              1. Article
              <select value={slug} onChange={(e) => pick(e.target.value)} className={field}>
                <option value="">Choose an article…</option>
                {articles.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-[1rem] text-ink-soft">
              2. Send to
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
                <option value="">Everyone ({ov?.everyone ?? "…"})</option>
                {ov?.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    Only people interested in {t.label} ({t.count})
                  </option>
                ))}
              </select>
              {slug && suggested && suggested !== topic ? (
                <button type="button" onClick={() => setTopic(suggested)} className="mt-1 text-[0.95rem] text-link underline">
                  This article fits “{TOPICS.find((t) => t.id === suggested)!.label}”: send only to those readers?
                </button>
              ) : null}
            </label>
            <label className="block text-[1rem] text-ink-soft">
              3. Email subject
              <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} className={field} />
            </label>
            <label className="block text-[1rem] text-ink-soft">
              4. A short note from you (optional, shown above the article summary)
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} maxLength={2000} className={field} />
            </label>
            {tooMany ? (
              <p className="font-semibold text-[#d63638]">
                Only {ov!.emailsLeftToday} emails can be sent today on the free plan. Choose a topic, or send tomorrow.
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!article || busy} onClick={() => run("test")} className={`${btnOutline} px-4 py-2`}>
                Send me a test ({user?.email})
              </button>
              <button type="button" disabled={!article || busy || tooMany || !people} onClick={() => run("send")} className={`${btnSolid} px-4 py-2`}>
                Send to {people} people
              </button>
            </div>
            {msg ? (
              <p className={`font-semibold ${msg.ok ? "text-[#00a32a]" : "text-[#d63638]"}`} role="status">
                {msg.text}
              </p>
            ) : null}
          </div>
        </section>

        <section className="border border-rule bg-white">
          <h2 className="border-b border-rule px-4 py-3 text-[1.08rem] font-semibold text-ink">Subscribers</h2>
          <div className="p-4">
            <p className="text-[1.05rem] text-ink">
              <strong>{ov?.everyone ?? "…"}</strong> people get the newsletter.
            </p>
            <p className="mt-3 text-[0.98rem] text-ink-soft">Topics they asked for (people can pick several, or none):</p>
            <ul className="mt-2 divide-y divide-[#f0f0f1]">
              {ov?.topics.map((t) => (
                <li key={t.id} className="flex justify-between py-1.5 text-[1rem]">
                  <span>{t.label}</span>
                  <span className="tabular-nums">{t.count}</span>
                </li>
              ))}
            </ul>
            {ov?.emailsLeftToday != null ? <p className="mt-4 text-[0.95rem] text-ink-soft">Emails left today (free plan): {ov.emailsLeftToday}</p> : null}
          </div>
        </section>
      </div>

      <section className="mt-5 border border-rule bg-white">
        <h2 className="border-b border-rule px-4 py-3 text-[1.08rem] font-semibold text-ink">Sent newsletters</h2>
        <div className="overflow-x-auto p-4">
          {ov && !ov.sent.length ? <p className="text-ink-soft">Nothing sent yet.</p> : null}
          {ov?.sent.length ? (
            <table className="w-full text-left text-[0.98rem]">
              <thead className="text-ink-soft">
                <tr>
                  <th className="py-1 pr-3 font-normal">Subject</th>
                  <th className="py-1 pr-3 font-normal">To</th>
                  <th className="py-1 pr-3 font-normal">Sent</th>
                  <th className="py-1 pr-3 text-right font-normal">Delivered</th>
                  <th className="py-1 pr-3 text-right font-normal">Opened</th>
                  <th className="py-1 text-right font-normal">Clicked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f1]">
                {ov.sent.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 pr-3">{c.subject}</td>
                    <td className="py-2 pr-3">{c.audience}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{c.sentDate ? new Date(c.sentDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : c.status}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{c.delivered}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{c.opened}</td>
                    <td className="py-2 text-right tabular-nums">{c.clicked}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      </section>
    </div>
  );
}
