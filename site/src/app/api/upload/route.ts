import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { verifyAdminIdToken } from "@/lib/firebase-admin";

/**
 * Issues short-lived upload tokens for pictures in the article editor (Vercel Blob, public store).
 * Only signed-in admins: the browser sends its Firebase ID token as the clientPayload.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        await verifyAdminIdToken(clientPayload ?? "");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return Response.json(result);
  } catch (err) {
    console.error("upload refused:", err);
    return Response.json({ error: "Upload not allowed" }, { status: 403 });
  }
}
