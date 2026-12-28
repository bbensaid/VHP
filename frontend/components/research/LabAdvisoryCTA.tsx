'use client'

import Link from 'next/link'
import { useBrand } from '@/components/BrandContext'

interface LabAdvisoryCTAProps {
  category: string           // e.g. "Interoperability & Risk"
  practiceHref: string       // e.g. "/advisory/it-consulting"
  practiceLabel: string      // e.g. "Health IT Consulting"
  practiceIcon: string       // e.g. "💻"
  bullets: string[]          // 3 things HTR can do based on what they just modeled
  toolParam: string          // URL param: which tool category they used
}

export default function LabAdvisoryCTA({
  category,
  practiceHref,
  practiceLabel,
  practiceIcon,
  bullets,
  toolParam,
}: LabAdvisoryCTAProps) {
  const { config: brand } = useBrand()
  if (brand.learning) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 mt-4">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-3">Free pro bono help</p>
        <h3 className="ty-h3 font-black text-slate-900 mb-2">Working on this at a public agency or nonprofit?</h3>
        <p className="text-sm text-slate-600 mb-5 leading-relaxed max-w-prose">
          If you used these {category} for a real decision, you can ask for help with the next step: checking the
          assumptions, reading the results, or planning the work. There is no fee and nothing to buy.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/pro-bono?from=${encodeURIComponent(toolParam)}#request`}
            className="inline-flex items-center px-5 py-2.5 bg-emerald-700 text-white font-bold text-sm rounded-xl hover:bg-emerald-800 transition-colors"
          >
            Request free help
          </Link>
          <Link
            href="/teach"
            className="inline-flex items-center px-5 py-2.5 bg-white border border-slate-300 text-slate-700 font-semibold text-sm rounded-xl hover:border-emerald-400 transition-colors"
          >
            Use this tool in a class
          </Link>
        </div>
      </div>
    )
  }
  if (!brand.showAdvisory) return null
  const contactHref = `/advisory/contact?from=research-lab&category=${encodeURIComponent(toolParam)}&practice=${encodeURIComponent(practiceLabel)}`

  return (
    <div className="bg-linear-to-br from-fuchsia-50 via-white to-indigo-50 border border-fuchsia-200 rounded-2xl p-8 mt-4">
      <div className="flex flex-col md:flex-row md:items-start gap-6">

        {/* Left: text */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-600 bg-fuchsia-100 px-3 py-1 rounded-full">
              From Analysis to Action
            </span>
          </div>
          <h3 className="ty-h3 font-black text-slate-900 mb-2">
            You just modeled <span className="text-fuchsia-700">{category}</span>.<br />
            HTR Advisory can help you implement it.
          </h3>
          <p className="text-sm text-slate-500 mb-4 leading-relaxed">
            The analysis you ran here is the starting point. Our <strong className="text-slate-700">{practiceLabel}</strong> practice turns these models into real-world decisions, contracts, and transformation roadmaps.
          </p>
          <ul className="space-y-2 mb-6">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm text-slate-600">
                <span className="text-fuchsia-500 mt-0.5 shrink-0">✓</span>
                {b}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Link
              href={contactHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-fuchsia-600 text-white font-bold text-sm rounded-xl hover:bg-fuchsia-700 transition-colors shadow-sm"
            >
              Talk to an HTR Advisor →
            </Link>
            <Link
              href={practiceHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-semibold text-sm rounded-xl hover:border-fuchsia-300 hover:text-fuchsia-700 transition-all"
            >
              {practiceIcon} {practiceLabel} practice
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
