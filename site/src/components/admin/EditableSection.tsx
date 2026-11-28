"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CtaBar } from "@/components/CtaBar";
import { EditableBlock } from "@/components/admin/EditableBlock";
import { InlineArea, InlineText } from "@/components/admin/InlineEdit";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import { useEditMode } from "@/components/admin/EditModeProvider";
import {
  freeArticleSlug,
  patchNav,
  saveArticleDoc,
} from "@/components/admin/saveContent";
import { useRouter } from "next/navigation";
import { btnOutline } from "@/lib/buttons";
import { useRevalidateAfterSave } from "@/components/admin/useAdminFetch";
import type { Article } from "@/lib/content";
import type { NavItem } from "@/lib/nav";

type Listed = { item: NavItem; article: Article | null };

type Props = {
  sectionId: string;
  articles: Listed[];
};

export function EditableSection({ sectionId, articles }: Props) {
  const { user } = useAdminAuth();
  const { settings, sections, activeBlockId, setActiveBlockId } = useEditMode();
  const revalidate = useRevalidateAfterSave();
  const router = useRouter();
  const section = sections.find((s) => s.id === sectionId);

  const [title, setTitle] = useState(section?.title ?? "");
  const [blurb, setBlurb] = useState(section?.blurb ?? "");
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");

  useEffect(() => {
    if (!section) return;
    if (activeBlockId === "section-header") {
      setTitle(section.title);
      setBlurb(section.blurb);
    }
  }, [activeBlockId, section]);

  if (!section) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 text-[1.15rem] text-ink-soft">
        Section not found.
      </div>
    );
  }

  return (
    <div className="fade-mount mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: section.title, href: `/section/${section.id}` },
        ]}
      />

      <EditableBlock
        id="section-header"
        label="section title"
        onSave={async () => {
          if (!user) throw new Error("Not signed in");
          const { sections: next } = await patchNav(
            (current) => ({
              sections: current.map((s) =>
                s.id === sectionId
                  ? { ...s, title: title.trim(), blurb: blurb.trim() }
                  : s,
              ),
            }),
            user.email || user.uid,
          );
          await revalidate({
            paths: ["/", `/section/${sectionId}`, "/topics"],
          });
          return { sections: next };
        }}
        editor={
          <div>
            <p className="kicker mb-3">Section</p>
            <InlineText
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Section title"
              className="font-display text-[clamp(1.9rem,4vw,2.8rem)] text-ink"
            />
            <InlineArea
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              aria-label="Short description"
              rows={3}
              className="mt-4 max-w-2xl text-[1.2rem] leading-relaxed text-ink-soft"
            />
          </div>
        }
      >
        <div>
          <p className="kicker mb-3">Section</p>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.8rem)] text-ink">
            {section.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[1.2rem] leading-relaxed text-ink-soft">
            {section.blurb}
          </p>
        </div>
      </EditableBlock>

      <hr className="paper-rule my-8" />

      <ol className="space-y-6">
        {articles.map(({ item, article }, index) => (
          <li key={item.slug} className="border-b border-rule pb-6">
            <p className="text-[0.95rem] text-ink-soft">Article {index + 1}</p>
            <h2 className="mt-1 font-display text-[1.45rem] text-ink sm:text-[1.65rem]">
              <Link
                href={`/article/${item.slug}`}
                className="text-ink no-underline hover:text-accent"
              >
                {item.title}
              </Link>
            </h2>
            {article ? (
              <p className="mt-2 max-w-3xl text-[1.08rem] leading-relaxed text-ink-soft">
                {article.excerpt}
              </p>
            ) : null}
            <p className="mt-3">
              <Link
                href={`/article/${item.slug}`}
                className="text-[1.05rem] font-semibold"
              >
                Read this article →
              </Link>
            </p>
          </li>
        ))}
      </ol>

      {user ? (
        <div className="mt-8">
          <EditableBlock
            id="new-article"
            label="add a new article"
            onSave={async () => {
              const t = newTitle.trim();
              if (!t || !newText.trim()) throw new Error("Title and text are required");
              const email = user.email || user.uid;
              const slug = await freeArticleSlug(t);
              await saveArticleDoc(slug, { title: t, content: newText, source: "" }, email);
              // ponytail: new articles go to the top of the section (newest first, like the series lists).
              const { sections: next } = await patchNav(
                (current) => ({
                  sections: current.map((s) =>
                    s.id === sectionId
                      ? { ...s, items: [{ title: t, slug }, ...s.items] }
                      : s,
                  ),
                }),
                email,
              );
              await revalidate({ slug, paths: ["/", "/topics", `/section/${sectionId}`] });
              setNewTitle("");
              setNewText("");
              router.push(`/article/${slug}`);
              return { sections: next };
            }}
            editor={
              <div>
                <p className="kicker mb-3">New article in “{section.title}”</p>
                <InlineText
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Title"
                  aria-label="New article title"
                  className="font-display text-[clamp(1.6rem,3.5vw,2.3rem)] text-ink"
                />
                <InlineArea
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Write or paste the article text here…"
                  aria-label="New article text"
                  rows={16}
                  className="mt-6 min-h-64 text-[1.12rem] leading-relaxed text-ink"
                />
              </div>
            }
          >
            {activeBlockId === null ? (
              <button
                type="button"
                onClick={() => setActiveBlockId("new-article")}
                className={`${btnOutline} text-lg px-5 py-3`}
              >
                + Add a new article to this section
              </button>
            ) : null}
          </EditableBlock>
        </div>
      ) : null}

      <div className="mt-10">
        <CtaBar
          compact
          contactName={settings.contact.name}
          contactEmail={settings.contact.email}
          contactAddress={settings.contact.address}
        />
      </div>
    </div>
  );
}
