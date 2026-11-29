"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Sign out, from anywhere (2026-11-29): signing out used to be possible only from the Account
 * page, so a signed-in reader saw just "Account" in the header and no way out.
 */
export default function SignOutLink({ className = "", onDone }: { className?: string; onDone?: () => void }) {
  async function signOut() {
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    await sb.auth.signOut();
    onDone?.();
    window.location.href = "/";
  }
  return (
    <button type="button" onClick={signOut} className={className}>
      Sign out
    </button>
  );
}
