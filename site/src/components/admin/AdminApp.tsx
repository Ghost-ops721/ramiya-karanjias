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
import { btnSolid } from "@/lib/buttons";

const onAdminHost = () => typeof window !== "undefined" && window.location.hostname.startsWith("admin.");

/** Link inside the admin: "/articles" on admin.<domain>, "/admin/articles" elsewhere (previews, localhost). */
export function adminHref(path: string) {
  if (onAdminHost()) return path || "/";
  return path === "/" || !path ? "/admin" : `/admin${path}`;
}

/** The article editor for a slug ("new" = a new article). */
export const editHref = (slug: string) => adminHref(`/edit?slug=${encodeURIComponent(slug)}`);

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

// Simple line icons (24×24, stroke) for the WordPress-style menu.
const ICONS: Record<string, string> = {
  dashboard: "M4 13a8 8 0 1 1 16 0M12 13l4-4M3 17h18",
  stats: "M5 20V11M10 20V5M15 20v-8M20 20V8",
  articles: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  comments: "M4 5h16v11H9l-5 4z",
  newsletter: "M3 6h18v12H3zM3 7l9 6 9-6",
  sections: "M4 6h16M4 12h16M4 18h10",
  home: "M3 11l9-7 9 7M5 10v10h14V10",
  appearance: "M14 4l6 6-9 9H5v-6zM12 6l6 6",
  settings: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  history: "M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};
function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

const NAV = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/stats", label: "Stats", icon: "stats" },
  { href: "/articles", label: "Articles", icon: "articles" },
  { href: "/comments", label: "Comments", icon: "comments" },
  { href: "/newsletter", label: "Newsletter", icon: "newsletter" },
  { href: "/sections", label: "Sections & menu", icon: "sections" },
  { href: "/home", label: "Home page", icon: "home" },
  { href: "/appearance", label: "Appearance", icon: "appearance" },
  { href: "/settings", label: "Settings", icon: "settings" },
  { href: "/history", label: "History", icon: "history" },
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
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-4 py-3 backdrop-blur-sm md:left-56">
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
  return (
    <div className="wp-admin flex min-h-screen flex-1 flex-col">
      {loading ? <p className="mx-auto max-w-lg px-4 py-16 text-ink-soft">Checking sign-in…</p> : user ? <Frame>{children}</Frame> : <LoginForm />}
    </div>
  );
}

const barLink = "flex items-center gap-1.5 px-2 py-1 text-[0.98rem] text-[#f0f0f1] no-underline hover:text-[#72aee6]";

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
  const name = user?.email?.startsWith("ramiyark") ? "Dr. Karanjia" : user?.email;

  return (
    <ToastContext.Provider value={notify}>
      {/* Dark top bar, like WordPress's admin bar. */}
      <header className="sticky top-0 z-40 flex h-12 items-center gap-1 bg-[#1d2327] px-2 sm:px-3">
        <button type="button" className={`${barLink} md:hidden`} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
          ☰ Menu
        </button>
        <a href={siteHref("/")} target="_blank" rel="noopener" className={`${barLink} font-semibold`} title="View your website">
          <Icon name="home" /> <span className="hidden sm:inline">Ramiyar Karanjia</span>
        </a>
        <Link href={adminHref("/comments")} className={barLink} title="Comments waiting for approval">
          <Icon name="comments" /> {waiting}
        </Link>
        <Link href={editHref("new")} className={barLink}>
          <span className="text-[1.3rem] leading-none">+</span> New
        </Link>
        <span className="ml-auto" />
        <a href="/help/admin-guide.mp4" target="_blank" rel="noopener" className={`${barLink} rounded-sm bg-[#2271b1] px-3 hover:bg-[#135e96] hover:text-white`}>
          ▶ How to use
        </a>
        <span className="hidden px-2 text-[0.98rem] text-[#f0f0f1] sm:inline">Howdy, {name}</span>
        <button type="button" onClick={() => void logout()} className={barLink}>
          Sign out
        </button>
      </header>

      {/* The dark menu column runs the full height of the page, like WordPress. */}
      <div className="flex flex-1 md:bg-[linear-gradient(to_right,#1d2327_14rem,transparent_14rem)]">
        {/* Dark side menu with icons; the current page is highlighted in WordPress blue. */}
        <nav
          aria-label="Admin"
          className={`${menuOpen ? "block" : "hidden"} fixed inset-x-0 top-12 z-30 bg-[#1d2327] pb-3 md:sticky md:block md:h-[calc(100vh-3rem)] md:w-56 md:shrink-0 md:self-start md:overflow-y-auto`}
        >
          <ul className="pt-2">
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
                    className={`flex items-center gap-3 px-4 py-2.5 text-[1.05rem] no-underline ${
                      active ? "bg-[#2271b1] font-semibold text-white" : "text-[#f0f0f1] hover:bg-[#2c3338] hover:text-[#72aee6]"
                    }`}
                  >
                    <Icon name={item.icon} />
                    {item.label}
                    {item.href === "/comments" && waiting ? (
                      <span className="ml-auto rounded-full bg-[#d63638] px-2 py-0.5 text-[0.8rem] font-semibold text-white">{waiting}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-6">{children}</main>
      </div>

      {toast ? (
        <div className="saved-wink pointer-events-none fixed left-1/2 top-16 z-[60] -translate-x-1/2" role="status">
          <div className="flex items-center gap-2 rounded-sm border-l-4 border-[#00a32a] bg-white px-5 py-2.5 text-[1.05rem] font-semibold text-ink shadow-md">
            <span>{toast}</span>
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
    <div className="mx-auto w-full max-w-md px-4 py-16">
      <p className="mb-6 text-center font-display text-[1.6rem] font-semibold text-ink">Ramiyar Karanjia</p>
      <div className="border border-rule bg-white p-6 shadow-sm">
      <h1 className="font-display text-2xl text-ink">Sign in</h1>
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
    </div>
  );
}
