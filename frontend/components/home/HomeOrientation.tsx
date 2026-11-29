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
import { readVisit, VISIT_LABEL, type LastVisit } from "@/lib/last-visit";
import { readRole, ROLES, ROLE_HOME, type RoleId } from "@/lib/user-role";
import { getTool } from "@/lib/taxonomy/tools";
import type { PillarId } from "@/lib/taxonomy/pillars";

export default function HomeOrientation({ selected, onSelect }: { selected: PillarId; onSelect: (id: PillarId) => void }) {
  const [visit, setVisit] = useState<LastVisit | null>(null);
  const [role, setRole] = useState<RoleId | null>(null);
  useEffect(() => { setVisit(readVisit()); setRole(readRole()); }, []);
  const forYou = role ? getTool(ROLE_HOME[role].tool) : null;
  const roleLabel = role ? ROLES.find((r) => r.id === role)?.label : null;

  return (
    <section aria-label="Start here" className="rounded-2xl border border-slate-200 bg-white shadow-sm mb-4 overflow-hidden">
      {visit && (
        <Link
          href={visit.href}
          className="group grid grid-cols-[minmax(0,1fr)_auto] sm:flex items-center gap-x-3 gap-y-0.5 px-4 md:px-6 py-3 bg-slate-900 text-white hover:bg-slate-800 transition-colors"
        >
          <span className="col-start-1 shrink-0 text-[10px] font-black uppercase tracking-widest text-slate-400">Pick up where you left off</span>
          <span className="col-start-1 min-w-0 truncate text-sm font-semibold">
            <span className="text-slate-400 font-medium">{VISIT_LABEL[visit.kind]}: </span>
            {visit.title}
            {visit.detail && <span className="text-slate-400 font-normal"> · {visit.detail}</span>}
          </span>
          <span className="col-start-2 row-start-1 row-span-2 ml-auto shrink-0 text-sm font-bold group-hover:translate-x-0.5 transition-transform" aria-hidden>→</span>
        </Link>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-4 md:gap-8 items-center p-4 md:px-6 md:py-5">
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Health Transformation Review</p>
          <p className="text-lg md:text-[1.35rem] lg:text-2xl font-black leading-snug tracking-tight text-slate-800 text-balance">
            Five pillars, in sequence. One test for every step: <span className="text-violet-600">is it just?</span>
          </p>
          {!visit && (
            <p className="text-[14px] leading-relaxed text-slate-600 mt-1.5 max-w-[62ch]">
              Policy, Technology, Economics, Clinical and Operations, in the order the book argues they must move. The book sets out
              the sequence, the Academy teaches it, and the Research Lab tests it on real states.
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            <Link href="/book" className="px-4 py-2 rounded-lg text-[13px] font-bold text-white bg-slate-900 hover:bg-slate-700 transition-colors">
              Read the book
            </Link>
            <Link href="/academy" className="px-3.5 py-2 rounded-lg text-[13px] font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400">
              Start learning
            </Link>
            <Link href="/research-lab" className="px-3.5 py-2 rounded-lg text-[13px] font-bold text-slate-700 bg-white border border-slate-300 hover:border-slate-400">
              Explore the tools
            </Link>
          </div>
          {forYou && roleLabel && (
            <p className="mt-2.5 text-[12.5px] text-slate-500">
              <span className="font-semibold text-slate-400">For a {roleLabel}:</span>{" "}
              <Link href={forYou.href} className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900">{forYou.label} →</Link>
              <Link href="/welcome" className="ml-2 text-slate-400 underline decoration-slate-200 underline-offset-2 hover:text-slate-600">change</Link>
            </p>
          )}
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-end gap-3">
            <FrameworkMapDiagram selected={selected} onSelect={onSelect} idPrefix="home-map" className="w-[170px] md:w-[210px] h-auto" />
            <Link href="/book" aria-label="Transforming Healthcare, the book" className="hidden md:block w-12 mb-2 rounded-sm overflow-hidden shadow-md ring-1 ring-slate-900/10 hover:-translate-y-0.5 transition-transform">
              <Image src="/book-cover.jpg" alt="" width={96} height={144} className="w-full h-auto" />
            </Link>
          </div>
          <p className="text-[10.5px] text-slate-400 text-center mt-1">
            The Five-Pillar Map, as on the book cover · <Link href="/about/framework#how-to-read" className="underline decoration-slate-300 underline-offset-2 hover:text-slate-600">How to read the map</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
