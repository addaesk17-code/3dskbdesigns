import { getAuth } from "@/lib/auth/server";

// The admin signs in and out through server actions, which call Neon Auth
// directly. This browser-facing proxy therefore only needs to read the session
// and sign out. Everything else (sign-up, magic links, OTP, social login,
// password or email changes) is refused here, whatever the Neon settings say.
const ALLOWED: Record<string, string[]> = {
  GET: ["get-session"],
  POST: ["sign-out"],
};

type Handlers = ReturnType<ReturnType<typeof getAuth>["handler"]>;
type Ctx = { params: Promise<{ path: string[] }> };

let handlers: Handlers | null = null;
const h = () => (handlers ??= getAuth().handler());

function guard(method: "GET" | "POST") {
  return async (req: Request, ctx: Ctx) => {
    // Check the decoded segments, exactly as the SDK will forward them upstream.
    const path = (await ctx.params).path.join("/");
    if (!ALLOWED[method].includes(path)) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    return h()[method](req, ctx);
  };
}

export const GET = guard("GET");
export const POST = guard("POST");
