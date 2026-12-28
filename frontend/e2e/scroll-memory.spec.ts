import { test, expect, type Page } from "@playwright/test";

/**
 * Back / Forward put the reader back where they were (2026-11-28).
 *
 * Pages scroll inside AppShell's #app-scroll box, not the window, so neither
 * the browser nor Next.js restored positions: Back landed at the bottom of the
 * previous page or somewhere unrelated, and new pages opened part-way down.
 * components/ScrollMemory.tsx fixes that; this is the test the reader's own
 * click → read → Back routine never had.
 */
test.describe.configure({ timeout: 240_000 });

const box = (p: Page) => p.locator("#app-scroll");
const pos = (p: Page) => box(p).evaluate((el) => el.scrollTop);
const scrollTo = (p: Page, y: number) => box(p).evaluate((el, y) => { el.scrollTop = y; }, y);
const toBottom = (p: Page) => box(p).evaluate((el) => { el.scrollTop = el.scrollHeight; return el.scrollTop; });

/** Scroll to y once the page is live (hydrated) and tall enough to get there. */
async function scrollAndHold(p: Page, y: number) {
  await expect(p.locator('html[data-scroll-memory="ready"]')).toHaveCount(1, { timeout: 120_000 });
  await expect(async () => {
    await scrollTo(p, y);
    expect(Math.abs((await pos(p)) - y)).toBeLessThanOrEqual(2);
  }).toPass({ timeout: 60_000 });
  await p.waitForTimeout(400); // let the position be recorded
}

const cases = [
  { name: "homepage card → Research Lab", start: "/", y: 1400, link: 'main a[href="/research-lab"]' },
  { name: "book → read a chapter", start: "/book", y: 3000, link: 'main a[href^="/read/"]' },
  { name: "pillar page → sub-page", start: "/policy", y: 1200, link: 'main a[href^="/policy/"]' },
];

for (const width of [1440, 390]) {
  for (const c of cases) {
    test(`${c.name} @${width}px: new page opens at top, Back restores, Forward restores`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(c.start);
      await expect(box(page)).toBeVisible();
      await scrollAndHold(page, c.y);

      const link = page.locator(c.link).first();
      const href = (await link.getAttribute("href"))!;
      await link.evaluate((a: HTMLAnchorElement) => a.click());
      await page.waitForURL((u) => u.pathname === href.split(/[?#]/)[0], { timeout: 120_000 });

      // New page: top, not wherever the previous page was.
      await expect.poll(() => pos(page), { timeout: 10_000 }).toBeLessThanOrEqual(2);

      // Read to the bottom, then Back: the exact spot on the previous page.
      await page.waitForTimeout(1500);
      const readTo = await toBottom(page);
      await page.waitForTimeout(400);
      await page.goBack();
      await expect.poll(() => pos(page), { timeout: 15_000 }).toBeGreaterThanOrEqual(c.y - 5);
      expect(Math.abs((await pos(page)) - c.y)).toBeLessThanOrEqual(5);

      // Forward: where reading stopped on the second page.
      await page.goForward();
      await expect.poll(async () => Math.abs((await pos(page)) - readTo), { timeout: 15_000 }).toBeLessThanOrEqual(150);
    });
  }
}

for (const width of [1918, 390]) test(`link to a book chapter lands on the chapter, and Back returns to the homepage hero @${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto("/");
  const bookLink = page.locator('section[aria-label="The five pillars in 2026"] a[href^="/book#chapter-"]').first();
  // Attached, not visible: the hero's Book button is hidden below the sm breakpoint
  // by design; the navigation behaviour under test is the same at every width.
  await expect(bookLink).toBeAttached({ timeout: 60_000 });
  await expect(page.locator('html[data-scroll-memory="ready"]')).toHaveCount(1, { timeout: 120_000 });
  const id = (await bookLink.getAttribute("href"))!.split("#")[1];
  await bookLink.evaluate((a: HTMLAnchorElement) => a.click());
  await page.waitForURL(/\/book#chapter-/, { timeout: 120_000 });
  await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 15_000 })
    .toBeLessThan(250);
  expect(await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
  await page.goBack();
  await expect.poll(() => pos(page), { timeout: 15_000 }).toBeLessThanOrEqual(2);
});

test("Academy lessons: Next updates the address; Back returns to the previous lesson at the same spot; Forward too", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // A long published lesson with a next lesson after it.
  await page.goto("/academy/tracks/hospital-finance/direct-indirect-costs");
  const box = page.locator("#lesson-scroll");
  await expect(box).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('html[data-scroll-memory="ready"]')).toHaveCount(1, { timeout: 120_000 });
  const first = new URL(page.url()).pathname;
  const pos = () => box.evaluate((el) => el.scrollTop);
  await expect(async () => {
    await box.evaluate((el) => { el.scrollTop = 1200; });
    expect(Math.abs((await pos()) - 1200)).toBeLessThanOrEqual(2);
  }).toPass({ timeout: 60_000 });
  // Precondition: the position is stored (a reader reads for seconds; a test acts in milliseconds).
  await expect.poll(() => page.evaluate((k) => JSON.parse(sessionStorage.getItem("htr-scroll-memory-lesson") || "{}")[k], first), { timeout: 15_000 }).toBe(1200);

  await page.getByRole("button", { name: /Next(?!\.js)/ }).last().click();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 15_000 }).not.toBe(first);
  const second = new URL(page.url()).pathname;
  await expect.poll(pos, { timeout: 10_000 }).toBeLessThanOrEqual(2);
  await page.waitForTimeout(1000);
  const readTo = await box.evaluate((el) => { el.scrollTop = Math.min(900, el.scrollHeight); return el.scrollTop; });
  await page.waitForTimeout(400);

  await page.goBack();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 15_000 }).toBe(first);
  await expect.poll(async () => Math.abs((await pos()) - 1200), { timeout: 15_000 }).toBeLessThanOrEqual(5);

  await page.goForward();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 15_000 }).toBe(second);
  await expect.poll(async () => Math.abs((await pos()) - readTo), { timeout: 15_000 }).toBeLessThanOrEqual(5);
});
