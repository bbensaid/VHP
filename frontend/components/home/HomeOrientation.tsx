"use client";

// Homepage orientation strip (author-approved 2026-11-29, option A + C):
// what HTR is in one line, the Five-Pillar Map (it follows the hero's slide and
// clicking a pillar opens its slide), and the three ways in. Returning visitors
// first see "Pick up where you left off" (lib/last-visit.ts), and the intro line
// they have already read is folded away.

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import FrameworkMapDiagram from "@/components/framework/FrameworkMapDiagram";
import IntroVideo from "@/components/home/IntroVideo";
import { readVisit, VISIT_LABEL, type LastVisit } from "@/lib/last-visit";
import { readRole, ROLES, ROLE_HOME, type RoleId } from "@/lib/user-role";
import { getTool } from "@/lib/taxonomy/tools";
import { useBrand } from "@/components/BrandContext";
import type { PillarId } from "@/lib/taxonomy/pillars";

export default function HomeOrientation({ selected, onSelect }: { selected: PillarId; onSelect: (id: PillarId) => void }) {
  const { config: { learning } } = useBrand();
  const [visit, setVisit] = useState<LastVisit | null>(null);
  const [role, setRole] = useState<RoleId | null>(null);
  useEffect(() => { setVisit(readVisit()); setRole(readRole()); }, []);
  const forYou = role ? getTool(ROLE_HOME[role].tool) : null;
  const roleLabel = role ? ROLES.find((r) => r.id === role)?.label : null;

  return (
    <section aria-label="Start here" className="@container rounded-2xl border border-slate-200 bg-white shadow-sm mb-4 overflow-hidden">
      {visit && (
        <Link
          href={visit.href}
          className="group flex flex-wrap items-center gap-x-3 gap-y-0.5 px-4 @2xl:px-6 py-3 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
        >
          <span className="basis-full @xl:basis-auto shrink-0 text-xs font-black uppercase tracking-widest text-slate-400">Pick up where you left off</span>
          <span className="flex-1 min-w-0 truncate text-sm font-semibold">
            <span className="text-slate-400 font-medium">{VISIT_LABEL[visit.kind]}: </span>
            {visit.title}
            {visit.detail && <span className="text-slate-400 font-normal"> · {visit.detail}</span>}
          </span>
          <span className="shrink-0 text-sm font-bold group-hover:translate-x-0.5 transition-transform" aria-hidden>→</span>
        </Link>
      )}

      <div className="flex flex-col @xl:flex-row @xl:items-center gap-3 @2xl:gap-6 p-4 @2xl:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1.5">Health Transformation Review</p>
          <p className="ty-fluid-title font-black tracking-tight text-slate-800 text-balance">
            The five pillars of health transformation, in sequence.
          </p>
          {!visit && (
            <p className="hidden @xl:block text-sm leading-relaxed text-slate-600 mt-1 max-w-prose">
              Policy, Technology, Economics, Clinical and Operations, in the order the book argues they must move: set out in the book, taught in the Academy, tested in the Research Lab.
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-2.5">
            <Link href="/book" className="px-3.5 py-1.5 rounded-lg text-sm font-bold text-white bg-slate-900 hover:bg-slate-700 transition-colors">
              Read the book
            </Link>
            <Link href="/academy" className="px-3 py-1.5 rounded-lg text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400">
              Start learning
            </Link>
            <Link href="/research-lab" className="px-3 py-1.5 rounded-lg text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400">
              Explore the tools
            </Link>
            <IntroVideo />
          </div>
          {learning && (
            <p className="mt-2.5 text-sm text-slate-600">
              Everything here is free.{" "}
              <Link href="/pro-bono" className="font-bold text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-900">Pro bono help for public agencies and nonprofits</Link>
              {" · "}
              <Link href="/teach" className="font-bold text-sky-700 underline decoration-sky-300 underline-offset-2 hover:text-sky-900">Course material for instructors</Link>
            </p>
          )}
          {forYou && roleLabel && (
            <p className="mt-2.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-400">For a {roleLabel}:</span>{" "}
              <Link href={forYou.href} className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900">{forYou.label} →</Link>
              <Link href="/welcome" className="ml-2 text-slate-400 underline decoration-slate-200 underline-offset-2 hover:text-slate-600">change</Link>
            </p>
          )}
        </div>

        <div className="flex @xl:flex-col items-center gap-3 @xl:gap-1 @xl:w-1/4 @5xl:w-1/6 shrink-0">
          <div className="flex items-end gap-2 w-1/4 @xl:w-full shrink-0">
            <FrameworkMapDiagram selected={selected} onSelect={onSelect} idPrefix="home-map" className="flex-1 min-w-0 h-auto" />
            <Link href="/book" aria-label="Transforming Healthcare, the book" className="hidden @3xl:block w-1/5 shrink-0 mb-1 rounded-sm overflow-hidden shadow-md ring-1 ring-slate-900/10 hover:-translate-y-0.5 transition-transform">
              <Image src="/book-cover.jpg" alt="" width={96} height={144} className="w-full h-auto" />
            </Link>
          </div>
          <p className="text-xs text-slate-400 @xl:text-center">
            The Five-Pillar Map, as on the book cover · <Link href="/about/framework#how-to-read" className="underline decoration-slate-300 underline-offset-2 hover:text-slate-600">How to read the map</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
