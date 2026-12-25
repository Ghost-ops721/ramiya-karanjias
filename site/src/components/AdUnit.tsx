"use client";

import { useEffect, useRef } from "react";
import { ads } from "@/lib/ads";

/** One AdSense ad. Give it a key that changes with the page: each <ins> can be filled only once. */
export function AdUnit({ slot, className = "" }: { slot: keyof typeof ads.slots; className?: string }) {
  const ref = useRef<HTMLModElement>(null);
  const id = ads.slots[slot];

  useEffect(() => {
    const el = ref.current;
    // No width = hidden on this screen size; AdSense throws on those. "filled" guards React's double effects in dev.
    if (!el || !el.offsetWidth || el.dataset.filled) return;
    el.dataset.filled = "1";
    const w = window as unknown as { adsbygoogle?: object[] };
    (w.adsbygoogle ??= []).push({});
  }, []);

  if (!ads.publisher || !id) return null;
  return (
    <aside aria-label="Advertisement" className={className}>
      <p className="mb-1 text-center text-[0.85rem] text-ink-soft">Advertisement</p>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", minHeight: 280 }}
        data-ad-client={`ca-${ads.publisher}`}
        data-ad-slot={id}
        data-ad-format="auto"
        data-full-width-responsive="false"
      />
    </aside>
  );
}
