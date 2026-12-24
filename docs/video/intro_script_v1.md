# HTR intro video: script v1 (draft for author approval)

Audience: first-time visitors. Standalone MP4, 16:9, 1920x1080, about 2.5 minutes.
Voice: Piper (local). Captions burned in. No music unless the author supplies a track.

Facts verified 2026-12-24:
- Tools: 45 entries in frontend/lib/taxonomy/tools.ts. Narration says "more than forty".
- Academy: 25 live courses with 417 published lessons (course, track and lesson all
  is_published), from frontend/scripts/_video_list_courses.mjs. Narration says
  "twenty-five courses" and "more than four hundred lessons".
- Book: 16 numbered chapters (frontend/lib/taxonomy/chapters.ts), about 300 pages (/book page).
- Pillar order Policy → Technology → Economics → Clinical → Operations (lib/taxonomy/pillars.ts).
- Not shown because they need a subscription (proxy.ts): /chat (AI Analyst full chat),
  /hti-dashboard, /dashboard, /advisory-hub.
- Domain on the end card: healthtransformationreview.org. Not the .com, which expires 2026-12-29.

| # | Time | On screen (real site footage unless marked) | Narration |
|---|------|---------------------------------------------|-----------|
| 1 | 0:00–0:08 | TITLE CARD (Remotion): "Health Transformation Review", subtitle "A guided first look" | Welcome to Health Transformation Review: a free place to understand how a health system actually changes, and why most attempts don't. |
| 2 | 0:08–0:25 | Homepage, slow scroll from hero through the orientation strip | Health reform usually fails for the same reason: the right ideas are done in the wrong order. HTR is built around one question. What has to be true before the next step can work? |
| 3 | 0:25–0:50 | /about/framework (Five-Pillar Map), each pillar lighting up in sequence | The answer is five pillars, taken in order. Policy sets the rules. Technology makes the data flow. Economics changes how care is paid for. Clinical redesigns the care itself. And Operations makes it run, day after day. When a pillar is missing, everything downstream stalls. |
| 4 | 0:50–1:00 | SECTION CARD: "The Research Lab" | Everything on the platform is organised around that sequence, starting with the Research Lab. |
| 5 | 1:00–1:35 | /research-lab overview → /htr-simulator (change an input, result updates) → /medicaid-eligibility-simulator → /investment-tracker → /the-wire | The Lab holds more than forty working tools. The HTR Simulator shows where a state is ready to move, and where it is still blocked. The Medicaid Eligibility Simulator shows who gains or loses coverage when the rules change. The Investment Tracker follows real money going into health innovation, and The Wire brings in the day's health-policy news. Vermont is the main teaching case throughout, with California alongside it. |
| 6 | 1:35–1:45 | SECTION CARD: "The Academy" | When you want to go deeper, there's the Academy. |
| 7 | 1:45–2:10 | /academy → /academy/tracks/welcome-htr-framework → open one lesson, scroll | Twenty-five courses and more than four hundred lessons, from Medicaid and Medicare basics to value-based care, interoperability and hospital finance. Every course ties back to the five pillars and points you to the tools that put it into practice. |
| 8 | 2:10–2:15 | SECTION CARD: "The Book" | And underneath it all is the book. |
| 9 | 2:15–2:35 | /book hero → /read/<chapter 3 slug>, scroll a page | Transforming Healthcare sets out the full framework in sixteen chapters, with Vermont as the proving ground. You can read it right here, chapter by chapter, and every chapter links back to the courses and tools that go with it. |
| 10 | 2:35–2:50 | END CARD (Remotion): "Start Here" course title + healthtransformationreview.org | New here? Start with the short Start Here course in the Academy. It takes you through the framework in five lessons. Welcome to HTR. |

About 390 words, roughly 2 min 40 s at Piper's normal pace.

## To check while recording (not facts in the script yet)
- That the beta gate lets the recorder through, and that /research-lab, /htr-simulator,
  /academy/tracks/*, /book and /read/* all show full content when signed out.
- The claim in row 9 that "every chapter links back to the courses and tools". The
  FromTheBook/chapter wiring is meant to do this; confirm it on the chapter being filmed,
  or soften the line.
- The claim in row 7 that "every course ties back to the five pillars and points you to the
  tools". Confirm on the Start Here course page, or soften the line.
