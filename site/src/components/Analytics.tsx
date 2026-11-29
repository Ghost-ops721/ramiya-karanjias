"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const send = (body: object) => {
  try {
    navigator.sendBeacon("/api/track", JSON.stringify(body));
  } catch {}
};

let landed = false;
const READ_MS = 8000;
const HUMAN_EVENTS = ["scroll", "wheel", "pointerdown", "touchstart", "keydown"] as const;

/** Counts page views and a few clicks for the admin Stats page. No cookies, nothing personal. */
export function Analytics() {
  const path = usePathname();

  useEffect(() => {
    if (navigator.webdriver) return; // automated browsers / tests
    // Counted only once the reader has stayed READ_MS AND scrolled/tapped/typed: crawlers that run the page
    // (e.g. 273 "visitors" from one Singapore crawler on 29 Nov 2026) load it and leave without either.
    let stayed = false;
    let acted = false;
    let sent = false;
    const count = () => {
      if (sent || !stayed || !acted) return;
      sent = true;
      let firstVisitToday = 0;
      try {
        const today = new Date().toDateString();
        if (localStorage.getItem("rk-day") !== today) {
          localStorage.setItem("rk-day", today);
          firstVisitToday = 1;
        }
      } catch {}
      // Referrer only on the first counted page of a visit, so sources count visits, not every click.
      send({ p: path, v: firstVisitToday, ...(landed ? {} : { r: document.referrer }) });
      landed = true;
    };
    const act = () => {
      acted = true;
      count();
    };
    const timer = setTimeout(() => {
      stayed = true;
      count();
    }, READ_MS);
    const opts = { capture: true, passive: true };
    for (const e of HUMAN_EVENTS) window.addEventListener(e, act, opts);
    return () => {
      clearTimeout(timer);
      for (const e of HUMAN_EVENTS) window.removeEventListener(e, act, opts);
    };
  }, [path]);

  useEffect(() => {
    if (navigator.webdriver) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      const href = a?.getAttribute("href");
      if (!href) return;
      if (/\.mp3(\?|$)/i.test(href)) send({ e: "audio", l: href.split("/").pop()?.split("?")[0] });
      else if (href.startsWith("mailto:")) send({ e: "email", l: "Email" });
      else if (/^https?:/.test(href) && new URL(href).host !== location.host) send({ e: "outbound", l: new URL(href).hostname });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
