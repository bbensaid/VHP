# Printable documentation generators

Source for the three printable guides in docs/ (the .docx files are git-ignored):

- inventory.js → HTR_Infrastructure_Inventory_2026-11-14.docx (needs diagrams/)
- content_guide.js → HTR_Content_Production_Guide_2026-11-14.docx
- ops_guide.js → HTR_Ecosystem_User_Operations_Guide_2026-11-14.docx
- docstyle.js: shared layout for the two guides; diagrams.py: draws diagrams/

Run from a folder with the `docx` npm package installed:

    node content_guide.js ../HTR_Content_Production_Guide_2026-11-14.docx
    node inventory.js ../HTR_Infrastructure_Inventory_2026-11-14.docx diagrams

The scripts require "./node_modules/docx": run them from a directory where
`npm install docx` has been done, or adjust that require path.
- m4a_memo.js → HTR_Medicare_for_All_Five_Pillar_Memo_2026-11-21.docx (M4A plan Phase 2; facts from book-audit/deep/sources/m4a)
- addendum_2026-11-15.js, addendum_2026-11-20.js, addendum_2026-11-22.js → the three documentation addendums (docs/HTR_Documentation_Addendum_*.docx). The last one also takes the project root as a third argument and reads the RHT data JSON so its tables match the website.
- rht_review_report.js → HTR_RHT_Program_Review_2026-11-22.docx (printable RHT review: Vermont, the 50-state dashboard and the state award lists). Its numbers come from the website's own code: `cd frontend && npx tsx scripts/export-rht-report.mts export.json`, then `node rht_review_report.js out.docx <project root> export.json`.

Run the 22 November addendum from a folder with the docx package installed:

    node addendum_2026-11-22.js ../HTR_Documentation_Addendum_3_2026-11-22.docx /path/to/Vermont-Health-Platform

- testing_guide.js → HTR_Testing_Guide_2026-11-28.docx (the author's step-by-step test script). The 28 Nov printable set is built into docs/Testing_Round_2026-11-28/: node testing_guide.js, ops_guide.js, master_docs.js and inventory.js (with diagrams) from this folder.
- changes_2026-11-28.js → 0_HTR_Documentation_Changes_2026-11-28.docx: one sheet of every change to the printed guides (27–28 Nov), so the author prints only that.
- docstyle.build() now puts a blank line between any two adjacent tables: Google Docs merges touching tables (a note box became a squeezed first column).
- ahs_ads_partnership.js → HTR_AHS_ADS_RHT_Partnership_Roadmap_2026-11-29.docx (draft report for the AHS Health Reform team: AHS–ADS partnership and the ADS resources RHT needs). Reads frontend/lib/data/rht-review/vermont-year1.json: node ahs_ads_partnership.js <out.docx> <project root>
- ahs_ads_deck.js → HTR_AHS_ADS_RHT_Partnership_Deck_2026-11-29.pptx (14-slide version with speaker notes). Needs pptxgenjs: NODE_PATH=<scratch>/node_modules node ahs_ads_deck.js <out.pptx> <project root>
- hie_restart_roadmap.js → HTR_HIE_Program_Restart_Roadmap_2026-11-30.docx (HIE + UHDS + MDWAS + RHT support restart; workstream rubric; project-manager return process): node hie_restart_roadmap.js <out.docx> <project root>
- hie_restart_deck.js → HTR_HIE_Program_Restart_Deck_2026-11-30.pptx (18 slides with speaker notes). Same pptxgenjs NODE_PATH as above. Both read the workstream scores from hie_restart_data.js, so report and deck cannot disagree.
