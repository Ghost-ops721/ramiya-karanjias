import fs from "fs";
import path from "path";
import type { PublicComment } from "@/lib/comments";

/** Firestore as of the build, written by scripts/snapshot.mts. null = no snapshot: read Firestore directly. */
export type Snapshot = {
  articles: Record<string, Record<string, unknown>>;
  settings: Record<string, unknown> | null;
  nav: Record<string, unknown> | null;
  comments: Record<string, PublicComment[]>;
};

let loaded: Snapshot | null | undefined;
export function snapshot(): Snapshot | null {
  if (loaded === undefined) {
    const file = path.join(process.cwd(), ".snapshot.json");
    loaded = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Snapshot) : null;
  }
  return loaded;
}
