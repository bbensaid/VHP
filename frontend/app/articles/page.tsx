import { redirect } from "next/navigation";

// This folder had no page of its own, so the host served a raw "Index of" listing of
// build files here (site sweep, 2026-11-28). Articles have no index page; each pillar page lists its own.
export default function ArticlesIndex() {
  redirect("/");
}
