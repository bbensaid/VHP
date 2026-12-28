// Free pro bono help for public-sector and nonprofit organizations (author's
// decision 2026-12-28). Everything offered here must be something one person can
// honestly do for free: no legal, actuarial, audit, clinical or lobbying work.
export const PRO_BONO_SERVICES = [
  { id: "health-it", title: "Health IT and data exchange", desc: "Plan a health information exchange connection, read a vendor proposal, or make sense of FHIR and your state's data sharing rules." },
  { id: "program", title: "Program and portfolio management", desc: "Set up a charter, a governance group, a schedule and a risk register that people will really use." },
  { id: "policy", title: "Policy analysis", desc: "Work out what a new rule, waiver or bill means for your organization, in plain language." },
  { id: "payment", title: "Payment reform readiness", desc: "Look at your readiness for value-based contracts or global budgets with the platform's tools and your own numbers." },
  { id: "privacy", title: "Privacy and security planning", desc: "Review your security plan and incident plan, and run a tabletop exercise with your team." },
  { id: "ai", title: "AI governance", desc: "Write a first AI policy and set up a simple way to approve, watch and switch off tools." },
  { id: "grants", title: "Grant and RFP second reader", desc: "Get a careful outside read of an application, scope of work or evaluation plan before it goes out." },
  { id: "training", title: "Staff training", desc: "A free session for your team or board, built from the Academy and the book." },
] as const;

export const PRO_BONO_ELIGIBLE = [
  "Federal, state, county, city and tribal agencies",
  "Community health centers, free clinics and rural health clinics",
  "Nonprofit and public hospitals",
  "Community, advocacy and patient organizations",
  "Public schools, colleges and universities",
] as const;
