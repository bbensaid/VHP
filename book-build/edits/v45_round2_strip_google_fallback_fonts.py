# Google Docs import re-assigned Cardo/Gungsuh to runs holding arrows/symbols (they rendered
# in Garamond in v45 before the author's table round-trip). Restore Garamond.
G = '<w:rFonts w:ascii="Garamond" w:cs="Garamond" w:eastAsia="Garamond" w:hAnsi="Garamond"/>'
EDITS = [
    {"op": "replace_n", "count": 57, "find": '<w:rFonts w:ascii="Cardo" w:cs="Cardo" w:eastAsia="Cardo" w:hAnsi="Cardo"/>', "replace": G},
    {"op": "replace_n", "count": 7, "find": '<w:rFonts w:ascii="Gungsuh" w:cs="Gungsuh" w:eastAsia="Gungsuh" w:hAnsi="Gungsuh"/>', "replace": G},
]
