# Playwright Smoke Tests

End-to-end smoke tests for the HTR platform. They catch render-time crashes, missing imports, and broken routes before they ship. They do **not** exercise interactivity in depth — that's for follow-up specs.

## What's covered

- **smoke.spec.ts** — Top 10 routes render with the expected H1 text. Catches the "I broke a pillar page and forgot to test it" failure mode.
- **launch-readiness.spec.ts** — robots.txt, sitemap.xml (host-rooted, gated routes absent), title/description/og:site_name on key pages, noindex on auth pages, security headers incl. CSP `media-src` for Supabase-hosted narration, branded 404.
- **chat-api.spec.ts** — `/api/chat` contract: rejects invalid bodies, accepts valid ones, gracefully reports backend-down state. `/api/health` returns the expected shape.

- **signed-in / email-flows / crawl-signed-in** — sign in as real users against the live database, so they need `SUPABASE_SERVICE_ROLE_KEY` from `.env.local` (loaded by [support/live-db.ts](support/live-db.ts)). In CI they are reported as **skipped**: the repository is public and that key must not be a CI secret. Run them locally before a release.

## First-time setup

```bash
# Install Playwright + the Chromium browser (~150 MB). One-time.
npm run test:e2e:install

# Add @playwright/test as a dev dependency (not yet in package.json)
npm install --save-dev @playwright/test
```

The `@playwright/test` package is deliberately **not** in `package.json` by default — it's a 200+MB install and most contributors don't need it on every clone. Add it on demand or via the CI workflow.

## Running locally

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run test:e2e
```

Override the base URL when testing against a different environment:

```bash
PLAYWRIGHT_BASE_URL=https://preview-xyz.vercel.app npm run test:e2e
```

## How the beta gate is handled

The platform is gated behind a domain-scoped `htr_beta=granted:<host>` cookie set by [/beta](../app/beta/page.tsx) and checked in [app/layout.tsx](../app/layout.tsx) (the host must match the request host; a bare legacy `granted` value re-prompts at the gate). [`playwright.config.ts`](../playwright.config.ts) pre-sets `granted:localhost` via `storageState` so every test bypasses the gate. Note: testing against a Vercel preview URL with `PLAYWRIGHT_BASE_URL` will hit the gate, because the cookie is pinned to `localhost`.

If the beta gate is removed at GA, the cookie just becomes a no-op — no test change required.

## Adding a new test

Drop a `*.spec.ts` file in this directory. Playwright auto-discovers it.

```ts
import { test, expect } from "@playwright/test";

test("my new page renders", async ({ page }) => {
  await page.goto("/my-new-page");
  await expect(page.locator("body")).toContainText("Expected text");
});
```

## Known gaps

- No visual-regression / screenshot diffing yet.
- No mobile viewport coverage — desktop Chrome only.
- No tests for the AI Analyst conversational flow (the backend dependency makes this fragile in CI).
