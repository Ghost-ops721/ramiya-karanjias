import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminIdToken } from "@/lib/firebase-admin";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await verifyAdminIdToken(token);

    const body = (await request.json().catch(() => ({}))) as {
      paths?: string[];
      slug?: string;
      /** Menu, theme or settings changed: they appear on every page. */
      all?: boolean;
    };

    // Targeted by default: every page refreshed costs Firestore reads on its next visit (free tier: 50k/day).
    const paths = new Set<string>(body.paths ?? []);
    if (body.slug) paths.add(`/article/${body.slug}`);
    if (body.all) revalidatePath("/", "layout");
    else for (const p of paths) revalidatePath(p);

    return NextResponse.json({ revalidated: true, all: !!body.all, paths: [...paths] });
  } catch (err) {
    console.error("revalidate failed:", err);
    const message = err instanceof Error ? err.message : "Forbidden";
    return NextResponse.json(
      { error: "Forbidden", detail: message },
      { status: 403 },
    );
  }
}
