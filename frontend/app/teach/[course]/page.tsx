import Link from "next/link";
import { notFound } from "next/navigation";
import { brandedMetadata } from "@/lib/brand-server";
import { getTool } from "@/lib/taxonomy/tools";
import { chapterLabel, getTeachCourse } from "@/lib/teach";

type Props = { params: Promise<{ course: string }> };

export async function generateMetadata({ params }: Props) {
  const c = getTeachCourse((await params).course);
  return c ? brandedMetadata(c.title, `${c.subtitle}. ${c.format}. ${c.audience}`) : {};
}

const A = "font-semibold text-sky-800 dark:text-sky-300 underline underline-offset-2 decoration-sky-300 hover:decoration-sky-700";

export default async function CourseCompanion({ params }: Props) {
  const c = getTeachCourse((await params).course);
  if (!c) notFound();
  return (
    <div className="@container bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <section className="bg-sky-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <Link href="/teach" className="text-sm font-bold text-sky-200 hover:text-white">← All courses</Link>
          <h1 className="ty-h1 font-black tracking-tight mt-3 text-balance">{c.title}</h1>
          <p className="ty-hero text-sky-100 mt-2">{c.subtitle}</p>
          <p className="mt-6 max-w-2xl leading-relaxed text-sky-50">{c.why}</p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid @3xl:grid-cols-2 gap-10">
        <div>
          <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100 mb-3">What students will be able to do</h2>
          <ul className="list-disc pl-5 space-y-2 leading-relaxed">{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
        </div>
        <dl className="space-y-4 leading-relaxed">
          <div><dt className="font-bold text-slate-900 dark:text-slate-100">Format</dt><dd>{c.format}</dd></div>
          <div><dt className="font-bold text-slate-900 dark:text-slate-100">For</dt><dd>{c.audience}</dd></div>
          <div><dt className="font-bold text-slate-900 dark:text-slate-100">Student work</dt><dd>{c.assessment}</dd></div>
        </dl>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-2">Week by week</h2>
        <ol className="divide-y divide-slate-200 dark:divide-slate-700">
          {c.weeks.map((w, i) => (
            <li key={w.title} id={`week-${i + 1}`} className="py-8 grid @3xl:grid-cols-3 gap-x-10 gap-y-5 scroll-mt-20">
              <div>
                <p className="text-sm font-bold text-sky-800 dark:text-sky-300">Week {i + 1}</p>
                <h3 className="ty-h3 font-black text-slate-900 dark:text-slate-100 mt-1">{w.title}</h3>
                <p className="mt-2 italic">{w.question}</p>
              </div>
              <div className="@3xl:col-span-2 space-y-5 leading-relaxed">
                <div><h4 className="font-bold text-slate-900 dark:text-slate-100">In class</h4>
                  <ul className="list-disc pl-5 mt-1 space-y-1">{w.topics.map((t) => <li key={t}>{t}</li>)}</ul></div>
                <div><h4 className="font-bold text-slate-900 dark:text-slate-100">Activity</h4><p className="mt-1">{w.activity}</p></div>
                <div><h4 className="font-bold text-slate-900 dark:text-slate-100">Discuss</h4>
                  <ul className="list-disc pl-5 mt-1 space-y-1">{w.discuss.map((t) => <li key={t}>{t}</li>)}</ul></div>
                <div><h4 className="font-bold text-slate-900 dark:text-slate-100">Read and try</h4>
                  <ul className="mt-1 space-y-1">
                    {w.readings.map(([slug, sec]) => <li key={slug + sec}><Link href={`/read/${slug}`} className={A}>{chapterLabel(slug)}</Link>: {sec}</li>)}
                    {(w.pages ?? []).map(([href, label]) => <li key={href}><Link href={href} className={A}>{label}</Link></li>)}
                    {w.tools.map((id) => { const t = getTool(id); return <li key={id}>Tool: <Link href={t.href} className={A}>{t.label}</Link></li>; })}
                  </ul></div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid @3xl:grid-cols-2 gap-10 leading-relaxed">
          <div>
            <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100 mb-2">Main text</h2>
            <p>Bechir BenSaid, <em>Transforming Healthcare</em>. Free to read online or as a <a className={A} href="/HTR_Book_v46.pdf">PDF</a>. No purchase is needed for this course.</p>
          </div>
          <div>
            <h2 className="ty-h3 font-black text-slate-900 dark:text-slate-100 mb-2">Outside sources</h2>
            <ul className="space-y-1">{c.sources.map(([l, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className={A}>{l}</a></li>)}</ul>
          </div>
        </div>
      </section>
    </div>
  );
}
