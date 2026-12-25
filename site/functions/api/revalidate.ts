import { github } from "../_lib/github";
import { json, verifyAdmin } from "../_lib/google";

/**
 * After an admin save: rebuild and redeploy the static site (GitHub Actions, .github/workflows/publish.yml).
 * A newer save cancels a build still running, so a burst of saves ends in one deploy of the latest content.
 */
export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    await verifyAdmin(request);
  } catch {
    return json({ error: "Forbidden" }, 403);
  }
  try {
    await github("/dispatches", { method: "POST", body: { event_type: "publish" } });
    return json({ queued: true });
  } catch (err) {
    console.error("publish trigger failed:", err);
    return json({ error: "Could not start publishing" }, 500);
  }
};
