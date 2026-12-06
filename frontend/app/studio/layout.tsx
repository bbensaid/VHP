import { requireRole } from "@/lib/auth";

/**
 * The Sanity Studio is for admins only (2026-12-06). Signed-out visitors go to
 * /login; signed-in non-admins see /not-authorized. This runs on the server, so
 * the Studio bundle is never sent to anyone else. Editing still also needs a
 * Sanity account invited to the project.
 */
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin", "/not-authorized");
  return <>{children}</>;
}
