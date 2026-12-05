"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const SKIP_PATHS = ["/welcome", "/chat", "/beta", "/login", "/signup", "/studio"];

/**
 * Forced role picker, PAUSED 2026-12-05 on every domain: many first-time
 * visitors left as soon as they were asked about themselves. The /welcome page
 * is kept (still reachable from its "Tell us your role" / "change" links) in
 * case it becomes useful again. Set this to true to restore the redirect.
 */
export const FORCE_ROLE_PICKER = false;

export default function WelcomeRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!FORCE_ROLE_PICKER) return;
    if (SKIP_PATHS.some((p) => pathname.startsWith(p))) return;
    const role = localStorage.getItem("htr-user-role");
    if (!role) {
      router.replace("/welcome");
    }
  }, [pathname, router]);

  return null;
}
