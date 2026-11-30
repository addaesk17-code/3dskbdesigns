import "server-only";
import { cookies } from "next/headers";

/**
 * A readable "signed_in=1" cookie so static pages can show "Account" instead of
 * "Sign in" without a server round trip. It is only a display hint: it holds no
 * session and nothing ever trusts it for access (getUser/getAdmin check the real session).
 */
export const HINT_COOKIE = "signed_in";

export async function setSignedInHint(): Promise<void> {
  (await cookies()).set(HINT_COOKIE, "1", {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // about as long as a Neon session lasts
  });
}

export async function clearSignedInHint(): Promise<void> {
  (await cookies()).delete(HINT_COOKIE);
}
