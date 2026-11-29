import { redirect } from "next/navigation";

// This folder had no page of its own, so the host served a raw "Index of" listing of
// build files here (site sweep, 2026-11-28). A certificate is verified at /verify/<code>; with no code there is nothing to verify.
export default function VerifyIndex() {
  redirect("/academy");
}
