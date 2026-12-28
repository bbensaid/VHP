// ─── BRAND VARIANTS ───────────────────────────────────────────────────────────
// The platform serves four domains from a single deployment:
//   healthtransformationsolutions.org / .com  → "solutions" (full functionality)
//   healthtransformationreview.org    / .com  → "review"    (reduced: no advisory)
//
// 99% of the app is identical across domains. The only differences are the logo
// wordmark, the display name, and whether the "Advisory Services" section
// is shown. Everything flows from a single brand value resolved per request from
// the Host header.

export type Brand = "solutions" | "review";

export interface BrandConfig {
  /** Wordmark shown under the logo and used in the display name. */
  logoWord: string;
  /** Full brand name for <title>, metadata, footer copyright. */
  displayName: string;
  /** Whether the paid "Advisory Services" nav section is available. */
  showAdvisory: boolean;
  /** True on the non-commercial .org edition (see isLearningHost). */
  learning: boolean;
}

export const BRAND_CONFIG: Record<Brand, BrandConfig> = {
  solutions: {
    logoWord: "SOLUTIONS",
    displayName: "Health Transformation Solutions",
    showAdvisory: true,
    learning: false,
  },
  review: {
    logoWord: "REVIEW",
    displayName: "Health Transformation Review",
    showAdvisory: false,
    learning: false,
  },
};

/**
 * Resolve the brand from a request host. Defaults to "solutions" so an unknown
 * host (localhost, preview deploys, etc.) gets the full-functionality variant.
 */
export function resolveBrand(host: string | null | undefined): Brand {
  if (!host) return "solutions";
  const h = host.toLowerCase();
  // Production: the review domains. Local dev: use a `review.localhost` alias
  // (or any host starting with `review.`) to preview the reduced variant.
  if (h.includes("healthtransformationreview") || h.startsWith("review.")) {
    return "review";
  }
  return "solutions";
}

export function getBrandConfig(brand: Brand): BrandConfig {
  return BRAND_CONFIG[brand];
}

// ─── THE LEARNING EDITION (.org) ──────────────────────────────────────────────
// Author's decision, 2026-12-28: the .org domains are the non-commercial arm.
// They sell nothing — no plans, no payments, no paid advisory — and offer
// teaching material plus free pro bono help for public-sector and nonprofit
// organizations. The .com domains are left exactly as they were, so nothing
// commercial is deleted from the code; it is switched off by host.

/** True on every host except the .com domains (so localhost and previews show
 *  the .org edition). Preview the .com edition with a "Host: …com" header. */
export function isLearningHost(host: string | null | undefined): boolean {
  return !normalizeHost(host).endsWith(".com");
}

/** The config for a request host: brand identity plus the edition's rules.
 *  Use this, not getBrandConfig, wherever showAdvisory or learning matters. */
export function configForHost(host: string | null | undefined): BrandConfig {
  const base = BRAND_CONFIG[resolveBrand(host)];
  return isLearningHost(host) ? { ...base, showAdvisory: false, learning: true } : base;
}

/** Where a commercial path goes on the learning edition; null if it is not one.
 *  Temporary redirects (proxy.ts), so the decision stays reversible. */
export function learningRedirect(pathname: string): string | null {
  const at = (p: string) => pathname === p || pathname.startsWith(p + "/");
  if (at("/advisory/training")) return "/teach";
  if (at("/advisory/reports")) return "/briefings";
  if (at("/advisory") || at("/advisory-hub") || at("/connect") || at("/connect-hub") || at("/community")) return "/pro-bono";
  if (at("/pricing") || at("/subscribe") || at("/upgrade")) return "/academy";
  if (at("/billing-policy")) return "/terms";
  if (at("/account/billing") || at("/account/subscription") || at("/account/referrals")) return "/account";
  return null;
}

/** True for paths that exist only on the learning edition. */
export function isLearningOnlyPath(pathname: string): boolean {
  return /^\/(teach|pro-bono)(\/|$|\?|#)/.test(pathname);
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
// Every public email address is contact@<the domain the visitor is on>
// (author's decision, 2026-11-15). All four domains deliver to the same Google
// Workspace mailbox (healthtransformationreview.org, with the other three as
// alias domains). Hosts that are not one of the four (preview deploys, local)
// use the primary domain. /advisory/contact is the Advisory engagement form,
// not a contact page.
export const PRIMARY_DOMAIN = "healthtransformationreview.org";

/** Mailbox the platform itself writes to (tester reports, admin notices). */
export const ADMIN_EMAIL = `contact@${PRIMARY_DOMAIN}`;

/** Placeholder for module-level link lists; swapped for the visitor's
 *  contact address at render time (components know the domain, modules don't). */
export const CONTACT_LINK = "mailto:__contact__";

/** The public contact address for a request host. */
export function contactEmailFor(host: string | null | undefined): string {
  const h = normalizeHost(host);
  return `contact@${isAccessDomain(h) ? h : PRIMARY_DOMAIN}`;
}

/** True for any path inside the Advisory section, blocked on the Review brand and on .org. */
export function isAdvisoryPath(href: string): boolean {
  return /^\/(advisory|advisory-hub|connect|connect-hub|community)(\/|$|\?|#)/.test(href);
}

/** True for plan, payment and billing pages, which the .org edition does not have. */
export function isCommercialPath(href: string): boolean {
  return /^\/(pricing|subscribe|upgrade|billing-policy|account\/(billing|subscription|referrals))(\/|$|\?|#)/.test(href);
}

/** The single rule for whether a nav link is shown on the current edition. */
export function isVisibleHref(href: string, config: Pick<BrandConfig, "showAdvisory" | "learning">): boolean {
  if (isAdvisoryPath(href)) return config.showAdvisory;
  if (isCommercialPath(href)) return !config.learning;
  if (isLearningOnlyPath(href)) return config.learning;
  return true;
}

// ─── DOMAIN-SCOPED ACCESS ─────────────────────────────────────────────────────
// Beta access codes are scoped to one or more of these canonical hostnames.
// A code is only valid on a domain listed in its `allowed_domains` column.
// This is the single source of truth referenced by the verify route, the
// admin UI, and the SQL migration.

export const ACCESS_DOMAINS = [
  "healthtransformationreview.org",
  "healthtransformationreview.com",
  "healthtransformationsolutions.org",
  "healthtransformationsolutions.com",
] as const;

export type AccessDomain = (typeof ACCESS_DOMAINS)[number];

/**
 * Normalize a raw request Host header to a canonical hostname:
 *   - lowercase
 *   - strip port (":3000")
 *   - strip a leading "www."
 * Returns the bare hostname, e.g. "healthtransformationreview.org".
 */
export function normalizeHost(host: string | null | undefined): string {
  if (!host) return "";
  return host
    .toLowerCase()
    .trim()
    .split(":")[0]
    .replace(/^www\./, "");
}

/** True if the normalized host is one of the four production access domains. */
export function isAccessDomain(host: string): host is AccessDomain {
  return (ACCESS_DOMAINS as readonly string[]).includes(host);
}
