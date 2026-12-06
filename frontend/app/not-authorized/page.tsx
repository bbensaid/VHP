import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Access refused",
  robots: { index: false, follow: false },
};

/**
 * Where a signed-in user lands when they open a page their role does not
 * allow (the admin console). It used to redirect them to the home page with
 * no explanation, which looked like the site had simply reloaded.
 */
export default function NotAuthorized() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md">
        <div className="text-6xl font-black text-slate-200 mb-4">403</div>
        <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
          Access refused
        </h1>
        <p className="text-slate-600 mb-8">
          This page is for administrators only. Your account does not have
          permission to view it.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Go home
          </Link>
          <Link
            href="/account"
            className="px-6 py-2.5 border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-100 transition-colors"
          >
            My account
          </Link>
        </div>
      </div>
    </div>
  );
}
