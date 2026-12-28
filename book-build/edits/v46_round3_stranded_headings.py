# v46 round 3: two headings sat alone at the foot of a page in Google's layout.
EDITS = [
    {"op": "para_regex", "find": ">Building Capacity — Train, Hire, or Partner<", "pattern": r'(<w:pStyle w:val="Heading2"/>)', "replace": r'\1<w:pageBreakBefore w:val="1"/>'},
    {"op": "para_regex", "find": ">The Oliver Wyman Projection Scenarios<", "pattern": r'(<w:pStyle w:val="Heading3"/>)', "replace": r'\1<w:pageBreakBefore w:val="1"/>'},
]
