// Theme-aware: --btn / --btn-hover (set by the admin's WordPress look) fall back to the site's ink / accent.
export const btnSolid =
  "inline-flex items-center justify-center rounded-sm border-2 border-[var(--btn,var(--ink))] bg-[var(--btn,var(--ink))] px-4 py-3 text-[1.05rem] font-semibold text-paper no-underline hover:border-[var(--btn-hover,var(--accent))] hover:bg-[var(--btn-hover,var(--accent))] hover:text-paper disabled:opacity-50";

export const btnOutline =
  "inline-flex items-center justify-center rounded-sm border-2 border-[var(--btn,var(--ink))] bg-transparent px-4 py-3 text-[1.05rem] font-semibold text-[var(--btn,var(--ink))] no-underline hover:border-[var(--btn-hover,var(--accent))] hover:text-[var(--btn-hover,var(--accent))] disabled:opacity-50";

export const btnSolidSm =
  "inline-flex items-center justify-center rounded-sm border-2 border-[var(--btn,var(--ink))] bg-[var(--btn,var(--ink))] px-3 py-2 text-[1rem] font-semibold text-paper no-underline hover:border-[var(--btn-hover,var(--accent))] hover:bg-[var(--btn-hover,var(--accent))] hover:text-paper";
