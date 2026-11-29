import { redirect } from "next/navigation";

// This folder had no page of its own, so the host served a raw "Index of" listing of
// build files here (site sweep, 2026-11-28). Lessons live in their course's player (see [slug]/page.tsx); the catalogue lists the courses.
export default function AcademyModulesIndex() {
  redirect("/academy/tracks");
}
