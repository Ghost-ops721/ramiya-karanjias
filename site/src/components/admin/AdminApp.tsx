"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AdminAuthProvider, useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { pendingCommentCount } from "@/components/admin/saveContent";
import { btnOutline, btnSolid } from "@/lib/buttons";

const onAdminHost = () => typeof window !== "undefined" && window.location.hostname.startsWith("admin.");

/** Link inside the admin: "/articles" on admin.<domain>, "/admin/articles" elsewhere (previews, localhost). */
export function adminHref(path: string) {
  if (onAdminHost()) return path || "/";
  return path === "/" || !path ? "/admin" : `/admin${path}`;
}

/** Link to the public site (another host when we're on admin.<domain>). */
export function siteHref(path: string) {
  if (!onAdminHost()) return path;
  return `${window.location.protocol}//${window.location.host.replace(/^admin\./, "")}${path}`;
}

/** "5 min ago", "3 hours ago", else a date. */
export function timeAgo(date: Date | null): string {
  if (!date) return "just now";
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/stats", label: "Stats" },
  { href: "/articles", label: "Articles" },
  { href: "/comments", label: "Comments" },
  { href: "/sections", label: "Sections & menu" },
  { href: "/home", label: "Home page" },
  { href: "/appearance", label: "Appearance" },
  { href: "/settings", label: "Settings" },
  { href: "/history", label: "History" },
];

let unsaved = false;
/** Warn before leaving (closing the tab, or the admin menu) while `dirty`. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    unsaved = dirty;
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onUnload);
    return () => {
      unsaved = false;
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [dirty]);
}
const confirmLeave = () => !unsaved || window.confirm("You have unsaved changes. Leave without saving?");

/** Bottom bar with Save / Undo for pages that save a whole form at once. */
export function SaveBar({ dirty, busy, onSave, onUndo }: { dirty: boolean; busy: boolean; onSave: () => void; onUndo: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-4 py-3 backdrop-blur-sm md:left-60">
      <div className="flex items-center gap-4 sm:px-4">
        <button type="button" disabled={!dirty || busy} onClick={onSave} className={btnSolid}>
          {busy ? "Saving…" : "Save changes"}
        </button>
        {dirty ? (
          <>
            <span className="font-semibold text-accent">Unsaved changes</span>
            <button type="button" onClick={onUndo} className="text-[1rem] underline">
              Undo all
            </button>
          </>
        ) : (
          <span className="text-ink-soft">All changes saved</span>
        )}
      </div>
    </div>
  );
}

const ToastContext = createContext<(msg: string) => void>(() => {});
/** Show a short "Saved"-style message at the top of the screen. */
export const useToast = () => useContext(ToastContext);

export function AdminApp({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <Gate>{children}</Gate>
    </AdminAuthProvider>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { user, loading } = useAdminAuth();
  if (loading) return <p className="mx-auto max-w-lg px-4 py-16 text-[1.15rem] text-ink-soft">Checking sign-in…</p>;
  if (!user) return <LoginForm />;
  return <Frame>{children}</Frame>;
}

function Frame({ children }: { children: ReactNode }) {
  const { user, logout } = useAdminAuth();
  const pathname = usePathname();
  const [toast, setToast] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const here = pathname.replace(/^\/admin(?=\/|$)/, "") || "/";
  const [waiting, setWaiting] = useState(0);

  useEffect(() => {
    pendingCommentCount().then(setWaiting).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => setToast(msg), []);

  return (
    <ToastContext.Provider value={notify}>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              className={`${btnOutline} px-3 py-1.5 md:hidden`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
            <p className="mr-auto font-display text-[1.25rem] text-ink">
              Admin <span className="text-ink-soft">· Ramiyar Karanjia</span>
            </p>
            <a href="/help/admin-guide.mp4" target="_blank" rel="noopener" className={`${btnSolid} px-3 py-1.5 text-[1rem]`}>
              ▶ How to use
            </a>
            <a href={siteHref("/")} target="_blank" rel="noopener" className="text-[1.05rem] font-semibold">
              View site ↗
            </a>
            <span className="hidden text-[0.98rem] text-ink-soft sm:inline">{user?.email}</span>
            <button type="button" onClick={() => void logout()} className={`${btnOutline} px-3 py-1.5 text-[1rem]`}>
              Sign out
            </button>
          </div>
        </header>

        <div className="flex flex-1">
          <nav
            aria-label="Admin"
            className={`${menuOpen ? "block" : "hidden"} fixed inset-x-0 top-[3.6rem] z-30 border-b border-rule bg-paper p-4 md:sticky md:top-[4.6rem] md:block md:h-[calc(100vh-4.6rem)] md:w-60 md:shrink-0 md:self-start md:overflow-y-auto md:border-b-0 md:border-r md:p-5`}
          >
            <ul className="space-y-1">
              {NAV.map((item) => {
                const active = item.href === "/" ? here === "/" : here.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={adminHref(item.href)}
                      onClick={(e) => {
                        if (!confirmLeave()) return e.preventDefault();
                        setMenuOpen(false);
                      }}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-sm px-3 py-2.5 text-[1.12rem] no-underline ${
                        active ? "bg-ink font-semibold text-paper" : "text-ink hover:bg-paper-deep"
                      }`}
                    >
                      {item.label}
                      {item.href === "/comments" && waiting ? (
                        <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[0.85rem] font-semibold text-paper">{waiting}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
      </div>

      {toast ? (
        <div className="saved-wink pointer-events-none fixed left-1/2 top-20 z-[60] -translate-x-1/2" role="status">
          <div className="flex items-center gap-2 rounded-full border border-rule bg-paper px-5 py-2.5 text-[1.15rem] font-semibold text-ink shadow-sm">
            <span>{toast}</span>
            <span className="saved-wink-eye" aria-hidden>
              ;)
            </span>
          </div>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

function LoginForm() {
  const { error, login, resetPassword } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await login(email.trim(), password);
    } catch {
      setMessage("Sign-in failed. Check email and password.");
    } finally {
      setBusy(false);
    }
  }

  async function onForgot() {
    if (!email.trim()) return setMessage("Type your email or username above first, then tap “Forgot password”.");
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setMessage("If that email is an admin, a reset link is on its way. Check your inbox.");
    } catch {
      setMessage("Could not send the reset email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <p className="kicker mb-2">Admin</p>
      <h1 className="font-display text-3xl text-ink">Sign in</h1>
      <p className="mt-3 text-[1.15rem] text-ink-soft">Manage articles, sections, the home page and the look of the site.</p>
      <p className="mt-3">
        <a href="/help/admin-guide.mp4" target="_blank" rel="noopener" className="text-[1.1rem] font-semibold">
          ▶ Watch the “How to use” video
        </a>
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="kicker">Email or username</span>
          <input
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-field mt-1 w-full px-3 py-3 text-xl"
            autoComplete="username"
            spellCheck={false}
          />
        </label>
        <label className="block">
          <span className="kicker">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-field mt-1 w-full px-3 py-3 text-xl"
            autoComplete="current-password"
          />
        </label>
        {message || error ? <p className="text-[1.1rem] text-accent">{message || error}</p> : null}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className={`${btnSolid} text-lg px-5 py-3`}>
            {busy ? "Please wait…" : "Sign in"}
          </button>
          <button type="button" disabled={busy} onClick={() => void onForgot()} className="text-[1.05rem] font-semibold text-link underline">
            Forgot password
          </button>
        </div>
      </form>
    </div>
  );
}
