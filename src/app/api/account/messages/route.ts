import { getUser } from "@/lib/auth/user";
import { afterParam, myMessages } from "@/lib/chat";

// Polled by the account chat for new messages. The thread always comes from the
// session, never from the request, so nobody can read another customer's chat.
export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const messages = await myMessages(user, afterParam(new URL(req.url).searchParams.get("after")));
  return Response.json({ messages }, { headers: { "Cache-Control": "no-store" } });
}
