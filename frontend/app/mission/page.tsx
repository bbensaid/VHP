import { currentConfig, currentContactEmail } from "@/lib/brand-server";
import Link from "next/link";

export const metadata = {
  title: "Our Mission | HTR",
  description: "HTR's mission is to equip healthcare leaders with the independent intelligence needed to navigate one of the most complex transformations in American healthcare.",
};
import {
  LightBulbIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  HeartIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

// Five pillars, in the book's load-bearing order (Policy → Technology →
// Economics → Clinical → Operations). These are the numbered cards.
const pillars = [
  { label: "Policy", color: "text-blue-700", bg: "bg-blue-600", border: "border-blue-200", question: "Is it permissible?", href: "/policy" },
  { label: "Technology", color: "text-indigo-700", bg: "bg-indigo-500", border: "border-indigo-200", question: "Is it possible?", href: "/technology" },
  { label: "Economics", color: "text-emerald-700", bg: "bg-emerald-500", border: "border-emerald-200", question: "Is it sustainable?", href: "/economics" },
  { label: "Clinical", color: "text-rose-700", bg: "bg-rose-500", border: "border-rose-200", question: "Is it effective?", href: "/clinical" },
  { label: "Operations", color: "text-amber-700", bg: "bg-amber-500", border: "border-amber-200", question: "Is it executable?", href: "/operations" },
];

// The sixth question — and deliberately not a sixth pillar. Rendered unnumbered
// and apart, because it is a test applied to all five above rather than a
// co-equal variable competing with them for budget, staff and attention.
const equityImperative = {
  label: "The Equity Imperative",
  color: "text-violet-700",
  bg: "bg-violet-500",
  border: "border-violet-200",
  question: "Is it just?",
  href: "/equity",
};

const values = [
  {
    icon: MagnifyingGlassIcon,
    color: "text-indigo-600",
    iconBg: "bg-indigo-50",
    border: "border-indigo-100",
    title: "Intellectual Rigor",
    body: "Every analysis is grounded in primary sources — CMS filings, legislative text, peer-reviewed evidence, and real financial disclosures. We do not trade in speculation dressed as insight.",
  },
  {
    icon: ShieldCheckIcon,
    color: "text-slate-700",
    iconBg: "bg-slate-100",
    border: "border-slate-200",
    title: "Editorial Independence",
    body: "No sponsored content. No pharma funding. No technology vendor relationships that influence our assessments. Every figure is sourced where it appears, and what cannot be confirmed is left out.",
  },
  {
    icon: LightBulbIcon,
    color: "text-amber-600",
    iconBg: "bg-amber-50",
    border: "border-amber-100",
    title: "Systemic Thinking",
    body: "A policy that is permissible but economically unsustainable is not a solution. A technology that is possible but clinically ineffective is not progress. We test every insight across all five pillars, and against the Equity Imperative, before it reaches you.",
  },
  {
    icon: HeartIcon,
    color: "text-rose-600",
    iconBg: "bg-rose-50",
    border: "border-rose-100",
    title: "Community First",
    body: "Transformation is only meaningful if it improves outcomes for the patients and communities it serves — all of them. We hold every analysis accountable to everyone it affects, rural and urban, insured and uninsured, young and old, and we check that no group is made worse off along the way.",
  },
  {
    icon: UserGroupIcon,
    color: "text-emerald-600",
    iconBg: "bg-emerald-50",
    border: "border-emerald-100",
    title: "Cross-Disciplinary Collaboration",
    body: "Policymakers, economists, clinicians, technologists, and equity advocates do not naturally speak the same language. HTR is the translation layer — and we hold every piece of intelligence we publish to the five-pillar, one-imperative standard.",
  },
  {
    icon: ChartBarIcon,
    color: "text-violet-600",
    iconBg: "bg-violet-50",
    border: "border-violet-100",
    title: "Radical Transparency",
    body: "We name our sources where each number appears, and we label illustrative inputs as illustrative. When we revise a position based on new evidence, we say so explicitly. Accountability is non-negotiable at every level of our work.",
  },
];


export default async function MissionPage() {
  const { learning } = await currentConfig();
  const contactEmail = await currentContactEmail();
  const contactHref = `mailto:${contactEmail}`;
  return (
    <div className="bg-white font-sans text-slate-800 min-h-screen">

      {/* ── MISSION & VISION — TRUE HERO ──────────────────────────────────── */}
      <section className="relative bg-indigo-700 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute bottom-0 left-1/4 w-125 h-125 bg-violet-600/10 rounded-full blur-3xl translate-y-1/2 pointer-events-none" />
        <div className="absolute top-0 right-0 w-100 h-100 bg-indigo-600/10 rounded-full blur-3xl -translate-y-1/3 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <span className="inline-block text-[11px] font-black tracking-[0.2em] uppercase text-indigo-400 mb-10 border border-indigo-800 bg-indigo-900/40 px-4 py-1.5 rounded-full">
            Mission & Vision
          </span>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Mission */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-10 md:p-12 relative overflow-hidden backdrop-blur-sm">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 rounded-l-2xl" />
              <span className="text-[11px] font-black tracking-[0.2em] uppercase text-indigo-400 mb-5 block">
                Our Mission
              </span>
              <p className="ty-h1 font-bold text-white leading-snug">
                To accelerate sustainable, value-based health system transformation by providing the cross-disciplinary intelligence that policymakers, executives, clinicians, and equity advocates need to act with confidence.
              </p>
              <div className="mt-8 pt-8 border-t border-white/10">
                <p className="text-slate-400 leading-relaxed text-sm">
                  We achieve this through five integrated analytical pillars — Policy, Technology, Economics, Clinical, and Operations — each held to the Equity Imperative, ensuring that no recommendation enters the field having been tested on only one dimension of a structurally complex problem.
                </p>
              </div>
            </div>

            {/* Vision */}
            <div className="bg-indigo-600/20 border border-indigo-500/30 rounded-2xl p-10 md:p-12 relative overflow-hidden">
              <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-400/20 rounded-full blur-2xl pointer-events-none" />
              <span className="text-[11px] font-black tracking-[0.2em] uppercase text-indigo-300 mb-5 block relative z-10">
                Our Vision
              </span>
              <p className="ty-h1 font-bold leading-snug text-white relative z-10">
                A health system that is financially resilient, technologically capable, clinically excellent, operationally disciplined, and equitable by design — not by exception.
              </p>
              <div className="mt-8 pt-8 border-t border-white/10 relative z-10">
                <p className="text-slate-300 leading-relaxed text-sm">
                  In this future, value-based care is no longer an experiment — it is the standard. Community hospitals, academic medical centers, and safety-net providers operate as interconnected networks, sharing data and coordinating care seamlessly. Equity is built into every algorithm, not patched on afterward. And the intelligence required to sustain this system is accessible to every decision-maker who needs it.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CORE VALUES ───────────────────────────────────────────────────── */}
      <section id="values" className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-14">
          <div>
            <span className="text-[11px] font-black tracking-[0.2em] uppercase text-indigo-600 mb-4 block">
              Core Values
            </span>
            <h2 className="ty-h1 font-black tracking-tight text-slate-900 leading-tight">
              What we stand for.
            </h2>
            <p className="ty-hero text-slate-500 mt-4 max-w-2xl">
              Six principles that govern every analysis, every recommendation, and every relationship we hold with the people who trust our intelligence.
            </p>
          </div>
          <Link
            href="/values"
            className="hidden md:inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 border border-indigo-200 hover:border-indigo-400 px-4 py-2 rounded-lg transition-all whitespace-nowrap"
          >
            View full Values page →
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {values.map((v) => (
            <div key={v.title} className={`bg-white border ${v.border} rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow`}>
              <div className={`w-12 h-12 ${v.iconBg} rounded-xl flex items-center justify-center mb-5`}>
                <v.icon className={`w-6 h-6 ${v.color}`} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">{v.title}</h3>
              <p className="ty-body text-slate-600 leading-relaxed">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── THE SIX-QUESTION STANDARD ─────────────────────────────────────── */}
      <section id="framework" className="bg-slate-50 border-y border-slate-200 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-14">
            <div className="max-w-2xl">
              <span className="text-[11px] font-black tracking-[0.2em] uppercase text-indigo-600 mb-4 block">
                Our Analytical Framework
              </span>
              <h2 className="ty-h1 font-black tracking-tight text-slate-900 mb-4">
                Every insight must answer five questions — then one more — before it reaches you.
              </h2>
              <p className="text-slate-600 ty-hero leading-relaxed">
                Five pillar questions, and a sixth that is deliberately not a pillar. Every analysis. No exceptions. HTR's framework treats Policy, Technology, Economics, Clinical, and Operations as load-bearing structural variables — because health system transformation fails when any one of them is ignored — and then asks of all five whether the result is just.
              </p>
            </div>
            <Link
              href="/about/framework"
              className="hidden md:inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 border border-indigo-200 hover:border-indigo-400 px-4 py-2 rounded-lg transition-all whitespace-nowrap"
            >
              View full Framework page →
            </Link>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
            {pillars.map((p, i) => (
              <Link
                key={p.label}
                href={p.href}
                className={`group block bg-white rounded-xl border ${p.border} p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-200`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-8 h-8 rounded-full ${p.bg} text-white flex items-center justify-center text-sm font-black`}>
                    {i + 1}
                  </div>
                  <h3 className={`font-black text-lg ${p.color}`}>{p.label}</h3>
                </div>
                <p className="text-slate-700 font-semibold text-sm mb-3">
                  &ldquo;{p.question}&rdquo;
                </p>
                <span className={`text-xs font-bold ${p.color} opacity-0 group-hover:opacity-100 transition-opacity`}>
                  Explore →
                </span>
              </Link>
            ))}
          </div>

          {/* The sixth question. Unnumbered and set apart on purpose: it is a
              test applied to all five pillars above, not a sixth pillar. */}
          <Link
            href={equityImperative.href}
            className={`group mt-4 block bg-white rounded-xl border-2 border-dashed ${equityImperative.border} p-6 hover:shadow-lg transition-all duration-200`}
          >
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <div className={`w-8 h-8 rounded-full ${equityImperative.bg} text-white flex items-center justify-center text-base font-black`}>
                ⚖
              </div>
              <h3 className={`font-black text-lg ${equityImperative.color}`}>{equityImperative.label}</h3>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Applied to all five — not a sixth pillar
              </span>
            </div>
            <p className="text-slate-700 font-semibold text-sm mb-3">
              &ldquo;{equityImperative.question}&rdquo;
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              A reform can improve the average while widening the gap, and pass every other test but this one. The Equity Imperative is a cross-cutting standard each pillar must meet on its own terms — not a separate workstream competing with them for budget, staff and attention.
            </p>
            <span className={`mt-3 inline-block text-xs font-bold ${equityImperative.color} opacity-0 group-hover:opacity-100 transition-opacity`}>
              Explore →
            </span>
          </Link>

          <div className="mt-8 bg-white border border-indigo-100 rounded-xl p-6 md:p-8 text-center">
            <p className="text-slate-600 text-base max-w-3xl mx-auto leading-relaxed">
              A policy intervention that passes question one but fails questions three, four, or five is not a solution — it is a well-intentioned mistake waiting to be made. HTR&rsquo;s editorial standard requires that every analysis we publish has been interrogated across all five pillars and the Equity Imperative.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-indigo-600 rounded-2xl p-10 md:p-16 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle at 20% 50%, white, transparent 50%), radial-gradient(circle at 80% 50%, white, transparent 50%)",
            }}
          />
          <div className="relative z-10">
            <h2 className="ty-h1 font-black mb-4">
              The mission begins with intelligence.
            </h2>
            <p className="text-indigo-200 text-lg mb-8 max-w-xl mx-auto">
              Explore our methodology, study the state performance index, {learning ? "or ask for free pro bono help if you work for a public agency or nonprofit." : "or connect with our advisory team."}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/about/methodology"
                className="inline-flex items-center gap-2 bg-white text-indigo-700 px-8 py-4 rounded-lg font-black hover:bg-indigo-50 transition-colors"
              >
                Read Our Methodology
              </Link>
              <Link
                href={contactHref}
                className="inline-flex items-center gap-2 bg-indigo-700 text-white border border-indigo-500 px-8 py-4 rounded-lg font-black hover:bg-indigo-800 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
