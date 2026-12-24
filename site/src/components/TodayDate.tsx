"use client";

import { useEffect, useState } from "react";

/** Today's date, worked out in the reader's browser: pages are cached until an admin save, so a server date would go stale. */
export function TodayDate({ className }: { className?: string }) {
  const [today, setToday] = useState("\u00a0"); // nbsp keeps the line's height before the date appears
  useEffect(() => {
    setToday(new Intl.DateTimeFormat("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(new Date()));
  }, []);
  return <p className={className}>{today}</p>;
}
