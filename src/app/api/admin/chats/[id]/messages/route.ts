import { getAdmin } from "@/lib/auth/admin";
import { adminChats, afterParam, isThreadId } from "@/lib/chat";

// Polled by the admin chat page for new messages from the customer.
export async function GET(req: Request, { params }: RouteContext<"/api/admin/chats/[id]/messages">) {
  if (!(await getAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await params).id);
  if (!isThreadId(id)) return Response.json({ error: "Not found" }, { status: 404 });
  const messages = await adminChats.messages(id, afterParam(new URL(req.url).searchParams.get("after")));
  return Response.json({ messages }, { headers: { "Cache-Control": "no-store" } });
}
