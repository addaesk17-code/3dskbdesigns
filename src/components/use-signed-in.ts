"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
const readHint = () => document.cookie.split("; ").includes("signed_in=1");

/**
 * Whether the visitor looks signed in, from the display-only hint cookie (see
 * src/lib/auth/hint.ts). False during server rendering. Reading the pathname
 * re-renders the caller after each navigation, so sign-in and sign-out show up at once.
 */
export function useSignedIn(): boolean {
  usePathname();
  return useSyncExternalStore(noop, readHint, () => false);
}
