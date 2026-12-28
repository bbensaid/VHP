// ─── TEACH & PRO BONO (.org learning edition) ─────────────────────────────────
// The one list behind the header menu, sidebar section, footer, command palette
// and site map for the .org edition. Hidden on .com (lib/brand.ts isVisibleHref).

export interface LearningLink { href: string; label: string; desc: string }

export const TEACH_LINKS: readonly LearningLink[] = [
  { href: "/teach",                               label: "Teach with HTR",              desc: "Free course material for instructors and students" },
  { href: "/teach/ai-in-health-care",             label: "AI in Health Care",           desc: "Six-week course companion" },
  { href: "/teach/why-health-care-is-hard-to-fix", label: "Why Health Care Is Hard to Fix", desc: "Eight-week course companion" },
  { href: "/teach/health-care-cybersecurity",     label: "Health Care Cybersecurity",   desc: "Five-week course companion" },
  { href: "/teach/instructor-guide",              label: "Instructor Guide",            desc: "Discussion questions for all 16 chapters" },
  { href: "/teach/instructor",                    label: "About the Instructor",        desc: "Bechir BenSaid: background and teaching" },
];

export const PRO_BONO_LINKS: readonly LearningLink[] = [
  { href: "/pro-bono",          label: "Free Pro Bono Help",  desc: "For public-sector and nonprofit organizations" },
  { href: "/pro-bono#services", label: "What We Help With",   desc: "Eight areas of support, all free" },
  { href: "/pro-bono#request",  label: "Request Help",        desc: "Tell us what you are working on" },
];
