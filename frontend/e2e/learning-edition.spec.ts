import { test, expect } from "@playwright/test";

// The .org sites (and localhost) are the learning edition: free, no paid services
// (author's decision, 2026-12-28; lib/brand.ts).

for (const [from, to] of [
  ["/pricing", "/academy"], ["/subscribe", "/academy"], ["/upgrade", "/academy"],
  ["/advisory", "/pro-bono"], ["/advisory/contact", "/pro-bono"], ["/advisory-hub", "/pro-bono"],
  ["/connect", "/pro-bono"], ["/advisory/training", "/teach"], ["/billing-policy", "/terms"],
] as const) {
  test(`${from} goes to ${to}`, async ({ request }) => {
    const res = await request.get(from, { maxRedirects: 0 });
    expect([307, 308]).toContain(res.status());
    expect(new URL(res.headers()["location"], "http://x").pathname).toBe(to);
  });
}

for (const path of ["/", "/about", "/faq", "/academy", "/research-lab", "/teach", "/pro-bono", "/terms", "/site-map"]) {
  test(`${path} links to no commercial page`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const bad = await page.locator("a[href]").evaluateAll((as) =>
      as.map((a) => new URL((a as HTMLAnchorElement).href)).filter((u) => u.host === location.host && /^\/(advisory|pricing|subscribe|upgrade|connect|community|billing-policy)/.test(u.pathname)).map((u) => u.pathname));
    expect(bad).toEqual([]);
    await expect(page.locator("body")).not.toContainText(/talk to an? (HTR )?advisor|choose (a|your) plan/i);
  });
}

for (const path of ["/teach", "/teach/ai-in-health-care", "/teach/why-health-care-is-hard-to-fix", "/teach/health-care-cybersecurity", "/teach/instructor-guide", "/teach/instructor", "/pro-bono"]) {
  test(`${path} opens without an access code`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const page = await ctx.newPage();
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(path + "$"));
    await ctx.close();
  });
}

for (const file of ["/HTR_Book_v46.pdf", "/HTR_Instructor_Guide.docx"]) {
  test(`${file} downloads without an access code`, async ({ playwright, baseURL }) => {
    const api = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const res = await api.get(file, { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    expect((await res.body()).length).toBeGreaterThan(20_000);
    await api.dispose();
  });
}
