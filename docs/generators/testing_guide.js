// Printable step-by-step test script for the author's own testing round.
//   node testing_guide.js ../HTR_Testing_Guide_2026-11-29.docx
// Every screen text quoted here was read from the code on 28 November 2026 (home page and sign-out steps: 29 November);
// every count was read from the live database the same day.
const { P, H1, H2, B, table, box, gap, titlePage, build, OK_FILL, WARN_FILL } = require("./docstyle");

const c = [];
const add = (...x) => c.push(...x.flat());
const T = "☐";
// A test table: [id, what to do, what you should see]
const steps = (rows) => table(["#", "Do this", "You should see", "OK"], rows.map((r) => [r[0], r[1], r[2], T]), [7, 41, 44, 8]);

add(
  titlePage("Testing Guide", null, [
    "Step by step, from the first screen to the admin pages. A printable script for testing the whole platform yourself, in order. Each line says what to do, what you should see, and has a box to tick. When a line fails, write what you saw in the margin and carry on with the next line unless the guide says to stop.",
  ], "29 November 2026"),
  box("What changed since your last attempt (27–29 November)", [
    "**Getting past the first screen:** fixed. Signing in, the account page, the profile and the admin role all work, and they are now tested signed in, on the live site, by an automated suite (40 checks), plus a crawl of 236 pages while signed in.",
    "**Emails:** signup confirmation and password reset emails are sent from contact@healthtransformationreview.org through Google (the settings you entered on 28 November). Tested live on 28 November: signup, confirm, sign in, forgot password, reset, and a reset link opened in the wrong browser.",
    "**Home page (29 November):** a calm “Start here” strip at the top, briefings that move only when you press Play, “Pick up where you left off” for returning visitors, and a first view that fits one screen. Steps 1.4–1.4b test it.",
    "**Sign out (29 November):** now in the header next to Account, on every page (step 3.1).",
    "**AI Analyst:** only for signed-in members. Every account type runs on Groq. Answers now take about 3–6 seconds (they took 30 seconds to over 3 minutes before).",
  ], OK_FILL),
  gap(),
  H2("How to use this guide"),
  B("Do the parts **in order**. Part 1 needs nothing; later parts use the accounts made earlier."),
  B("Tick **OK** when you see what the middle column says. If you see something else, write it down: the page address, what you clicked, what appeared."),
  B("**Reporting a failure to Claude:** give the test number (e.g. “3.4 failed”), the page address, and what you saw. A screenshot helps. That is all Claude needs."),
  B("Allow about **2 hours** for the whole guide. Parts 1–5 (about 45 minutes) cover what broke on your first attempt."),
  H2("What you need"),
  table(["Item", "Details"], [
    ["A computer with Chrome", "Your normal browser. Part 4 also needs a second browser or a private (incognito) window."],
    ["Your admin account", "bechir.bensaid@gmail.com, with its password"],
    ["A second email for a new account", "bechirbensaid@yahoo.com: you will create a brand-new account with it. Have its inbox open."],
    ["An access code that works on all four addresses", "Only 1 of the 12 active codes works on all four today; the other 11 work on healthtransformationreview.org only. Test 6.2 shows how to check and widen one. For Parts 1–5 any active code works, because they use healthtransformationreview.org."],
    ["Optional: a phone", "For Part 9"],
  ], [30, 70]),
  box("Before you start", [
    "If you tested before, your browser may still hold old sign-ins and a beta pass. Start Part 1 in a **private (incognito) window** so you see exactly what a new visitor sees.",
    "**First AI answer after a quiet period:** the AI server sleeps when nobody uses it. The first question can take up to about 20 seconds while it wakes. After that, answers take 3–6 seconds. A slow first answer is normal; a slow second answer is a failure.",
  ]),
);

// ───────────── 1
add(
  H1("Part 1. The first screen (beta gate)"),
  P("In a private window, at https://healthtransformationreview.org"),
  steps([
    ["1.1", "Open https://healthtransformationreview.org", "The beta access page, asking for an access code"],
    ["1.2", "Type a wrong code, e.g. NOPE_123, and press Enter Platform", "“Invalid access code. Please try again.” You stay on the page"],
    ["1.3", "Type a real active code and press Enter Platform", "You leave the beta page. The first time, a Welcome screen asks who you are"],
    ["1.4", "On Welcome, choose a role (e.g. Policy Analyst), or “Skip — Show Me Everything”", "The home page: the “Start here” strip (The five pillars of health transformation, in sequence; Read the book · Start learning · Explore the tools; a small Five-Pillar Map), then the 2026 pillar briefings, two quick-start cards and The Wire news. If you chose a role, the briefings open on that role's pillar (Policy Analyst → Policy) and the strip shows “For a <your role>: <tool> →”"],
    ["1.4a", "Look at the briefings without touching anything for 15 seconds", "They do not move by themselves. Press ▶ (Play) and they advance every 10 seconds; click a pillar on the small map and its briefing opens"],
    ["1.4b", "Open a book chapter (/read/…) or a Research Lab tool, then go back to the home page", "A dark bar at the top: “Pick up where you left off”, naming that chapter or tool; clicking it takes you back there"],
    ["1.5", "Reload the page", "You stay in (no code asked again). The pass lasts 7 days on this browser"],
    ["1.6", "Look at the top right of the header", "Login (you are not signed in yet)"],
  ]),
);

// ───────────── 2
add(
  H1("Part 2. A brand-new account (the Yahoo address)"),
  P("Same private window. This is the exact path a new member takes."),
  steps([
    ["2.1", "Go to /signup (or the header's Login, then Create account)", "A form with name, email and password"],
    ["2.2", "Enter a name, bechirbensaid@yahoo.com and a password of 8+ characters; submit", "“Check your email”. No error, no “rate limit”, no “couldn't send”"],
    ["2.3", "Open the Yahoo inbox (look in Spam too). Wait up to 2 minutes", "An email from contact@healthtransformationreview.org asking you to confirm your signup"],
    ["2.4", "Click the link in the email, **in the same browser window you signed up in**. Copy the link into that window if Yahoo opens a different one", "You arrive on the site signed in, on “Welcome! Tell us about yourself.”, not on the beta page and not on a localhost address"],
    ["2.5", "Pick a role (e.g. Policy Professional), optionally fill “Organization name”, press Continue →", "You move on into the platform (no error)"],
    ["2.6", "Go to /account", "“My Account” with your name and the Yahoo email. The plan badge says FREE"],
    ["2.7", "Click Edit Profile, change the name or organization, save; go back to /account", "The change is saved and shown"],
  ]),
  box("If 2.3 never arrives", ["Check Spam first. If it is not there after 5 minutes, stop Part 2 and tell Claude “2.3 failed”. Claude can read Supabase's send log."], WARN_FILL),
  box("If 2.4 lands on the sign-in page with a message", ["The page says the link could not sign you in, but your address is confirmed. This happens when the link is opened in a different browser from the one you signed up in. Sign in with the password (Part 3). It is a pass for 2.4 only if you knowingly used another browser."]),
);

// ───────────── 3
add(
  H1("Part 3. Signing out and signing in"),
  steps([
    ["3.1", "Press Sign out in the header, next to Account (on a phone: open the menu ☰ first). /account has a Sign out button too", "You are signed out; the header shows Login again"],
    ["3.2", "Go to /login; enter the Yahoo email and a WRONG password", "An error message; you stay on /login"],
    ["3.3", "Enter the right password", "You are signed in; the header shows Account instead of Login"],
    ["3.4", "Close the private window, open a new one, enter the code, go to /login, sign in again", "Works the same way (a fresh browser)"],
  ]),
);

// ───────────── 4
add(
  H1("Part 4. Forgotten password"),
  P("Sign out first (/account → Sign out)."),
  steps([
    ["4.1", "Go to /forgot-password; enter the Yahoo email; submit", "A confirmation that the email was sent. No error, no “couldn't send”"],
    ["4.2", "Open the reset email in Yahoo (check Spam); click its link **in the same browser window**", "A page to choose a new password (/reset-password)"],
    ["4.3", "Enter a new password twice; save", "You land on /account (the address ends in reset=success)"],
    ["4.4", "Sign out; sign in with the OLD password", "Refused"],
    ["4.5", "Sign in with the NEW password", "Signed in"],
    ["4.6", "Sign out. Request another reset (4.1). This time open the email's link in a **different browser** (or a second private window)", "The sign-in page with the message “That password-reset link could not be used…”, explaining it was opened in a different browser. Not the beta access page"],
  ]),
);

// ───────────── 5
add(
  H1("Part 5. The AI Analyst"),
  H2("5A. Not signed in"),
  steps([
    ["5.1", "Signed out, open the AI side panel on any page", "“Sign in to use the AI Analyst” with Sign in and Create account buttons. No box to type in"],
    ["5.2", "Go to /chat", "The same sign-in message, full page"],
    ["5.3", "Press Sign in on that message", "/login, and after signing in you come back to /chat"],
  ]),
  H2("5B. Signed in with the new free account (Yahoo)"),
  steps([
    ["5.4", "On /chat ask: What is global budgeting and why does it matter for rural hospitals?", "An answer starts within about 5 seconds (20 if the server was asleep). A Sources list under it, and a “Try it in the HTR Lab” section with tool links"],
    ["5.5", "Follow up: And how does Vermont's approach differ?", "An answer that understands “Vermont's approach” refers to the previous question"],
    ["5.6", "Click one of the cited sources and one of the tool links", "Each opens a real page (no “not found”)"],
    ["5.7", "Open the side panel on another page and ask a short question", "It answers there too"],
  ]),
  H2("5C. Signed in as admin (Gmail): the data tools"),
  P("Admin, professional and advisory accounts also get live data tools. Sign out and sign in as bechir.bensaid@gmail.com."),
  steps([
    ["5.8", "Ask: What is Wyoming's uninsured rate?", "A specific figure for Wyoming with its source and year, within about 6 seconds"],
    ["5.9", "Ask: Which Vermont hospitals are in the weakest financial position?", "Named Vermont hospitals with their operating margins (North Country, Grace Cottage and Gifford are the weakest in the Act 167 data), within about 6 seconds"],
    ["5.10", "Ask: How many staffed beds does Vermont have, by hospital?", "Vermont bed figures by hospital"],
  ]),
  box("About the AI's model (your decision pending)", [
    "Your Groq account is on the free plan: 8,000 tokens per minute for the whole site. One answer uses 3,000–7,000. When the limit is hit, the answer now comes straight from the backup model (OpenAI gpt-4o-mini) instead of making you wait. You will not see the difference on screen, but during your testing many answers will come from the backup.",
    "To keep every answer on Groq: console.groq.com → Settings → Billing → upgrade to the Developer plan (pay per use, about 250,000 tokens per minute; gpt-oss-120b costs about $0.15 per million tokens read and $0.60 per million written, roughly a tenth of a cent per answer).",
  ], WARN_FILL),
);

// ───────────── 6
add(
  H1("Part 6. Admin pages"),
  P("Signed in as bechir.bensaid@gmail.com."),
  steps([
    ["6.1", "Go to /account", "The plan badge says ADMIN (if it says FREE, stop and tell Claude)"],
    ["6.2", "Go to /admin → Access Codes", "The list of codes with the domains each works on. Find a code with all four domains ticked, or tick all four on one and save"],
    ["6.3", "Create a new code, e.g. Test_Nov_2026, all four domains ticked; save", "It appears in the list as active"],
    ["6.4", "In a private window, enter Test_Nov_2026 on the beta page", "Accepted"],
    ["6.5", "Back on Access Codes, switch Test_Nov_2026 inactive; in a NEW private window, try it again", "Refused (“Invalid access code”). Then delete the test code"],
    ["6.6", "Go to /admin/users; find the Yahoo account; change its role to subscriber", "The change is saved; /admin/role-changes lists it"],
    ["6.7", "In the browser signed in as Yahoo, reload /account", "The badge shows SUBSCRIBER"],
    ["6.8", "Open each: /admin, /admin/analytics, /admin/ingest, /admin/tester-feedback, /admin/revenue", "Each loads with no error text. Revenue is empty (payments are off); that is expected"],
    ["6.9", "Sign in as Yahoo and open /admin", "Refused: a non-admin cannot see admin pages"],
    ["6.10", "Open /studio", "The Sanity editing screen (sign in to Sanity if asked)"],
  ]),
);

// ───────────── 7
add(
  H1("Part 7. Using the platform as a reader"),
  P("Any account, or none (except where it says signed in)."),
  H2("7A. Finding your way"),
  steps([
    ["7.1", "Press ⌘K; type “global budget”", "A search box listing matching pages; Enter opens one"],
    ["7.2", "Open each pillar from the top menu: Policy, Technology, Economics, Clinical, Operations", "Five pillar pages, each with its own briefs and tools"],
    ["7.3", "Open /the-wire", "News headlines from today or yesterday"],
    ["7.4", "Open /search and search “Medicaid”", "Results from briefs, lessons, case studies and the glossary"],
  ]),
  H2("7B. The book"),
  steps([
    ["7.5", "Open /book; press Download PDF", "The PDF downloads and opens"],
    ["7.6", "Open /read/chapter-01, then use the reader's chapter navigation to reach another chapter", "The chapter text, readable, with links to the platform tools it names"],
    ["7.7", "Play the audio for one chapter", "The narration plays"],
  ]),
  H2("7C. The Academy (25 courses, 145 tracks, 417 lessons live today)"),
  steps([
    ["7.8", "Open /academy", "The course catalogue"],
    ["7.9", "Open the course “Five Pillars, One Imperative”; open its first track and first lesson", "A full lesson: objectives, text, key takeaways, a knowledge check, sources. Not a few lines only"],
    ["7.10", "Answer the knowledge check", "Your answer is marked right or wrong"],
    ["7.11", "Signed in: finish the lesson, then open /account → My Courses", "The course shows as started, with progress"],
    ["7.12", "Open /academy/glossary and /academy/case-studies", "Both list entries; open one of each"],
    ["7.13", "Signed in: open /academy/personalized-learning; fill it in and generate", "A week-by-week learning path (it uses the AI, so it needs an account, like the AI Analyst)"],
  ]),
  H2("7D. Tools, dashboards, states"),
  steps([
    ["7.14", "Open /research-lab", "The tools, grouped by pillar"],
    ["7.15", "Open any three tools; change an input in each", "The results change with the input; no error"],
    ["7.16", "Open /htr-simulator; run it", "A score across the five pillars"],
    ["7.17", "Open /dashboard; pick a state", "The state's profile with figures"],
    ["7.18", "Open /bed-capacity", "Vermont hospital bed and transfer data"],
    ["7.19", "Open /vermont-act-167, /vermont-medicaid, /vermont-rht-program, /california-calaim", "Each loads with real content"],
  ]),
  H2("7E. Personal features (signed in)"),
  steps([
    ["7.20", "Save a brief or chapter (bookmark icon); open /library", "The saved item is listed"],
    ["7.21", "Press the Tester Hub button (bottom right); rate one area, comment, “Submit feedback report”", "Confirmation. Then as admin, /admin/tester-feedback lists your report"],
  ]),
);

// ───────────── 8
add(
  H1("Part 8. The other three addresses"),
  P("Use the code that works on all four domains (6.2). Each address needs its own code entry the first time."),
  steps([
    ["8.1", "https://healthtransformationreview.com", "Same site as .org (Review brand). No Advisory Services in the menu"],
    ["8.2", "https://www.healthtransformationsolutions.org", "Solutions brand: Advisory Services appears in the top menu"],
    ["8.3", "On Solutions, open Advisory Services and two of its pages", "The service pages load"],
    ["8.4", "https://www.healthtransformationsolutions.com", "Same as 8.2"],
    ["8.5", "On a Solutions address, sign in and ask the AI Analyst a question", "Answer as in Part 5; its links point to the Solutions address you are on"],
    ["8.6", "On healthtransformationreview.org, open /advisory", "Not found (Advisory exists only on Solutions). Expected"],
  ]),
);

// ───────────── 9
add(
  H1("Part 9. Phone (optional)"),
  steps([
    ["9.1", "On a phone, open healthtransformationreview.org and enter the code", "The page fits the screen; no sideways scrolling"],
    ["9.2", "Open the menu; open a pillar page and a lesson", "Readable, menu works"],
    ["9.3", "Sign in; ask the AI Analyst a question", "It answers"],
  ]),
);

// ───────────── 10
add(
  H1("Part 10. Known gaps: do not report these"),
  P("These are known and not yet built. Seeing them is expected:"),
  table(["What you will see", "Why"], [
    ["“Start an Engagement” form on /advisory/contact sends nothing", "Not connected yet; Contact Us (email) works"],
    ["Webinars and Faculty pages are empty", "No content yet"],
    ["Subscription, billing, upgrade pages cannot take a payment", "Payments (Stripe) are not switched on"],
    ["No weekly digest or course-completion emails", "Only sign-in emails (signup and reset) are connected; newsletter email is not"],
    ["Paid pages (dashboards, /chat) open for a free account", "Beta setting: everything is open to testers except the AI Analyst, which needs any account"],
  ], [50, 50]),
);

// ───────────── 11
add(
  H1("Part 11. When you are done"),
  B("Tell Claude which tests failed (numbers plus what you saw). Claude fixes them and tells you which numbers to test again."),
  B("To remove the Yahoo test account afterwards, ask Claude (“delete the bechirbensaid@yahoo.com account”). There is no delete button on the admin pages."),
  H2("Result sheet"),
  table(["Part", "Tests", "Failed (numbers)", "Notes"], [
    ["1 First screen", "1.1–1.6", "", ""],
    ["2 New account", "2.1–2.7", "", ""],
    ["3 Sign out / in", "3.1–3.4", "", ""],
    ["4 Forgotten password", "4.1–4.6", "", ""],
    ["5 AI Analyst", "5.1–5.10", "", ""],
    ["6 Admin", "6.1–6.10", "", ""],
    ["7 Reader", "7.1–7.21", "", ""],
    ["8 Other addresses", "8.1–8.6", "", ""],
    ["9 Phone", "9.1–9.3", "", ""],
  ], [24, 16, 30, 30]),
);

build(process.argv[2], "HTR Testing Guide", "HTR Testing Guide", c, "29 November 2026");
