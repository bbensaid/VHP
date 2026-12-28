# v46 round 5: 18 tables had a column narrower than its longest word, so words broke
# mid-letter in print. Widths only; table totals and text unchanged.
_T = [
    ('>Key activities<', '<w:gridCol w:w="1140"/><w:gridCol w:w="2640"/><w:gridCol w:w="3240"/><w:gridCol w:w="2040"/>', '<w:gridCol w:w="1495"/><w:gridCol w:w="2531"/><w:gridCol w:w="3060"/><w:gridCol w:w="1974"/>'),
    ('>What it establishes<', '<w:gridCol w:w="690"/><w:gridCol w:w="1050"/><w:gridCol w:w="3105"/><w:gridCol w:w="4215"/>', '<w:gridCol w:w="689"/><w:gridCol w:w="1313"/><w:gridCol w:w="3005"/><w:gridCol w:w="4053"/>'),
    ('>Payment environment<', '<w:gridCol w:w="675"/><w:gridCol w:w="930"/><w:gridCol w:w="2445"/><w:gridCol w:w="5040"/>', '<w:gridCol w:w="1222"/><w:gridCol w:w="930"/><w:gridCol w:w="2307"/><w:gridCol w:w="4631"/>'),
    ('>Equity risk (if neglected)<', '<w:gridCol w:w="697"/><w:gridCol w:w="4187"/><w:gridCol w:w="4187"/>', '<w:gridCol w:w="1131"/><w:gridCol w:w="3966"/><w:gridCol w:w="3974"/>'),
    ('>Benchmark (75th pctile)<', '<w:gridCol w:w="3556"/><w:gridCol w:w="612"/><w:gridCol w:w="1409"/><w:gridCol w:w="1716"/><w:gridCol w:w="1777"/>', '<w:gridCol w:w="3389"/><w:gridCol w:w="858"/><w:gridCol w:w="1381"/><w:gridCol w:w="1679"/><w:gridCol w:w="1763"/>'),
    ('>2022 Baseline<', '<w:gridCol w:w="362"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/>', '<w:gridCol w:w="1131"/><w:gridCol w:w="1978"/><w:gridCol w:w="2031"/><w:gridCol w:w="1978"/><w:gridCol w:w="1952"/>'),
    ('>Federal Medicaid spending reduction, H.R. 1 (10 yr)<', '<w:gridCol w:w="3954"/><w:gridCol w:w="465"/><w:gridCol w:w="4652"/>', '<w:gridCol w:w="3813"/><w:gridCol w:w="766"/><w:gridCol w:w="4492"/>'),
    ('>2026 starting point<', '<w:gridCol w:w="362"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/><w:gridCol w:w="2177"/>', '<w:gridCol w:w="1131"/><w:gridCol w:w="2032"/><w:gridCol w:w="1969"/><w:gridCol w:w="2001"/><w:gridCol w:w="1937"/>'),
    ('>What it indicates<', '<w:gridCol w:w="2958"/><w:gridCol w:w="2958"/><w:gridCol w:w="443"/><w:gridCol w:w="2711"/>', '<w:gridCol w:w="2761"/><w:gridCol w:w="2783"/><w:gridCol w:w="949"/><w:gridCol w:w="2577"/>'),
    ('>Key hospital(s)<', '<w:gridCol w:w="918"/><w:gridCol w:w="2181"/><w:gridCol w:w="2526"/><w:gridCol w:w="3445"/>', '<w:gridCol w:w="1222"/><w:gridCol w:w="2116"/><w:gridCol w:w="2428"/><w:gridCol w:w="3304"/>'),
    ('>Strategic Plan delivery<', '<w:gridCol w:w="3660"/><w:gridCol w:w="636"/><w:gridCol w:w="4775"/>', '<w:gridCol w:w="3610"/><w:gridCol w:w="766"/><w:gridCol w:w="4695"/>'),
    ('>Primary focus<', '<w:gridCol w:w="1863"/><w:gridCol w:w="588"/><w:gridCol w:w="735"/><w:gridCol w:w="2942"/><w:gridCol w:w="2942"/>', '<w:gridCol w:w="1766"/><w:gridCol w:w="949"/><w:gridCol w:w="949"/><w:gridCol w:w="2703"/><w:gridCol w:w="2703"/>'),
    ('>Initiative theme<', '<w:gridCol w:w="3233"/><w:gridCol w:w="449"/><w:gridCol w:w="5389"/>', '<w:gridCol w:w="3166"/><w:gridCol w:w="675"/><w:gridCol w:w="5230"/>'),
    ('>Key COE specialties<', '<w:gridCol w:w="2799"/><w:gridCol w:w="466"/><w:gridCol w:w="3110"/><w:gridCol w:w="1555"/><w:gridCol w:w="1140"/>', '<w:gridCol w:w="2714"/><w:gridCol w:w="675"/><w:gridCol w:w="3012"/><w:gridCol w:w="1529"/><w:gridCol w:w="1140"/>'),
    ('>All-payer claims database<', '<w:gridCol w:w="1240"/><w:gridCol w:w="1899"/><w:gridCol w:w="2287"/><w:gridCol w:w="2326"/><w:gridCol w:w="1318"/>', '<w:gridCol w:w="1237"/><w:gridCol w:w="1796"/><w:gridCol w:w="2180"/><w:gridCol w:w="2180"/><w:gridCol w:w="1677"/>'),
    ('>Hospital operating margins<', '<w:gridCol w:w="1240"/><w:gridCol w:w="1899"/><w:gridCol w:w="2287"/><w:gridCol w:w="2326"/><w:gridCol w:w="1318"/>', '<w:gridCol w:w="1495"/><w:gridCol w:w="1826"/><w:gridCol w:w="2211"/><w:gridCol w:w="2220"/><w:gridCol w:w="1318"/>'),
    ('>Hospital transformation planning<', '<w:gridCol w:w="1240"/><w:gridCol w:w="1899"/><w:gridCol w:w="2287"/><w:gridCol w:w="2326"/><w:gridCol w:w="1318"/>', '<w:gridCol w:w="1586"/><w:gridCol w:w="1833"/><w:gridCol w:w="2143"/><w:gridCol w:w="2190"/><w:gridCol w:w="1318"/>'),
    ('>Vermont’s instance<', '<w:gridCol w:w="795"/><w:gridCol w:w="4775"/><w:gridCol w:w="1830"/><w:gridCol w:w="1671"/>', '<w:gridCol w:w="1131"/><w:gridCol w:w="4541"/><w:gridCol w:w="1780"/><w:gridCol w:w="1619"/>'),
]
EDITS = [{"op": "tbl_regex", "find": m, "pattern": r'<w:tblGrid>' + old + r'(?!<w:gridCol)(?=<w:tblGridChange|</w:tblGrid>)(?!</w:tblGrid></w:tblGridChange>)',
          "replace": '<w:tblGrid>' + new} for m, old, new in _T]
