import Link from "next/link";
import { brandedMetadata } from "@/lib/brand-server";
import { TEACH_COURSES } from "@/lib/teach";

export const generateMetadata = () =>
  brandedMetadata("Teach with HTR", "Free course material on American health care: week-by-week companions, discussion questions for every chapter of Transforming Healthcare, and interactive tools for class.");

const USES = [
  ["Teach a whole course", "Take a course companion below as it is. Each week has a question, readings, a class activity and discussion prompts."],
  ["Borrow one session", "Use a single chapter with its questions from the Instructor Guide. Most fit a 90-minute class."],
  ["Run a lab", "Appendix H of the book walks a fictional 25-bed hospital through the tools in two to three hours."],
];

export default function TeachPage() {
  return (
    <div className="@container bg-white dark:bg-slate-900">
      <section className="bg-sky-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 @3xl:py-16">
          <h1 className="ty-h1 font-black tracking-tight max-w-3xl text-balance">Teach health care reform with real cases and working tools</h1>
          <p className="ty-hero text-sky-100 mt-4 max-w-2xl leading-relaxed">
            Everything here is free for instructors and students: the book, the course companions, the discussion questions and the tools.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link href="#courses" className="px-5 py-3 rounded-lg bg-white text-sky-900 font-bold hover:bg-sky-50">See the courses</Link>
            <Link href="/teach/instructor-guide" className="px-5 py-3 rounded-lg border border-sky-300 font-bold hover:bg-sky-800">Open the Instructor Guide</Link>
          </div>
        </div>
      </section>

      <section id="courses" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
        <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-6">Course companions</h2>
        <div className="grid @3xl:grid-cols-3 gap-5">
          {TEACH_COURSES.map((c) => (
            <Link key={c.slug} href={`/teach/${c.slug}`} className="group flex flex-col rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:border-sky-500 hover:shadow-md transition-all">
              <h3 className="ty-h3 font-black text-slate-900 dark:text-slate-100 group-hover:text-sky-800 dark:group-hover:text-sky-300">{c.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 mt-1">{c.subtitle}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">{c.format}</p>
              <span className="mt-auto pt-5 text-sm font-bold text-sky-800 dark:text-sky-300">Open the week-by-week plan →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-slate-800/50 border-y border-slate-200 dark:border-slate-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-6">Three ways to use it</h2>
          <dl className="grid @3xl:grid-cols-3 gap-8">
            {USES.map(([t, d]) => (
              <div key={t}>
                <dt className="font-bold text-slate-900 dark:text-slate-100">{t}</dt>
                <dd className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-3">Teaching at a public school or a nonprofit?</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          We can help you fit the material to your class, visit as a guest speaker, or build a session for your staff. It is free.{" "}
          <Link href="/pro-bono#request" className="font-bold text-sky-800 dark:text-sky-300 underline underline-offset-2">Tell us what you teach</Link>.
        </p>
      </section>
    </div>
  );
}
