"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const todayHere = () =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(new Date());

/** Today's date, worked out in the reader's browser: pages are cached until an admin save, so a server date would go stale. */
export function TodayDate({ className }: { className?: string }) {
  // Server/static HTML gets a nbsp (keeps the line's height); the browser fills in its own today.
  const today = useSyncExternalStore(noSubscribe, todayHere, () => "\u00a0");
  return <p className={className}>{today}</p>;
}
