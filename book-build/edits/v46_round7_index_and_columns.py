# v46 round 7: three Figure Index entries matched to their captions; two columns widened a little more.
def g(*w): return ''.join(f'<w:gridCol w:w="{a}"/>' for a in w)
def t(m, old, new):
    return {"op": "tbl_regex", "find": m, "pattern": r'<w:tblGrid>' + g(*old) + r'(?!</w:tblGrid></w:tblGridChange>)', "replace": '<w:tblGrid>' + g(*new)}
EDITS = [
    t('>Payment environment<', (1222, 930, 2307, 4631), (1222, 1180, 2257, 4431)),
    t('>Strategic Plan delivery<', (3610, 766, 4695), (3560, 936, 4575)),
    {"op": "para_regex", "find": "technical infrastructure framework components and intended users", "pattern": r"technical infrastructure framework components and intended users\. Source: technical infrastructure framework documentation\.", "replace": "The four components of the HTR platform. Source: HTR platform, healthtransformationreview.org."},
    {"op": "para_regex", "find": "Figures 15.3 and 15.6; Act 68 of 2025", "pattern": r"Figures 15\.3 and 15\.6; Act 68 of 2025", "replace": "Figures 15.3 and 15.8; Act 68 of 2025"},
    {"op": "para_regex", "find": "AHS November 2025 Transformation Report, and OneCare Vermont public filings.", "pattern": r"AHS November 2025 Transformation Report, and OneCare Vermont public filings\.", "replace": "AHS November 2025 Transformation Report, OneCare Vermont public filings, Gobeille v. Liberty Mutual Ins. Co., 577 U.S. 312 (2016), and VTDigger reporting (Dec. 20, 2022; Mar. 13, 2026)."},
]
