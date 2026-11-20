import { getUploadAuthParams } from "@imagekit/next/server";
import { getAdmin } from "@/lib/auth/admin";

// Signs a short-lived upload for the admin's browser to send files straight to ImageKit.
export async function GET() {
  if (!(await getAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const params = getUploadAuthParams({
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
    expire: Math.floor(Date.now() / 1000) + 60 * 10,
  });
  return Response.json(params, { headers: { "Cache-Control": "no-store" } });
}
