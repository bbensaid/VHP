// One printable sheet listing every change made on 27–28 November 2026 to the
// three printed guides, so the author prints this instead of reprinting them.
//   node changes_2026-11-28.js ../Testing_Round_2026-11-28/0_HTR_Documentation_Changes_2026-11-28.docx
// Built from `git diff ef35f6b5^ 95656b24` over the generators.
const { P, H1, B, table, box, gap, titlePage, build, OK_FILL } = require("./docstyle");

const c = [];
const add = (...x) => c.push(...x.flat());
const changes = (rows) => table(["Section", "Was", "Now"], rows, [18, 34, 48]);

add(
  titlePage("Documentation Changes, 27–28 November 2026", null, [
    "Every change made to your printed guides on 27 and 28 November. Keep this sheet with them instead of reprinting them. Where the guide on paper and this sheet disagree, this sheet is right.",
  ], "28 November 2026"),
  box("Which printed editions this updates", [
    "**Ecosystem, User and Operations Guide** dated 14 November 2026.",
    "**Master Documentation Set** dated 23 November 2026.",
    "**Infrastructure and Software Inventory** dated 14 November 2026.",
    "The **Content Production Guide** (14 November) did not change.",
    "The **Testing Guide** is new: print it separately (it is the one you test with).",
  ], OK_FILL),
  gap(),
  H1("The five changes in plain words"),
  B("**The AI Analyst needs an account.** Anyone not signed in sees “Sign in to use the AI Analyst” with Sign in and Create account buttons; the server refuses them too. Any account works, free included."),
  B("**Every account type uses Groq.** Free accounts get gpt-oss-20b; all others, admin included, get gpt-oss-120b; OpenAI gpt-4o-mini is the backup. No Claude model is used, and the Anthropic (Claude API) service was removed from the code and the documents."),
  B("**The AI Analyst is fast.** Answers take 3–6 seconds on every account type (admin answers took 30 seconds to over 3 minutes). The first answer after a quiet period can still take about 20 seconds."),
  B("**Groq's free plan is not enough.** It allows 8,000 tokens a minute for the whole site; one answer uses 3,000–7,000. Above that, answers come from the OpenAI backup with no wait. Upgrading Groq to its Developer plan (pay per use, about a tenth of a cent per answer) keeps every answer on Groq. Your decision."),
  B("**Sign-in emails work.** Supabase sends signup confirmation and password-reset emails through Google as contact@healthtransformationreview.org (set up 28 November). Newsletter-type emails (digest, course completion) are still not switched on."),
);

add(
  H1("1. Ecosystem, User and Operations Guide (14 November)"),
  changes([
    ["Cover box", "Lists three guides", "Adds the Testing Guide (28 November). All are in docs/, updated 28 November"],
    ["1. table, The platform", "44 tools", "45 tools"],
    ["1. table, The Academy", "19 courses, 105 tracks, 299 lessons", "25 courses, 145 tracks, 417 lessons"],
    ["1. table, The AI Analyst, Who it serves", "Everyone", "Signed-in members (any account)"],
    ["2.6 Asking the AI Analyst", "No sign-in rule", "New first point: you must be signed in; others see “Sign in to use the AI Analyst” with Sign in and Create account buttons, and the server refuses them"],
    ["2.6", "Answers are free for the platform: written by Groq's free models, with OpenAI as backup", "Written by Groq for every account type (free: gpt-oss-20b; all others, admin included: gpt-oss-120b), backup OpenAI gpt-4o-mini. No Claude model. Professional, advisory and admin accounts also get the data tools (state indicators, Vermont hospital, bed and HSA data, Research Lab finder)"],
    ["2.6", "After a quiet period the first answer can take about 20 seconds", "Answers take about 3–6 seconds; the first after a quiet period can take about 20"],
    ["2.6 (new box)", "—", "“Groq plan: your decision”: the free-plan limit and the Developer-plan upgrade (see the plain-words list above)"],
    ["2.7 Accounts", "During the beta, everything is open without an account", "Everything except the AI Analyst. An account adds the AI Analyst, My Library, bookmarks, progress and certificates"],
    ["2.7 table, free", "Reading, basic tools, the free AI model", "Reading, basic tools, the AI Analyst on the free model (gpt-oss-20b)"],
    ["3.1 Signing in", "Go to /login on healthtransformationreview.org, sign in, then open /admin", "Three steps: (1) open the site, enter an access code on /beta (remembered 7 days); (2) /login with bechir.bensaid@gmail.com: the header then shows Account instead of Login; (3) open /admin. Your account page must show ADMIN; if it shows FREE, tell Claude"],
    ["4.2 Routine checklist, Monthly", "Run the e2e suite on all four domains (57 checks each)", "Ask Claude to run the signed-in suite, the signed-in crawl, the email flows and the AI speed benchmark against production (28 Nov: 40/40 checks, 236 pages, all email flows passed, every answer under 6 s)"],
    ["5. Troubleshooting", "AI slow on the first question: about 20 seconds, then fast", "About 20 seconds, then 3–6 seconds"],
    ["5. Troubleshooting (new row)", "—", "AI slow on every question: a fault (answers should take 3–6 s). Tell Claude; it runs the speed benchmark and reads the Fly logs"],
    ["5. Troubleshooting (new row)", "—", "Signup or reset emails do not arrive: check Spam; then Supabase → Logs → Auth, search “smtp”, give Claude the line. Settings: Supabase → Authentication → Emails → SMTP Settings (contact@, a Google app password)"],
    ["6. Before launch, email", "Switch on email (Resend, Loops): no email keys in production", "Switch on newsletter email (Resend, Loops). Sign-in emails already work through Google since 28 Nov; digest and course-completion emails still have no keys"],
  ]),
);

add(
  H1("2. Master Documentation Set (23 November)"),
  changes([
    ["Preparation note (front)", "Prepared 23 November", "Adds: updated 28 November for your testing round (sign-in and admin fixes, sign-in emails, AI sign-in rule, Groq on every tier, speed, current counts; the Testing Guide is new)"],
    ["4. The Academy", "19 courses, 105 tracks and 299 lessons on 14 November", "Adds: on 28 November the live count was 25 published courses, 145 tracks and 417 lessons"],
    ["7.1 How one question is answered", "Groq writes the answer (quick tasks use gpt-oss-20b); over the free limit, OpenAI gpt-4o-mini writes it", "Free accounts and quick tasks use gpt-oss-20b. Over Groq's free limit (8,000 tokens a minute site-wide) OpenAI writes it at once, with no waiting: answers 3–6 s on every tier (were 30–200 s for admin)"],
    ["9.3 Routine checklist, Monthly", "Automated browser tests on all four domains (57 checks each)", "Live tests: signed-in suite (40 checks), signed-in crawl (236 pages), email flows, AI speed benchmark (all passed 28 Nov). Ask Claude to run them against production"],
    ["9.5 Payments and email", "None set in production, so the site sends no automatic email", "None set in production; only sign-in emails go out, through Google since 28 Nov"],
    ["10.1 Architecture, AI models", "Groq (answers, free); Anthropic wired for advisory users, no key set", "Groq (answers, every tier); OpenAI (embeddings, backup answers, audio). Anthropic removed"],
    ["11.1 Services at a glance", "Anthropic, Resend, Loops, Stripe, Sentry: wired, not on", "Resend, Loops, Stripe, Sentry (Anthropic removed)"],
  ]),
);

add(
  H1("3. Infrastructure and Software Inventory (14 November)"),
  changes([
    ["Preparation note (front)", "Prepared 14 November", "Adds: corrected 28 November (Academy, tool and library counts; Groq's free-plan limit; sign-in emails through Google). The “Anthropic key stored on Fly” is no longer listed as needing your login"],
    ["1. table, The Academy", "19 courses, 105 tracks, 299 lessons (all published)", "25 courses, 145 tracks, 417 lessons published (28 Nov)"],
    ["1. table, Tools", "44 tools, 35 in the Research Lab", "45 tools, 35 in the Research Lab"],
    ["1. table, AI Analyst", "60,299 searchable passages", "67,475 searchable passages (28 Nov)"],
    ["1.4 Tools and the Research Lab", "44 tools are registered", "45 tools are registered"],
    ["3. The one-page picture, AI models", "Groq (main, free), OpenAI, Anthropic (wired but unused)", "Groq (every tier), OpenAI (search, backup, audio)"],
    ["4. Complete inventory", "Row: Anthropic (Claude API), wired, not used", "Row removed"],
    ["5.8 Anthropic (Claude API)", "Whole section", "**Section removed.** The sections after it moved up one number: 5.9 Email, payments and error tracking is now 5.8; 5.10 Google Drive / Google Docs is now 5.9; 5.11 Domains is now 5.10"],
    ["9.3 What that means for cost, Groq", "Normally requests fit Groq's free 8,000-tokens-per-minute limit; $0", "Free plan: 8,000 tokens a minute for the whole site; one answer uses 3,000–7,000, so more than one or two answers a minute go to the backup (measured 28 Nov). Developer plan: pay per use, about 250,000 tokens a minute, about $0.001 an answer"],
    ["10. Money, not active", "Anthropic, Resend, Loops, Stripe, Sentry", "Resend, Loops, Stripe, Sentry"],
    ["11. Open problems, email", "No email is configured in production (no Resend or Loops key)", "Sign-in emails go through Google: Supabase sends signup and password-reset emails as contact@healthtransformationreview.org with a Google app password (set 28 Nov). Still no Resend or Loops key, so the site's own emails (digest, course completion) do not go out"],
  ]),
);

build(process.argv[2], "HTR Documentation Changes 27–28 November 2026", "HTR Documentation Changes", c, "28 November 2026");
