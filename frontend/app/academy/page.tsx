import Link from "next/link";
import { currentConfig } from "@/lib/brand-server";

export async function generateMetadata() {
  return (await currentConfig()).learning
    ? { title: "HTR Academy | Free Courses and Lessons", description: "Free courses, lessons and case studies on how health care reform works, for students, teachers and people who work in health care." }
    : { title: "HTR Academy | Intelligence & Masterclasses", description: "Executive education, expert faculty, and deep-dive case studies for healthcare leaders." };
}

export default async function AcademyHub() {
  const { learning } = await currentConfig();
  const audiences = [
    ...(learning ? [{ role: "Students &amp; Teachers", desc: "Anyone taking or teaching a course in health policy, public health, health administration, nursing or health IT." }] : []),
    { role: "Health System Leaders", desc: "CMOs, CFOs, and CEOs navigating value-based care transitions, technology adoption, and regulatory compliance." },
    { role: "Policy &amp; Government", desc: "State Medicaid directors, CMS staff, legislative analysts, and public health officials interpreting complex federal rules." },
    learning
      ? { role: "Nonprofits &amp; Community Groups", desc: "Community health centers, free clinics and patient organizations that need to understand a reform before it reaches them." }
      : { role: "Consultants &amp; Advisors", desc: "Strategy, IT, and financial consultants who need deep domain knowledge to serve healthcare clients effectively." },
  ];
  return (
    <div className="min-h-screen bg-white">

      {/* Page header */}
      <div className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400 block mb-0.5">HTR Academy</span>
          <h1 className="text-xl font-bold tracking-tight">{learning ? "Free courses and lessons" : <>Intelligence &amp; Masterclasses</>}</h1>
          <p className="text-sm text-slate-400 mt-0.5 max-w-2xl">{learning ? "For students, teachers and people who work in health care" : "Executive education for healthcare leaders"} — policy, technology, economics, clinical, and operations as one integrated system, each held to the Equity Imperative.</p>
        </div>
      </div>

      {/* What the Academy covers */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-black text-slate-900 mb-2">What the Academy Covers</h2>
        <p className="text-slate-500 mb-10 max-w-2xl">
          Every program is anchored in the HTR Five-Pillar Framework — Policy, Technology, Economics,
          Clinical, and Operations — and to the Equity Imperative that tests all five. Content is produced by practitioners and updated as the landscape shifts.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-sky-700 mb-3">
              Personalized Learning
            </h3>
            <p className="text-slate-600 ty-body leading-relaxed">
              An AI-powered engine that builds a custom learning path based on your role, knowledge gaps,
              and goals. Updated dynamically as you progress and as new content is published.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-sky-700 mb-3">
              Learning Tracks
            </h3>
            <p className="text-slate-600 ty-body leading-relaxed">
              Each course is organized into tracks and lessons — the Five Pillars, One Imperative course
              follows the book chapter by chapter. Completing a course issues a certificate that anyone can
              verify online.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-sky-700 mb-3">
              Courses &amp; Webinars
            </h3>
            <p className="text-slate-600 ty-body leading-relaxed">
              Deep-dive modules on specific topics — from CMS rule interpretation to FHIR implementation
              to value-based contract design. Webinars will be listed as they are scheduled.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-sky-700 mb-3">
              Case Studies &amp; Glossary
            </h3>
            <p className="text-slate-600 ty-body leading-relaxed">
              Real-world analyses of what worked, what failed, and why — across APM implementations,
              state waiver programs, AI deployments, and equity initiatives. The Glossary provides
              authoritative definitions across all five pillars and the Equity Imperative.
            </p>
          </div>
        </div>
      </div>

      {/* Who it's for */}
      <div className="bg-slate-50 border-y border-slate-100">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-black text-slate-900 mb-8">Who the Academy Is For</h2>
          <div className={learning ? "grid sm:grid-cols-2 gap-6" : "grid md:grid-cols-3 gap-6"}>
            {audiences.map((item) => (
              <div key={item.role} className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-black text-slate-900 mb-2" dangerouslySetInnerHTML={{ __html: item.role }} />
                <p className="text-sm text-slate-500 leading-relaxed" dangerouslySetInnerHTML={{ __html: item.desc }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {learning && (
        <div className="max-w-5xl mx-auto px-6 pt-16 grid sm:grid-cols-2 gap-6">
          <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50 p-6">
            <h2 className="ty-h3 font-black text-slate-900 mb-2">Training for your staff, free</h2>
            <p className="ty-body text-slate-700 mb-3">Public agencies and nonprofit organizations can ask for a free session built from these courses, or for pro bono help with a specific problem.</p>
            <Link href="/pro-bono" className="font-bold text-emerald-800 underline underline-offset-2">Ask for free pro bono help</Link>
          </div>
          <div className="rounded-xl border-2 border-sky-200 bg-sky-50 p-6">
            <h2 className="ty-h3 font-black text-slate-900 mb-2">Teaching a class?</h2>
            <p className="ty-body text-slate-700 mb-3">Week-by-week outlines for three short courses, discussion questions for every chapter of the book, and an instructor guide to download.</p>
            <Link href="/teach" className="font-bold text-sky-800 underline underline-offset-2">Open the teaching materials</Link>
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="max-w-5xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-black text-slate-900 mb-3">Ready to start?</h2>
        <p className="text-slate-500 mb-6">Begin with a personalized path, or browse the full course library.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/academy/personalized-learning"
            className="inline-block px-8 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl transition-colors"
          >
            Start Personalized Learning →
          </Link>
          <Link
            href="/academy/tracks"
            className="inline-block px-8 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-colors"
          >
            Browse All Courses →
          </Link>
        </div>
      </div>

    </div>
  );
}
