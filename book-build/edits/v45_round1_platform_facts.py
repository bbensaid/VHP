# v45 round 1 (2026-12-24): platform alignment + fact refresh on the v42 base.
# Every fact here was checked against a primary source or two independent ones:
#   premiums  - KFF "Average Marketplace Premiums by Metal Tier", Vermont row
#               (lowest-cost silver 2018 $474, 2019 $598, 2020 $645, 2024 $948;
#               $456 is the US 2018 value); consistent with GMCB/Oliver Wyman 169% 2018-2025
#   tools     - frontend/lib/taxonomy/tools.ts (45 tools)
#   courses   - Supabase courses/tracks (all published, titles verbatim)
#   HTI-5     - final rule Oct 2026 (Lexology, NatLawReview, Legal500 write-ups)
#   PA rule   - CMS-0057-F fact sheet: decision timeframes exclude FFE QHP issuers
#   1115 BN   - H.R. 1 sec. 71118; CMS SMD #26-003 (June 2026)
#   work req  - Governor's release Dec 2026; WPTZ Dec 3 2026 (coverage kept Jan 1-Jun 30 2027)
#   MD TCOC   - CMS fact sheet Mar 12 2025 (ended Dec 31 2025; Maryland moves to AHEAD)
#   MHI FTE   - Vermont Blueprint for Health 2025 Annual Report (36.2 CHW + 21.6 MH/SUD)
#   AHS rpts  - Act 68 Act Summary (monthly Aug 1 2025-Jan 1 2027; annual Feb 15 updates)
#   GB dates  - Act 68 / GMCB Feb 2026 update ("if resources are available")

def r(find, replace, count=1):
    return {"op": "replace_n", "find": find, "replace": replace, "count": count}

EDITS = [
    # --- Premium series ($456 was the US figure, not Vermont's) ---
    r("Premiums had risen 108% in six years;", "Premiums had doubled in six years;"),
    r("had risen from $456 per month in 2018 to $948 in 2024 — a 108% increase.",
      "had risen from $474 per month in 2018 to $948 in 2024 — it had doubled."),
    r("reached $948 in 2024 — a 108% price increase in six years.",
      "reached $948 in 2024 — double their 2018 level of $474."),
    r("from $456 in 2018 to $948 in 2024, a 108% increase in six years",
      "from $474 in 2018 to $948 in 2024, a 100% increase in six years"),
    r("$948 in 2024 — a 108% increase in 6 years", "$948 in 2024 — double its 2018 level in 6 years"),
    r("2018–2024: a 108% increase over six years;", "2018–2024: the premium doubled over six years;", 2),
    r("$2.4B 5-year deficit, 108% premium increase", "$2.4B 5-year deficit, premiums doubled"),
    r("rose from $456 (2018) to $948 (2024) — a 108% increase", "rose from $474 (2018) to $948 (2024) — it doubled"),
    r(">108%</w:t>", ">100%</w:t>"),
    r(">$474</w:t>", ">$598</w:t>"),
    r(">$456</w:t>", ">$474</w:t>"),
    r(">$468</w:t>", ">$645</w:t>"),

    # --- Research Lab size (45 tools) ---
    r("more than thirty interactive", "more than forty interactive", 4),

    # --- Act 68 global budgets: the statutory resource condition, as elsewhere in the book ---
    r("(Act 68: first hospitals by FY2028, all by FY2030), run through",
      "(Act 68: first hospitals by FY2028, all by FY2030, resources permitting), run through"),
    r("global budgets (first hospitals by FY2028, all by FY2030). All Vermont",
      "global budgets (first hospitals by FY2028, all by FY2030, resources permitting). All Vermont"),

    # --- AHS reporting under Act 68 ---
    r("AHS’s monthly transformation reports to the Vermont Legislature — required under Act 68 — document",
      "AHS’s monthly transformation reports to the Vermont Legislature — required under Act 68 through January 1, 2027, and followed by annual February 15 updates — document"),
    r("AHS’s monthly transformation reports (required by Act 68) are the primary vehicle",
      "AHS’s monthly transformation reports (required by Act 68 through January 1, 2027) and its annual February 15 updates after them are the primary vehicle"),

    # --- Ch3: Maryland TCOC ended early ---
    r("Maryland TCOC (built on Maryland’s existing HSCRC regulatory authority",
      "Maryland TCOC (built on Maryland’s existing HSCRC regulatory authority; CMS ended it at the close of 2025 and Maryland moved into AHEAD"),

    # --- Ch3: prior authorization rule scope ---
    r("requires Medicare Advantage, Medicaid, CHIP and federal-exchange plans, from 2026, to respond to expedited PA requests within 72 hours and standard PA requests within 7 days",
      "requires Medicare Advantage, Medicaid and CHIP plans, from 2026, to respond to expedited PA requests within 72 hours and standard PA requests within 7 days (federal-exchange plans must build the rule’s prior authorization interfaces but are exempt from these decision deadlines)"),

    # --- Ch3: work requirements, after the IFR and the hold-harmless choice ---
    r("As an expansion state, Vermont must apply them from that date; DVHA has begun notifying members.",
      "As an expansion state, Vermont must apply them from that date; DVHA has begun notifying members. CMS issued its interim final rule in June 2026, and in December 2026 Vermont joined CMS’s optional hold-harmless period: from January 1 through June 30, 2027, members who do not yet meet the requirement keep their coverage."),
    r("from January 1, 2027; DVHA has begun notifying members.",
      "from January 1, 2027; DVHA has begun notifying members, and under CMS’s hold-harmless period no one loses coverage for non-compliance before July 2027."),

    # --- Ch5 / Ch13: HTI-5 is final ---
    r("though ASTP/ONC’s December 2025 HTI-5 proposal would remove most of that requirement.",
      "though ASTP/ONC’s HTI-5 final rule (October 2026) removed the source-attribute requirements for predictive and evidence-based decision support."),
    r("HTI-5 Proposed Rule (2025)", "HTI-5 Final Rule (October 2026)"),
    r("while ASTP/ONC’s HTI-5 proposal would roll back HTI-1’s transparency",
      "while ASTP/ONC’s HTI-5 final rule (October 2026) rolled back HTI-1’s transparency"),

    # --- Ch8 / Ch9: what the 62.2 MHI FTE actually are ---
    r("every HSA had hired pilot-funded CHT staff (62.2 FTE).",
      "every HSA had hired pilot-funded CHT staff (62.2 FTE, including 36.2 FTE of community health workers and 21.6 FTE of mental health and substance use clinicians)."),
    r("— CHT staff are the natural BHCM pool; sustainability challenge when pilot funding ends",
      "— its 21.6 FTE of mental health and SUD clinicians are the natural BHCM pool (36.2 FTE are community health workers); sustainability challenge when pilot funding ends", 2),
    r("by November 2025 suggests that this workforce exists; it needs",
      "by November 2025 suggests that this workforce exists — though 36.2 of those FTE are community health workers and 21.6 are mental health and substance use clinicians; it needs"),
]

# --- New Academy courses (published 2026-11-23) named in their chapters ---
ACADEMY = [
    ("cover the federal programs those strategies run through.",
     " The CMMI Models and Waiver Strategy course (/academy/tracks/cmmi-models-waiver-strategy) takes the chapter further in five tracks, from the Innovation Center’s record through Section 1115 waivers and H.R. 1, and ends with a capstone policy brief on a federal change."),
    ("on a governance framework for responsible deployment.",
     " The FHIR, AI Governance and Clinical Decision Support in Practice course (/academy/tracks/fhir-ai-governance-cds-in-practice) works the whole chapter — FHIR, AI governance, decision support and rural cybersecurity — and ends with a go/no-go review of a clinical AI tool."),
    ("risk adjustment before your next contract cycle.",
     " The VBC Financial Modeling and APM Readiness course (/academy/tracks/vbc-financial-modeling-apm-readiness) builds the same models in five tracks, including hospital finance under global budgets and reference-based pricing, and ends with a capstone in which you build and defend a financial case."),
    ("CMS quality programs, and eCQMs in depth.",
     " The Clinical Transformation Toolkit course (/academy/tracks/clinical-transformation-toolkit) follows this chapter — primary care, behavioral health integration, quality mechanics, data and transitions — and ends with a practice transformation plan."),
    ("against the record of Vermont’s reform cascade.",
     " The Political Sustainability of Reform course (/academy/tracks/political-sustainability-of-reform) extends that analysis in five tracks, from Vermont’s record to early-warning indicators, and ends with a political-risk register you build yourself."),
]
for tail, add in ACADEMY:
    EDITS.append(r(tail, tail + add))
