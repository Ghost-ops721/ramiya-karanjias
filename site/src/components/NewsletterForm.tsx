"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { btnSolid } from "@/lib/buttons";
import { TOPICS } from "@/lib/newsletter-topics";

const field = "admin-field mt-1 w-full px-3 py-2.5 text-[1.05rem]";

/** Topic checkboxes, shared by the sign-up form and the preferences page. */
export function TopicChoices({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {TOPICS.map((t) => (
        <label key={t.id} className="flex items-start gap-2 text-[1.05rem] text-ink">
          <input
            type="checkbox"
            className="mt-1.5 h-4 w-4"
            checked={value.includes(t.id)}
            onChange={(e) => onChange(e.target.checked ? [...value, t.id] : value.filter((x) => x !== t.id))}
          />
          {t.label}
        </label>
      ))}
    </div>
  );
}

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "subscribe", email, name, topics, consent, website: trap.current?.value ?? "", elapsed: Date.now() - shownAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not subscribe. Please try again.");
      setState("sent");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div className="border-2 border-ink bg-paper-deep/60 p-5 text-[1.15rem]" role="status">
        <p className="font-display text-[1.4rem] text-ink">Almost done: please check your email.</p>
        <p className="mt-2 text-ink">
          We have sent a message to <strong>{email}</strong>. Click the button in it to confirm. You will not get any newsletters until you
          do. If you cannot find it, look in your Spam or Promotions folder.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className="border border-rule bg-paper-deep/40 p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-[1.02rem] text-ink-soft">
          Email address
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={field} />
        </label>
        <label className="block text-[1.02rem] text-ink-soft">
          First name <span className="text-[0.92rem]">(optional)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={60} className={field} />
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[1.02rem] text-ink-soft">Topics you would most like to hear about (optional)</legend>
        <div className="mt-2">
          <TopicChoices value={topics} onChange={setTopics} />
        </div>
        <p className="mt-2 text-[0.95rem] text-ink-soft">You will get the main newsletter, plus any special emails on the topics you tick.</p>
      </fieldset>

      <label className="mt-5 flex items-start gap-3 border-t border-rule pt-4 text-[1.02rem] text-ink">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1.5 h-5 w-5 shrink-0" />
        <span>
          I am 18 or older and I agree to receive emails about new articles from Dr. Ramiyar P. Karanjia, and to my email, name and chosen
          topics being used only for this, as explained in the <a href="/privacy" className="text-link underline">privacy notice</a>. I can unsubscribe at any time.
        </span>
      </label>

      <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {error ? <p className="mt-3 text-[1rem] font-semibold text-accent">{error}</p> : null}
      <button type="submit" disabled={state === "busy"} className={`${btnSolid} mt-5`}>
        {state === "busy" ? "Sending…" : "Subscribe"}
      </button>
    </form>
  );
}
