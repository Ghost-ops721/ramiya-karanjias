"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { ArticleBody } from "@/components/ArticleBody";
import { ArticleCard } from "@/components/ArticleCard";
import { CtaBar } from "@/components/CtaBar";
import { Masthead } from "@/components/Masthead";
import { SaveBar, useToast, useUnsavedWarning } from "@/components/admin/AdminApp";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { EditColorField, EditPanel } from "@/components/admin/EditFields";
import { loadSettings, saveSiteSettings } from "@/components/admin/saveContent";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import { btnOutline, btnSolid } from "@/lib/buttons";
import type { SiteSettings } from "@/lib/cms-types";
import {
  DEFAULT_THEME,
  TEXT_SIZE_LABELS,
  THEME_COLOR_FIELDS,
  THEME_PRESETS,
  themeToCssVars,
  type SiteTheme,
} from "@/lib/theme";

const SAMPLE_BODY = `Zoroastrian religion has a very positive concept of the Almighty, **Ahura Mazda**, who is kind, compassionate and loving.

> Good thoughts, good words, good deeds.

Read more about [the Prophet Zarathushtra](/article/prophet-zarathushtra).`;

export default function AppearancePage() {
  const { user } = useAdminAuth();
  const toast = useToast();
  const revalidate = useRevalidateAfterSave();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saved, setSaved] = useState<SiteTheme | null>(null);
  const [theme, setTheme] = useState<SiteTheme>(DEFAULT_THEME);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setSaved(s.theme!);
      setTheme(s.theme!);
    });
  }, []);

  const dirty = !!saved && JSON.stringify(saved) !== JSON.stringify(theme);
  useUnsavedWarning(dirty);

  async function save() {
    setBusy(true);
    try {
      await saveSiteSettings({ theme }, user?.email || user?.uid || "admin");
      await revalidate({ all: true });
      setSaved(theme);
      toast("Saved: the whole site now uses this look");
    } catch (err) {
      console.error(err);
      alert("Saving failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!settings || !saved) return <p className="text-[1.1rem] text-ink-soft">Loading…</p>;
  const isPreset = (t: SiteTheme) => JSON.stringify(t) === JSON.stringify(theme);

  return (
    <div className="pb-24">
      <p className="kicker mb-2">Appearance</p>
      <h1 className="font-display text-[2rem] text-ink">Look of the site</h1>
      <p className="mt-2 max-w-3xl text-[1.08rem] text-ink-soft">
        Pick a ready-made look or fine-tune the text size and colours. The preview on the right updates as you click; the
        website only changes when you press <strong>Save changes</strong>.
      </p>

      <div className="mt-6 grid gap-8 xl:grid-cols-[26rem_1fr]">
        <div>
          <EditPanel title="Ready-made looks">
            <div className="grid gap-3">
              {THEME_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTheme(p.theme)}
                  aria-pressed={isPreset(p.theme)}
                  className={`flex items-center gap-3 border-2 p-3 text-left ${isPreset(p.theme) ? "border-ink" : "border-rule hover:border-ink"}`}
                >
                  <span className="flex shrink-0 overflow-hidden rounded-sm border border-rule">
                    {[p.theme.paper, p.theme.ink, p.theme.accent, p.theme.link].map((c) => (
                      <span key={c} className="h-8 w-5" style={{ background: c }} />
                    ))}
                  </span>
                  <span>
                    <span className="block text-[1.08rem] font-semibold text-ink">{p.label}</span>
                    <span className="block text-[0.95rem] text-ink-soft">{p.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </EditPanel>

          <EditPanel title="Text size">
            <div className="flex flex-wrap gap-2">
              {TEXT_SIZE_LABELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={theme.textSize === opt.id}
                  onClick={() => setTheme({ ...theme, textSize: opt.id })}
                  className={theme.textSize === opt.id ? `${btnSolid} px-4 py-2.5` : `${btnOutline} px-4 py-2.5`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </EditPanel>

          <EditPanel title="Colours">
            {THEME_COLOR_FIELDS.map(({ key, label }) => (
              <EditColorField key={key} label={label} value={theme[key]} onChange={(v) => setTheme({ ...theme, [key]: v })} />
            ))}
            <button type="button" onClick={() => setTheme(DEFAULT_THEME)} className={btnOutline}>
              Reset to the original look
            </button>
          </EditPanel>
        </div>

        <div>
          <p className="kicker mb-2">Preview</p>
          <div
            className="site-preview pointer-events-none select-none overflow-hidden border border-rule bg-paper pb-6 text-ink"
            style={{ ...(themeToCssVars(theme) as CSSProperties), fontSize: "var(--body-size)" }}
            aria-hidden
          >
            <Masthead name={settings.name} tagline={settings.tagline} />
            <div className="mx-auto max-w-3xl space-y-8 px-4 pt-6 sm:px-6">
              <ArticleCard
                prefetch={false}
                kicker="Start here"
                article={{ slug: "x", title: "Zoroastrianism - An Introduction", content: "", excerpt: "The religion, its prophet, its teachings and its way of life, explained simply." }}
              />
              <div className="flex flex-wrap gap-3">
                <span className={btnSolid}>Browse all topics</span>
                <span className={btnOutline}>Read FAQs</span>
              </div>
              <ArticleBody content={SAMPLE_BODY} />
              <CtaBar compact contactName={settings.contact.name} contactEmail={settings.contact.email} />
            </div>
          </div>
        </div>
      </div>

      <SaveBar dirty={dirty} busy={busy} onSave={() => void save()} onUndo={() => setTheme(saved)} />
    </div>
  );
}
