import type { ReactNode } from "react";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import Logo from "@/components/Logo";
import { contactEmailFor, normalizeHost } from "@/lib/brand";
import { requireLearningEdition } from "@/lib/brand-server";

/** Wraps /teach and /pro-bono. These pages open without an access code (proxy.ts),
 *  and the root layout gives visitors without one no site header, so this supplies
 *  a small one. With a code, the normal site shell is already around the page. */
export default async function LearningFrame({ children }: { children: ReactNode }) {
  await requireLearningEdition();
  const host = (await headers()).get("host");
  const hasCode = (await cookies()).get("htr_beta")?.value === `granted:${normalizeHost(host)}`;
  if (hasCode) return <>{children}</>;
  const email = contactEmailFor(host);
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      <header className="border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <Link href="/teach"><Logo /></Link>
          <nav aria-label="Main" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-700">
            <Link href="/teach" className="hover:text-indigo-700">Courses</Link>
            <Link href="/teach/instructor-guide" className="hover:text-indigo-700">Instructor guide</Link>
            <Link href="/teach/instructor" className="hover:text-indigo-700">Instructor</Link>
            <Link href="/pro-bono" className="hover:text-indigo-700">Free pro bono help</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-slate-50 text-sm text-slate-600">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-2">
          <p>
            The full platform (book reader, Academy and Research Lab) is in testing and opens with an access code.
            To request one, write to <a className="font-semibold text-indigo-700 underline" href={`mailto:${email}`}>{email}</a>.
          </p>
          <p>The whole book is also available as a <a className="font-semibold text-indigo-700 underline" href="/HTR_Book_v46.pdf">free PDF</a>, no code needed.</p>
        </div>
      </footer>
    </div>
  );
}
