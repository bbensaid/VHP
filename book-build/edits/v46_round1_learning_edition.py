# v46 round 1 (2026-12-28): the book follows the .org learning edition.
#   - paid advisory language becomes competency domains + train/hire/partner
#   - free pro bono help for public agencies and nonprofits (Preface, Ch12, App F)
#   - teaching materials, About the Author, a California reading of Ch6
# California facts: HCAI/OHCA spending-target page (3.5% 2025-26, 3.2% 2027-28, 3.0% 2029;
#   seven high-cost hospitals from 1.8% in 2026; enforcement can begin with 2026);
#   DxF FAQ (Jan 31 2024 / Jan 31 2026); Covered California 2027 rates (9.9%, preliminary).
# Author facts: stated by the author 2026-12-28; add nothing to them.
import re, sys, zipfile
sys.path.insert(0, 'book-build')
import book_file
from docx_build import TEAL, TEAL_INK, run, para, cell, row, table

assert book_file.STEM == 'HTR_Book_v46', book_file.STEM
X = zipfile.ZipFile(book_file.DOCX).read('word/document.xml').decode('utf8')
P = re.compile(r'<w:p[ >](?:(?!</w:p>).)*</w:p>', re.S)
T = re.compile(r'(<w:t(?:\s[^>]*)?>)(.*?)(</w:t>)', re.S)


def r(find, replace, count=1):
    return {"op": "replace_n", "find": find, "replace": replace, "count": count}


def s(find, text):
    return {"op": "set_para", "find": find, "text": text}


def clone(marker, text):
    """The paragraph holding `marker`, same formatting, new text, no ids or bookmarks."""
    hits = [m.group(0) for m in P.finditer(X) if marker in m.group(0)]
    assert len(hits) == 1, (marker, len(hits))
    p, first = hits[0], [True]
    def sub(m):
        out = m.group(1) + (text if first[0] else '') + m.group(3)
        first[0] = False
        return out
    p = T.sub(sub, p)
    return re.sub(r' w14:paraId="[^"]*"', '', p)


PLAIN = "Not every organization needs external advisory support"

toc_index = [m.group(0) for m in P.finditer(X) if '>Index (Selected)<' in m.group(0) and 'w:hyperlink' in m.group(0)]
assert len(toc_index) == 1
toc_about = re.sub(r'w:anchor="[^"]*"', 'w:anchor="_aboutauthor46"', toc_index[0])
toc_about = re.sub(r' w14:paraId="[^"]*"', '', toc_about).replace('Index (Selected)', 'About the Author')
h1 = [m.group(0) for m in P.finditer(X) if '>Index (Selected)<' in m.group(0) and 'Heading1' in m.group(0)]
assert len(h1) == 1
h1_about = re.sub(r'<w:bookmarkStart[^>]*/>', '<w:bookmarkStart w:colFirst="0" w:colLast="0" w:name="_aboutauthor46" w:id="9046"/>', h1[0])
h1_about = re.sub(r'<w:bookmarkEnd[^>]*/>', '<w:bookmarkEnd w:id="9046"/>', h1_about)
h1_about = re.sub(r' w14:paraId="[^"]*"', '', h1_about).replace('Index (Selected)', 'About the Author')
assert 'w:id="9046"' in h1_about and 'w:id="9046"' not in X

SPACER = para(run('', color=None, sz=21), sz=21, after=60)
CALIFORNIA = table([9075], [row([cell(
    para(run('BEYOND VERMONT', bold=True, color=TEAL_INK, sz=21), after=60)
    + para(run('California is trying to slow the same growth without setting hospital budgets. Its Office of Health Care Affordability sets a target for how fast health spending per person may grow: 3.5% in 2025 and 2026, 3.2% in 2027 and 2028, and 3.0% in 2029. Seven hospitals the state identified as high-cost have lower targets, starting at 1.8% in 2026. Enforcement comes in steps and can begin with the 2026 target year.', sz=20), sz=20, after=60)
    + para(run('Read against the five pillars, the design depends on work outside the Economics pillar. The state needs data good enough to show who exceeded the target. Its Data Exchange Framework, under which most large hospitals had to begin sharing records by January 31, 2024 and many small and rural providers by January 31, 2026, serves care rather than spending measurement, so the two efforts still have to be joined. Coverage is moving the other way: with enhanced federal tax credits gone, Covered California’s preliminary 2027 rates rose 9.9% on average. A target limits growth. It does not by itself tell a hospital how to live within it, which is the question a global budget forces.', sz=20), sz=20, after=60),
    fill=TEAL)])], border='e7f4f2')

EDITS = [
    # ── Contents ──
    r('12.3  The Transformation Advisory Domains — Structured for the Five Pillars', '12.3  Five Competency Domains for Transformation Work'),
    r('12.6  A Framework for Selecting Advisory Support', '12.6  Building Capacity — Train, Hire, or Partner'),
    r('F.7  Advisory &amp; Services and the AI Analyst', 'F.7  Free Pro Bono Help and the AI Analyst'),
    {"op": "raw", "find": toc_index[0], "replace": toc_index[0] + toc_about},

    # ── Preface: the free side of the ecosystem ──
    {"op": "ins_after", "find": 'The three are deliberately cross-linked. Each chapter ends with a',
     "xml": clone('This book is also not a prediction.', 'All of it is free to use. Teachers will find course outlines, discussion questions, and an instructor’s guide at healthtransformationreview.org/teach. Public agencies and nonprofit organizations can ask for more: free pro bono help with a specific problem, at healthtransformationreview.org/pro-bono. There is no fee and nothing to buy. The organizations that most need this work are often the ones least able to pay for it.')},

    # ── Chapter 3 ──
    r('>HTR Advisory service<', '>Where to learn it<'),
    r('Policy Strategy service line: Phase 1 Landscape and Exposure Assessment', 'Section 12.3.1, Phase 1: Landscape and Exposure Assessment'),
    r('Policy Strategy service line: federal program opportunity assessment', 'Section 12.3.1, Phase 1: opportunities in federal models, waivers, and grants'),
    r('Policy Strategy service line: Phase 3 Implementation Support — legislative testimony and comment letter drafting', 'Section 12.3.1, Phase 3: legislative testimony and comment letters'),
    r('The Policy Strategy service line applies it within a three-phase engagement (Chapter 12), but its four steps can be applied internally — and are built into', 'Chapter 12 places it within a three-phase policy strategy process. Its four steps can be carried out by your own staff, and are built into'),

    # ── Source credits (figure captions repeat in the Figure Index) ──
    r('Source: HTR Advisory framework.', 'Source: HTR framework.', 4),
    r('Sources: HTR Advisory; Vermont RHT Program (2025)', 'Sources: HTR analysis; Vermont RHT Program (2025)', 2),
    r('Sources: HTR Advisory methodology;', 'Sources: HTR analysis;', 4),
    r('Sources: HTR Advisory risk-monitoring framework;', 'Sources: HTR risk-monitoring framework;', 2),
    r('Sources: HTR Advisory risk assessment;', 'Sources: HTR risk assessment;', 2),
    r('HTR Advisory political-risk monitoring framework', 'HTR political-risk monitoring framework'),

    # ── Chapters 6, 7, 10 ──
    {"op": "ins_after", "find": 'Vermont has heard this lesson clearly. The AHEAD State Agreement explicitly linked', "xml": CALIFORNIA + SPACER},
    r('It is the analytical backbone of HTR Advisory engagements that involve transformation investment decisions.', 'Work through it before any decision to invest in transformation.'),
    r('five-step disparity closure process for client organizations:', 'five-step disparity closure process:'),

    # ── Chapter 12 ──
    r('a program management function, structured advisory support, shared analytical tools,', 'a program management function, access to expert help, shared analytical tools,'),
    s('The advisory practice described in this chapter is grounded', 'Three things have to come together for that translation to happen. Analysis that ends in a report, with no one to carry it out, changes little. Tools given to people who were never shown how to use them go unused. Training that reaches individuals but not their organizations produces people who understand the problem and cannot act on it. An organization needs all three — analysis, tools, and people who can manage change — and it needs to own them. The test of any outside help is whether the organization can do the work alone once the help is gone.'),
    s('ADVISORY SERVICES — Strategic consulting', 'FREE PRO BONO HELP — Advice and working sessions, at no charge, for public agencies and nonprofit organizations in any state. Requests: healthtransformationreview.org/pro-bono'),
    s('>Transformation Advisory Services<', 'Free Pro Bono Help'),
    s('Direct advisory engagements for organizations navigating', 'Help at no charge for public agencies and nonprofit organizations with a specific problem: health IT and data exchange, program management, policy analysis, payment reform readiness, privacy and security planning, AI governance, a second reading of a grant or RFP, or staff training. It does not include legal, actuarial, audit, tax, or clinical advice, or lobbying.'),
    r('>The Transformation Advisory Domains — Structured for the Five Pillars<', '>Five Competency Domains for Transformation Work<'),
    s('HTR Advisory engagements are organized around the five-pillar', 'Transformation asks an organization to be good at several kinds of work at once. This section describes five of them. Three belong to a single pillar: Policy, Economics, and Technology. Health equity cuts across all five pillars. Transformation management holds the rest together. (The Clinical and Operations pillars have their own playbooks in Chapters 8, 9, and 11.) Ask the same question of each domain: who in our organization can do this today?'),
    s('The Policy Strategy service line addresses', 'Policy strategy is the ability to see a federal or state change coming and decide what to do about it. The work has three phases:'),
    r('Phase 3 — Implementation Support: For policy responses that require organizational action, HTR provides implementation support:', 'Phase 3 — Implementation: For policy responses that require organizational action, do the work or find someone who can:'),
    s('The VBC Economics service line addresses', 'VBC economics covers the financial mechanics of value-based care: contract evaluation, financial modeling, risk stratification economics, and the ROI analysis for transformation investments. The core tools — APM Shared Savings Calculator, Hospital Financial Stress Test, VBC Contract Review Checklist — are free to use in the Research Lab. A finance team should be able to run all three with its own numbers and explain the results to its board.'),
    r('The most common VBC Economics engagement is an APM Contract Analysis:', 'The first exercise to master is an APM contract analysis:'),
    r('represent the current highest-priority client segment for this engagement.', 'have the most immediate need for it.'),
    r('>Health Equity Practice<', '>Health Equity Analysis<'),
    r('The Health Equity Practice service line is organized around the HEROI framework:', 'Health equity analysis is organized around the HEROI framework:'),
    r('Vermont-specific work in this service line focuses on geographic equity analytics', 'In Vermont, that means geographic equity analytics'),
    r('The Technology Strategy service line addresses the healthcare IT decisions', 'Technology strategy covers the healthcare IT decisions'),
    r('the highest-priority Technology Strategy engagement is the data architecture design', 'the first task is the data architecture design'),
    s('The Transformation Management service line is for organizations', 'Transformation management is the ability to run comprehensive transformation — not a single pillar decision but the full five-pillar change management challenge. It is the most demanding of the five domains, because it calls for project management infrastructure, cross-pillar coordination, stakeholder communication, and accountability reporting all at once. Vermont’s AHS — managing simultaneous hospital transformation planning, RHT Program administration, and Statewide Strategic Plan development — is the archetype of an organization that needs it. Outside help can be useful at the start, but the skill has to live inside the organization.'),
    r('One of the most consequential advisory questions in healthcare transformation is pace:', 'One of the most consequential questions in healthcare transformation is pace:'),
    r('>A Framework for Selecting Advisory Support<', '>Building Capacity — Train, Hire, or Partner<'),
    s(PLAIN, 'Many of the frameworks in this book can be put to work by capable internal teams with the Research Lab tools. What those teams usually lack is time, data, or one particular skill. There are three ways to fill the gap: train the staff already in place, hire someone who has the skill, or work with a partner for a limited time. Four questions help an organization choose:'),
    s('The decision involves significant financial or political risk', 'How long will the skill be needed? A skill the organization will use every month, such as reading quality data or managing a portfolio, belongs with its own staff: train or hire. A skill needed once, such as negotiating a Section 1115 waiver, is a reason to partner.'),
    s('The organization lacks the specific technical expertise required', 'How soon is it needed? Training takes time, and hiring can take longer. When a statutory deadline comes first, a partner can cover the gap, as long as a named employee works alongside and then takes over. FHIR implementation, HCC coding analysis, and global budget modeling are common examples.'),
    s('The change management challenge involves multi-stakeholder dynamics', 'Does the decision need an independent view? A hospital considering full-risk VBC for the first time should have someone outside the organization test its financial model, because internal analysis is subject to confirmation bias.'),
    s('The regulatory environment is moving faster than internal policy monitoring', 'Does the work need a neutral party? Hospitals agreeing on shared COE designations, or a community bringing several organizations into one regional plan, may need a facilitator who belongs to none of them.'),
    s('The most common advisory failure in healthcare transformation', 'The most common failure with outside help is to pay for analysis and stop before implementation. A report whose recommendations no one is able to carry out gets a brief period of executive attention and is then quietly shelved. Before any outside engagement begins, write down who inside the organization will own the work when it ends. If no one can be named, train or hire first.'),
    {"op": "ins_after", "find": 'The most common failure with outside help is to pay for analysis',
     "xml": clone('The most common advisory failure in healthcare transformation', 'Public agencies and nonprofit organizations have one more option. HTR gives them free pro bono help, within the limits of its time: a careful reading of a contract or plan, a working session on a readiness assessment, or training for a team or board. The request form at healthtransformationreview.org/pro-bono asks for the question, the decision it feeds, and the date.')},
    r('HTR Advisory engagements are explicitly designed to build client capability and reduce dependence over time.', 'The safeguard is to name, before the help begins, the employee who will own the work when it ends.'),

    # ── Appendix F ──
    r('Quick Start cards (four intent-based entry points: Explore Intelligence, Start Learning, Analyze Data, Talk to an Advisor)', 'Quick Start cards (Explore Intelligence, and Get Free Pro Bono Help for public agencies and nonprofit organizations)'),
    r('one-tap access to Home, Academy, Tools, and Advisory,', 'one-tap access to Home, Academy, Tools, and Free Help,'),
    {"op": "ins_after", "find": 'Reference materials include the Glossary (the source of each chapter’s Key Concepts)',
     "xml": clone('The Academy is the structured learning center, organized around', 'Anyone may teach from this book. The Teach section (healthtransformationreview.org/teach) has complete outlines for three short courses — on AI in health care, on why health care is hard to fix, and on health care cybersecurity — along with discussion questions for every chapter and an instructor’s guide to download.')},
    r('>Advisory &amp; Services and the AI Analyst<', '>Free Pro Bono Help and the AI Analyst<'),
    s('For readers whose work moves from analysis into implementation', 'HTR gives free pro bono help to public agencies and nonprofit organizations in any state: government at every level, community health centers and free clinics, nonprofit and public hospitals, community and patient organizations, and public schools and colleges. It covers health IT and data exchange, program and portfolio management, policy analysis, payment reform readiness, privacy and security planning, AI governance, grant and RFP review, and staff training. There is no fee and nothing to buy. HTR is a small effort, so time is limited; a clear question and a date make a request easier to answer. Requests go through healthtransformationreview.org/pro-bono.'),
    {"op": "ins_after", "find": 'There is no fee and nothing to buy. HTR is a small effort, so time is limited;',
     "xml": clone('For readers whose work moves from analysis into implementation', 'The AI Analyst is a research assistant embedded throughout the platform with full knowledge of the five-pillar framework and the Vermont case study; it reasons and synthesizes (for finding specific content, use search; for analytical dialogue, use the Analyst).')},
    {"op": "ins_after", "find": 'Student/Researcher: the Academy (starting with Personalized Learning)',
     "xml": clone('Student/Researcher: the Academy (starting with Personalized Learning)', 'Instructor: the Teach section for course outlines and discussion questions; Appendix H for a hands-on practicum; the Academy lessons as assigned reading.')
          + clone('Student/Researcher: the Academy (starting with Personalized Learning)', 'Public agency or nonprofit organization: the VBC Readiness Assessment and the Policy Impact Assessment Framework to define the problem, then a request for free pro bono help.')},

    # ── End matter ──
    {"op": "ins_after", "find": 'The Health Transformation Review platform is a subscription service.',
     "xml": h1_about
        + clone('This book is also not a prediction.', 'Bechir BenSaid has spent about ten years in health information technology for the State of Vermont, first as Health Information Exchange Program Manager and then as Portfolio Manager for health reform IT projects. An earlier career in companies from startups to large firms began in programming and led through project and program management to the positions of Director of Supply Chain and Vice President of Operations.')
        + clone('This book is also not a prediction.', 'Bechir taught Financial Accounting at Daniel Webster College in New Hampshire, assisted with and taught International Economics as a teaching assistant in the MBA program at Thunderbird, and spent a year teaching mathematics, accounting, and computer programming in middle and high school.')
        + clone('This book is also not a prediction.', 'Bechir holds an MS in Computer Science from the University of Vermont, an MBA in Finance from Thunderbird, and a BS in Computer Engineering from Tsinghua University in Beijing, where the courses were taught in Mandarin. Professional certifications are PMP, PMI-ACP, CISSP, and HCISPP. Executive education certificates in health care economics, policy, operations, and AI come from Harvard, MIT, Dartmouth, Columbia, and Yale.')
        + clone('This book is also not a prediction.', 'A native of Tunisia, Bechir speaks Arabic, French, and English, and lives in San Francisco. The views in this book are the author’s own. They are not those of the State of Vermont or any other employer.')},
    s('The Health Transformation Review platform is a subscription service.', 'The Health Transformation Review platform is free to use at healthtransformationreview.org. Public agencies and nonprofit organizations can ask for free pro bono help at healthtransformationreview.org/pro-bono. Course materials for instructors are at healthtransformationreview.org/teach.'),
]
