# v46 round 1c: California box gets the same left bar and width as the other BEYOND VERMONT boxes.
EDITS = [
    {"op": "tbl_regex", "find": "California is trying to slow", "pattern": r'<w:left w:color="e7f4f2" w:space="0" w:sz="4" w:val="single"/>',
     "replace": '<w:left w:color="1f8a78" w:space="0" w:sz="24" w:val="single"/>'},
    {"op": "tbl_regex", "find": "California is trying to slow", "pattern": r'<w:tblInd w:w="-100.0"', "replace": '<w:tblInd w:w="-160.0"'},
]
