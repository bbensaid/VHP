import Link from "next/link";
import { brandedMetadata } from "@/lib/brand-server";
import { TEACH_COURSES } from "@/lib/teach";

export const generateMetadata = () =>
  brandedMetadata("About the Instructor", "Bechir BenSaid, author of Transforming Healthcare: background in health information technology, program management, finance and teaching.");

// Author-stated facts only (2026-12-28). Do not add dates, titles or results without the author.
const SECTIONS: [string, string[]][] = [
  ["Teaching", [
    "Daniel Webster College, New Hampshire: taught Financial Accounting for one semester",
    "Thunderbird: teaching assistant in the MBA program; assisted with and taught International Economics for one semester",
    "Middle and high school: taught mathematics, accounting and computer programming for one year",
  ]],
  ["Health care and public service", [
    "About ten years in health IT for the State of Vermont, as Health Information Exchange Program Manager and then Portfolio Manager for health reform IT projects",
    "Author of Transforming Healthcare and builder of the HTR platform",
  ]],
  ["Earlier career", [
    "Programmer, project and program manager, Director of Supply Chain and Vice President of Operations, in companies from startups to large firms",
  ]],
  ["Education", [
    "MS in Computer Science, University of Vermont",
    "MBA in Finance, Thunderbird",
    "BS in Computer Engineering, Tsinghua University, Beijing (taught in Mandarin)",
    "Executive education certificates in health care economics, policy, operations and AI from Harvard, MIT, Dartmouth, Columbia and Yale",
  ]],
  ["Certifications", ["PMP and PMI-ACP (Project Management Institute)", "CISSP and HCISPP (ISC2)"]],
  ["Languages", ["Arabic, French and English; Mandarin, formerly fluent"]],
];

export default function InstructorPage() {
  return (
    <div className="@container bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <section className="bg-sky-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <Link href="/teach" className="text-sm font-bold text-sky-200 hover:text-white">← Teach with HTR</Link>
          <h1 className="ty-h1 font-black tracking-tight mt-3">Bechir BenSaid</h1>
          <p className="ty-hero text-sky-100 mt-3 max-w-2xl leading-relaxed">
            He has taught economics, accounting, mathematics and programming, and has worked inside a state trying to rebuild its health system. He lives in San Francisco.
          </p>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 divide-y divide-slate-200 dark:divide-slate-700">
        {SECTIONS.map(([h, items]) => (
          <div key={h} className="py-6 grid @3xl:grid-cols-3 gap-x-10 gap-y-2">
            <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100">{h}</h2>
            <ul className="@3xl:col-span-2 space-y-2 leading-relaxed">{items.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
        <div className="py-6 grid @3xl:grid-cols-3 gap-x-10 gap-y-2">
          <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100">Courses</h2>
          <ul className="@3xl:col-span-2 space-y-2">
            {TEACH_COURSES.map((c) => <li key={c.slug}><Link href={`/teach/${c.slug}`} className="font-semibold text-sky-800 dark:text-sky-300 underline underline-offset-2">{c.title}</Link>: {c.subtitle.charAt(0).toLowerCase() + c.subtitle.slice(1)}</li>)}
          </ul>
        </div>
        <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
          The views in the book and on this platform are the author&rsquo;s own. They are not those of the State of Vermont or any other employer.
        </p>
      </section>
    </div>
  );
}
