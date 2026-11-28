"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SaveBar, useToast, useUnsavedWarning } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { EditField, EditPanel } from "@/components/admin/EditFields";
import { loadSettings, saveSiteSettings } from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnSolid } from "@/lib/buttons";
import type { SiteSettings } from "@/lib/cms-types";

type Contact = SiteSettings["contact"];

export default function SettingsPage() {
  const { user, changePassword } = useAdminAuth();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const [saved, setSaved] = useState<Contact | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  useEffect(() => {
    loadSettings().then((s) => {
      setSaved(s.contact);
      setContact(s.contact);
    });
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(contact);
  useUnsavedWarning(dirty);

  async function save() {
    setBusy(true);
    try {
      const next = await saveSiteSettings({ contact: contact! }, user?.email || user?.uid || "admin");
      await revalidate({ paths: ["/"] });
      setSaved(next.contact);
      setContact(next.contact);
      toast("Saved");
    } catch (err) {
      console.error(err);
      alert("Saving failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onChangePassword(e: FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (pw.next.length < 8) return setPwMsg("The new password needs at least 8 characters.");
    if (pw.next !== pw.again) return setPwMsg("The two new passwords don't match.");
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: "", next: "", again: "" });
      toast("Password changed");
    } catch {
      setPwMsg("Could not change the password. Check your current password and try again.");
    }
  }

  if (!contact || !saved) return <p className="text-[1.1rem] text-ink-soft">Loading…</p>;

  return (
    <div className="max-w-3xl pb-24">
      <p className="kicker mb-2">Settings</p>
      <h1 className="font-display text-[2rem] text-ink">Settings</h1>

      <div className="mt-6">
        <EditPanel title="Contact details (shown on every page)">
          <EditField label="Name" value={contact.name} onChange={(name) => setContact({ ...contact, name })} />
          <EditField label="Email" type="email" value={contact.email} onChange={(email) => setContact({ ...contact, email })} />
          <EditField label="Address" value={contact.address} onChange={(address) => setContact({ ...contact, address })} rows={3} />
        </EditPanel>

        <EditPanel title={`Your account (${user?.email})`}>
          <form onSubmit={onChangePassword} className="space-y-4">
            <EditField label="Current password" value={pw.current} onChange={(current) => setPw({ ...pw, current })} type="password" />
            <EditField label="New password (8+ characters)" value={pw.next} onChange={(next) => setPw({ ...pw, next })} type="password" />
            <EditField label="New password again" value={pw.again} onChange={(again) => setPw({ ...pw, again })} type="password" />
            {pwMsg ? <p className="text-[1.05rem] font-semibold text-accent">{pwMsg}</p> : null}
            <button type="submit" className={btnSolid}>
              Change password
            </button>
          </form>
        </EditPanel>
      </div>

      <SaveBar dirty={dirty} busy={busy} onSave={() => void save()} onUndo={() => setContact(saved)} />
    </div>
  );
}
