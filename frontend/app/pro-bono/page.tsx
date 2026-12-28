import { Suspense } from "react";
import { brandedMetadata } from "@/lib/brand-server";
import { PRO_BONO_ELIGIBLE, PRO_BONO_SERVICES } from "@/lib/pro-bono";
import RequestForm from "./RequestForm";

export const generateMetadata = () =>
  brandedMetadata("Free Pro Bono Help", "Free help with health IT, program management, policy, payment reform, security, AI governance, grants and training, for public-sector and nonprofit organizations.");

const STEPS = [
  ["Write to us", "Use the form below. A few sentences are enough."],
  ["Talk", "We have a first conversation to see whether we can help. If we cannot, we say so."],
  ["Agree on something small", "One question, one document or one session, with a clear end."],
  ["Keep the work", "You own what we produce together, and your team learns how it was done."],
];

export default function ProBonoPage() {
  return (
    <div className="@container bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">
      <section className="bg-emerald-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 @3xl:py-16">
          <h1 className="ty-h1 font-black tracking-tight max-w-3xl text-balance">Free help for the organizations that serve everyone</h1>
          <p className="ty-hero text-emerald-50 mt-4 max-w-2xl leading-relaxed">
            If you work for a public agency or a nonprofit, you can ask HTR for help with health care reform, technology and planning. There is no fee, now or later, and nothing to buy.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <a href="#request" className="px-5 py-3 rounded-lg bg-white text-emerald-900 font-bold hover:bg-emerald-50">Request help</a>
            <a href="#services" className="px-5 py-3 rounded-lg border border-emerald-300 font-bold hover:bg-emerald-800">What we help with</a>
          </div>
        </div>
      </section>

      <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
        <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-6">What we help with</h2>
        <dl className="grid @2xl:grid-cols-2 gap-x-12 gap-y-7">
          {PRO_BONO_SERVICES.map((s) => (
            <div key={s.id}>
              <dt className="ty-h3 font-black text-slate-900 dark:text-slate-100">{s.title}</dt>
              <dd className="mt-1 leading-relaxed">{s.desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-emerald-50 dark:bg-emerald-950/40 border-y border-emerald-200 dark:border-emerald-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid @3xl:grid-cols-2 gap-10 leading-relaxed">
          <div>
            <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-3">Who can ask</h2>
            <ul className="list-disc pl-5 space-y-1.5">{PRO_BONO_ELIGIBLE.map((e) => <li key={e}>{e}</li>)}</ul>
            <p className="mt-4">Any state. We can work in English, French or Arabic.</p>
          </div>
          <div>
            <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-3">What we cannot do</h2>
            <p>
              We do not give legal, actuarial, audit, tax or clinical advice, and we do not lobby or speak for you before an agency.
              We take no work for companies, and no fees or referrals from vendors.
            </p>
            <p className="mt-3">
              HTR is a small effort led by the author of <em>Transforming Healthcare</em>, so time is limited. We also decline requests that
              would conflict with the author&rsquo;s public service duties, including matters the author has worked on for the State of Vermont.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-6">How it works</h2>
        <ol className="grid @2xl:grid-cols-2 @5xl:grid-cols-4 gap-8">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <p className="font-black text-slate-900 dark:text-slate-100">{i + 1}. {t}</p>
              <p className="mt-1 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="request" className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="ty-h2 font-black text-slate-900 dark:text-slate-100 mb-2">Request help</h2>
          <Suspense><RequestForm /></Suspense>
        </div>
      </section>
    </div>
  );
}
