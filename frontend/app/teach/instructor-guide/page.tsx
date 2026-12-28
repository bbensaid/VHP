import Link from "next/link";
import { brandedMetadata } from "@/lib/brand-server";
import { CHAPTER_QUESTIONS } from "@/lib/teach";

export const generateMetadata = () =>
  brandedMetadata("Instructor Guide", "Discussion questions and a class exercise for every chapter of Transforming Healthcare, free to use and adapt.");

export default function InstructorGuide() {
  return (
    <div className="@container bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <section className="bg-sky-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <Link href="/teach" className="text-sm font-bold text-sky-200 hover:text-white">← Teach with HTR</Link>
          <h1 className="ty-h1 font-black tracking-tight mt-3">Instructor Guide</h1>
          <p className="ty-hero text-sky-100 mt-3 max-w-2xl leading-relaxed">
            Discussion questions and one exercise for each chapter. None has a single right answer. Copy, change and hand out as you like.
          </p>
          <a href="/HTR_Instructor_Guide.docx" className="inline-block mt-6 px-5 py-3 rounded-lg bg-white text-sky-900 font-bold hover:bg-sky-50">Download as a Word document</a>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 divide-y divide-slate-200 dark:divide-slate-700">
        {CHAPTER_QUESTIONS.map((c) => (
          <article key={c.slug} id={c.slug} className="py-8 grid @3xl:grid-cols-3 gap-x-10 gap-y-3 scroll-mt-20">
            <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100">
              {c.slug === "conclusion" ? c.title : <Link href={`/read/${c.slug}`} className="hover:text-sky-800 dark:hover:text-sky-300">{c.title}</Link>}
            </h2>
            <div className="@3xl:col-span-2 leading-relaxed">
              <ol className="list-decimal pl-5 space-y-2">{c.questions.map((q) => <li key={q}>{q}</li>)}</ol>
              <p className="mt-4"><strong className="text-slate-900 dark:text-slate-100">Exercise.</strong> {c.exercise}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
