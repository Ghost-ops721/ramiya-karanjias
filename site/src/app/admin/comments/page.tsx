"use client";

import { useCallback, useEffect, useState } from "react";
import { siteHref, timeAgo, useToast } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import {
  deleteComment,
  listComments,
  loadNav,
  loadSettings,
  replyAsAuthor,
  setCommentStatus,
  updateCommentText,
  type AdminComment,
  type CommentStatus,
} from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnOutline, btnSolid } from "@/lib/buttons";

const TABS: { id: CommentStatus; label: string }[] = [
  { id: "pending", label: "Waiting" },
  { id: "approved", label: "Approved" },
  { id: "spam", label: "Spam" },
];

export default function CommentsPage() {
  const { user } = useAdminAuth();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const [tab, setTab] = useState<CommentStatus>("pending");
  const [rows, setRows] = useState<AdminComment[] | null>(null);
  const [titles, setTitles] = useState<Map<string, string>>(new Map());
  const [authorName, setAuthorName] = useState("Dr. Ramiyar P. Karanjia");
  const [replying, setReplying] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback((t: CommentStatus) => listComments(t).then(setRows), []);

  useEffect(() => {
    loadNav().then((n) => setTitles(new Map([["about", "About"], ...n.sections.flatMap((s) => s.items.map((i) => [i.slug, i.title] as [string, string]))])));
    loadSettings().then((s) => setAuthorName(s.contact.name || "Dr. Ramiyar P. Karanjia"));
  }, []);
  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  async function act(c: AdminComment, what: "approve" | "spam" | "unapprove" | "delete") {
    if (what === "delete" && !confirm(`Delete this comment by ${c.name} for good?`)) return;
    setBusy(true);
    try {
      if (what === "delete") await deleteComment(c.id);
      else await setCommentStatus(c.id, what === "approve" ? "approved" : what === "spam" ? "spam" : "pending");
      if (c.status === "approved" || what === "approve") await revalidate({ slug: c.slug });
      toast({ approve: "Approved", spam: "Marked as spam", unapprove: "Hidden from the site", delete: "Deleted" }[what]);
      await load(tab);
    } catch (err) {
      console.error(err);
      alert("That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function sendReply(c: AdminComment) {
    if (!reply.trim()) return;
    setBusy(true);
    try {
      if (c.status !== "approved") await setCommentStatus(c.id, "approved"); // replying approves it, like WordPress
      await replyAsAuthor({ slug: c.slug, parent: c.id, text: reply, name: authorName, email: user?.email ?? "" });
      await revalidate({ slug: c.slug });
      setReplying(null);
      setReply("");
      toast("Reply published");
      await load(tab);
    } catch (err) {
      console.error(err);
      alert("Could not post the reply. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(c: AdminComment) {
    if (!editText.trim()) return;
    setBusy(true);
    try {
      await updateCommentText(c.id, editText);
      if (c.status === "approved") await revalidate({ slug: c.slug });
      setEditing(null);
      toast("Saved");
      await load(tab);
    } catch (err) {
      console.error(err);
      alert("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function approveAll() {
    if (!rows?.length || !confirm(`Approve all ${rows.length} waiting comments?`)) return;
    setBusy(true);
    try {
      for (const c of rows) await setCommentStatus(c.id, "approved");
      for (const slug of new Set(rows.map((c) => c.slug))) await revalidate({ slug });
      toast("All approved");
      await load(tab);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl">
      <p className="kicker mb-2">Comments</p>
      <h1 className="font-display text-[2rem] text-ink">Comments</h1>
      <p className="mt-2 text-[1.05rem] text-ink-soft">
        New comments wait here until you approve them. You also get an email for each one.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => { setRows(null); setTab(t.id); }} className={tab === t.id ? `${btnSolid} px-4 py-2` : `${btnOutline} px-4 py-2`}>
            {t.label}
          </button>
        ))}
        {tab === "pending" && rows && rows.length > 1 ? (
          <button type="button" disabled={busy} onClick={() => void approveAll()} className="ml-auto text-[1rem] font-semibold text-link underline">
            Approve all
          </button>
        ) : null}
      </div>

      {!rows ? <p className="mt-6 text-ink-soft">Loading…</p> : null}
      {rows && !rows.length ? (
        <p className="mt-6 text-[1.1rem] text-ink-soft">{tab === "pending" ? "No comments waiting. All caught up!" : "Nothing here."}</p>
      ) : null}

      <ul className="mt-6 space-y-5">
        {rows?.map((c) => (
          <li key={c.id} className={`border border-rule p-4 sm:p-5 ${c.isAuthor ? "bg-paper-deep/70" : "bg-paper-deep/30"}`}>
            <p className="text-[0.98rem] text-ink-soft">
              On{" "}
              <a href={siteHref(`/article/${c.slug}#comments`)} target="_blank" rel="noopener">
                {titles.get(c.slug) ?? c.slug} ↗
              </a>{" "}
              · {timeAgo(c.createdAt)}
              {c.parent ? " · a reply" : ""}
            </p>
            <p className="mt-2 text-[1.08rem]">
              <strong className="text-ink">{c.name}</strong>
              {c.isAuthor ? <span className="ml-2 text-[0.9rem] text-accent">(you)</span> : null}
              {c.email && !c.isAuthor ? (
                <a href={`mailto:${c.email}`} className="ml-2 text-[0.95rem]">
                  {c.email}
                </a>
              ) : null}
            </p>
            {editing === c.id ? (
              <div className="mt-2">
                <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={4} aria-label="Edit comment" className="admin-field w-full px-3 py-2.5 text-[1.05rem]" />
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={busy || !editText.trim()} onClick={() => void saveEdit(c)} className={`${btnSolid} px-4 py-2`}>
                    Save
                  </button>
                  <button type="button" onClick={() => setEditing(null)} className={`${btnOutline} px-4 py-2`}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-2 whitespace-pre-wrap text-[1.08rem] leading-relaxed text-ink">{c.text}</p>
            )}

            {editing === c.id ? null : replying === c.id ? (
              <div className="mt-3">
                <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={4} placeholder={`Your reply to ${c.name}…`} aria-label="Your reply" className="admin-field w-full px-3 py-2.5 text-[1.05rem]" />
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={busy || !reply.trim()} onClick={() => void sendReply(c)} className={`${btnSolid} px-4 py-2`}>
                    Publish reply
                  </button>
                  <button type="button" onClick={() => setReplying(null)} className={`${btnOutline} px-4 py-2`}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {c.status !== "approved" ? (
                  <button type="button" disabled={busy} onClick={() => void act(c, "approve")} className={`${btnSolid} px-4 py-2`}>
                    Approve
                  </button>
                ) : null}
                {!c.isAuthor ? (
                  <button type="button" disabled={busy} onClick={() => { setReplying(c.id); setReply(""); }} className={`${btnOutline} px-4 py-2`}>
                    Reply
                  </button>
                ) : null}
                {c.status === "approved" && !c.isAuthor ? (
                  <button type="button" disabled={busy} onClick={() => void act(c, "unapprove")} className={`${btnOutline} px-4 py-2`}>
                    Hide
                  </button>
                ) : null}
                {c.status !== "spam" && !c.isAuthor ? (
                  <button type="button" disabled={busy} onClick={() => void act(c, "spam")} className={`${btnOutline} px-4 py-2`}>
                    Spam
                  </button>
                ) : null}
                <button type="button" disabled={busy} onClick={() => { setEditing(c.id); setEditText(c.text); setReplying(null); }} className={`${btnOutline} px-4 py-2`}>
                  Edit
                </button>
                <button type="button" disabled={busy} onClick={() => void act(c, "delete")} className="px-2 text-[1rem] font-semibold text-accent underline">
                  Delete
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
