"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PublicComment } from "@/lib/comments";
import { btnSolid } from "@/lib/buttons";

type Shown = PublicComment & { pending?: boolean };

const when = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} at ${d
    .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    .toLowerCase()}`;
};

/** WordPress.com-style comments: "N thoughts on …", Reply links, and a simple "Leave a comment" form. */
export function Comments({ slug, title, initial }: { slug: string; title: string; initial: PublicComment[] }) {
  const [comments, setComments] = useState<Shown[]>(initial);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const approved = comments.filter((c) => !c.pending).length;

  const posted = (c: Shown) => {
    setComments((cs) => [...cs, c]);
    setReplyTo(null);
  };
  const formFor = (parent: string | null, replyName?: string) => (
    <CommentForm slug={slug} parent={parent} replyName={replyName} onPosted={posted} onCancel={() => setReplyTo(null)} />
  );

  return (
    <section id="comments" className="mt-12 border-t border-rule pt-8">
      {approved ? (
        <h2 className="mb-6 font-display text-[1.6rem] text-ink">
          {approved === 1 ? "One thought" : `${approved} thoughts`} on “{title}”
        </h2>
      ) : null}
      <Thread comments={comments} parent={null} depth={0} replyTo={replyTo} onReply={setReplyTo} formFor={formFor} />
      {replyTo === null ? formFor(null) : null}
    </section>
  );
}

function Thread({
  comments,
  parent,
  depth,
  replyTo,
  onReply,
  formFor,
}: {
  comments: Shown[];
  parent: string | null;
  depth: number;
  replyTo: string | null;
  onReply: (id: string) => void;
  formFor: (parent: string, replyName: string) => React.ReactNode;
}) {
  const list = comments.filter((c) => (c.parent ?? null) === parent);
  if (!list.length) return null;
  return (
    <ol className={depth ? "mt-4 space-y-4 border-l-2 border-rule pl-4 sm:pl-6" : "space-y-6"}>
      {list.map((c) => (
        <li key={c.id} id={`comment-${c.id}`}>
          <article className={`border border-rule p-4 ${c.isAuthor ? "bg-paper-deep/70" : "bg-paper/60"}`}>
            <p className="text-[1.05rem]">
              <strong className="text-ink">{c.name}</strong>
              {c.isAuthor ? <span className="ml-2 rounded-sm border border-accent px-1.5 py-0.5 text-[0.8rem] text-accent">Author</span> : null}
              <span className="ml-2 text-[0.92rem] text-ink-soft">{when(c.createdAt)}</span>
            </p>
            {c.pending ? <p className="mt-1 text-[0.98rem] italic text-accent">Your comment is awaiting moderation.</p> : null}
            <p className="mt-2 whitespace-pre-wrap text-[1.05rem] leading-relaxed text-ink">{c.text}</p>
            {!c.pending && depth < 4 ? (
              <button type="button" onClick={() => onReply(c.id)} className="mt-2 text-[1rem] font-semibold text-link underline-offset-4 hover:underline">
                Reply
              </button>
            ) : null}
          </article>
          {replyTo === c.id ? formFor(c.id, c.name) : null}
          <Thread comments={comments} parent={c.id} depth={depth + 1} replyTo={replyTo} onReply={onReply} formFor={formFor} />
        </li>
      ))}
    </ol>
  );
}

function CommentForm({
  slug,
  parent,
  replyName,
  onPosted,
  onCancel,
}: {
  slug: string;
  parent: string | null;
  replyName?: string;
  onPosted: (c: Shown) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
    // Name/email are kept on this device only if the visitor ticked "Remember me" (opt-in).
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage only exists after hydration */
    try {
      const n = localStorage.getItem("rk-comment-name");
      const m = localStorage.getItem("rk-comment-email");
      if (n) setName(n);
      if (m) setEmail(m);
      if (n || m) setRemember(true);
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, parent, name, email, text, website: trap.current?.value ?? "", elapsed: Date.now() - shownAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not post your comment. Please try again.");
      try {
        if (remember) {
          localStorage.setItem("rk-comment-name", name);
          localStorage.setItem("rk-comment-email", email);
        } else {
          localStorage.removeItem("rk-comment-name");
          localStorage.removeItem("rk-comment-email");
        }
      } catch {}
      onPosted({ id: data.id ?? String(Date.now()), parent, name, text, createdAt: new Date().toISOString(), isAuthor: false, pending: true });
      setText("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const field = "admin-field mt-1 w-full px-3 py-2.5 text-[1.05rem]";
  return (
    <form onSubmit={submit} className="mt-4 border border-rule bg-paper-deep/40 p-4 sm:p-5" id={parent ? undefined : "respond"}>
      <h3 className="font-display text-[1.35rem] text-ink">
        {parent ? `Leave a Reply to ${replyName}` : "Leave a comment"}
        {parent ? (
          <button type="button" onClick={onCancel} className="ml-3 text-[0.95rem] font-normal text-link underline">
            Cancel reply
          </button>
        ) : null}
      </h3>
      <textarea required value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="Enter your comment here..." aria-label="Comment" className={`${field} mt-3`} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block text-[0.98rem] text-ink-soft">
          Email <span className="text-[0.9rem]">(Address never made public)</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={field} />
        </label>
        <label className="block text-[0.98rem] text-ink-soft">
          Name
          <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
        </label>
      </div>
      <label className="mt-3 flex items-start gap-2 text-[0.98rem] text-ink-soft">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="mt-1 h-4 w-4" />
        Remember my name and email on this device for my next comment.
      </label>
      <p className="mt-2 text-[0.92rem] text-ink-soft">
        Your name and comment are shown publicly once approved. Your email is used only to reply to you about your comment and is never
        shown or shared. You can ask for your comment to be removed at any time. <a href="/privacy" className="text-link underline">Privacy notice</a>
      </p>
      {/* Hidden from people; bots fill it in. */}
      <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {error ? <p className="mt-3 text-[1rem] font-semibold text-accent">{error}</p> : null}
      <button type="submit" disabled={busy} className={`${btnSolid} mt-4`}>
        {busy ? "Posting…" : "Post Comment"}
      </button>
    </form>
  );
}
