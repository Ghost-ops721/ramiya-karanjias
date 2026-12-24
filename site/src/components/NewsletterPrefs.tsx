"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TopicChoices } from "@/components/NewsletterForm";
import { btnOutline, btnSolid } from "@/lib/buttons";

type Loaded = { subscribed: boolean; topics: string[] } | "invalid" | "error" | null;

/** Opened from the link at the bottom of every newsletter: change topics, or unsubscribe and delete. */
/** Reads ?e=&t= from the link in the browser (the page itself is static). */
export function NewsletterPrefsFromLink() {
  const q = useSearchParams();
  return <NewsletterPrefs email={(q.get("e") ?? "").replace(/ /g, "+")} token={q.get("t") ?? ""} />;
}

export function NewsletterPrefs({ email, token }: { email: string; token: string }) {
  const [loaded, setLoaded] = useState<Loaded>(null);
  const [topics, setTopics] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    fetch(`/api/newsletter?e=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`)
      .then(async (r) => {
        if (r.status === 403) return setLoaded("invalid");
        if (!r.ok) return setLoaded("error");
        const d = await r.json();
        setLoaded(d);
        setTopics(d.topics);
      })
      .catch(() => setLoaded("error"));
  }, [email, token]);

  async function act(action: "save" | "delete") {
    if (action === "delete" && !confirm("Unsubscribe and delete your email address and settings? This cannot be undone.")) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, email, token, topics }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Something went wrong. Please try again.");
      if (action === "delete") setDeleted(true);
      else setMsg("Saved. Thank you.");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const text = "mt-4 text-[1.15rem] text-ink";
  if (loaded === null) return <p className={text}>Loading…</p>;
  if (loaded === "invalid")
    return (
      <p className={text}>
        This link is not complete. Please use the “Choose your topics” link at the bottom of any newsletter email, or write to{" "}
        <a href="mailto:ramiyark@gmail.com" className="text-link underline">ramiyark@gmail.com</a>.
      </p>
    );
  if (loaded === "error") return <p className={text}>We could not load your settings right now. Please try again later.</p>;
  if (deleted || !loaded.subscribed)
    return (
      <div className={text}>
        <p>{deleted ? "Done. You are unsubscribed and your details have been deleted." : `${email} is not subscribed.`}</p>
        <p className="mt-4">
          <Link href="/newsletter" className="text-link underline">Subscribe again</Link> · <Link href="/" className="text-link underline">Back to the website</Link>
        </p>
      </div>
    );

  return (
    <div className="mt-4">
      <p className="text-[1.15rem] text-ink">
        Subscribed as <strong>{email}</strong>.
      </p>
      <section className="mt-6 border border-rule bg-paper-deep/40 p-4 sm:p-6">
        <h2 className="font-display text-[1.35rem] text-ink">Topics you would most like to hear about</h2>
        <div className="mt-3">
          <TopicChoices value={topics} onChange={setTopics} />
        </div>
        <button type="button" disabled={busy} onClick={() => act("save")} className={`${btnSolid} mt-5`}>
          Save my topics
        </button>
        {msg ? (
          <p className="mt-3 text-[1.05rem] font-semibold text-ink" role="status">
            {msg}
          </p>
        ) : null}
      </section>
      <section className="mt-6 border border-rule p-4 sm:p-6">
        <h2 className="font-display text-[1.35rem] text-ink">Stop the newsletter</h2>
        <p className="mt-2 text-[1.05rem] text-ink-soft">This unsubscribes you and deletes your email address, name and topics from our list.</p>
        <button type="button" disabled={busy} onClick={() => act("delete")} className={`${btnOutline} mt-4`}>
          Unsubscribe and delete my details
        </button>
      </section>
      <p className="mt-6 text-[1rem] text-ink-soft">
        <a href="/privacy" className="text-link underline">Privacy notice</a>
      </p>
    </div>
  );
}
