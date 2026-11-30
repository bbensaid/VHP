// Shared data for the HIE restart roadmap (report: hie_restart_roadmap.js; deck: hie_restart_deck.js).
// Criteria: deadline exposure, federal funding at risk, dependency position, AHS stated priority,
// window still open. Weights are a proposal for AHS to confirm.
const WEIGHTS = [0.25, 0.25, 0.25, 0.15, 0.10];
const WS = [
  ["W1", "HIE platform migration oversight (MedicaSoft to Outcome Healthcare)", [5, 5, 5, 4, 5], "PM-A"],
  ["W2", "Federal compliance: Outcomes-Based Certification, IAPD/OAPD updates, CMS reporting", [4, 5, 4, 3, 3], "PM-B"],
  ["W3", "VITL contract technical oversight and the SFY28 contract", [3, 4, 3, 3, 4], "PM-A"],
  ["W4", "MDWAS operations and the second, State-controlled ingestion path", [3, 4, 5, 4, 3], "PM-B"],
  ["W5", "UHDS integration under 18 V.S.A. § 9353: first approved uses, Steering Committee vote, data governance", [5, 3, 5, 5, 5], "PM-C"],
  ["W6", "RHT shared EHR program (technical lead and UHDS fit)", [4, 4, 4, 4, 5], "PM-D"],
  ["W7", "RHT transfer tool, e-Consult and closed-loop referral: connection to the patient index, ADT and the record", [4, 4, 4, 4, 4], "PM-D"],
  ["W8", "RHT analytics and the GMCB data platform: one claims answer, built on MDWAS", [4, 3, 4, 5, 5], "PM-E"],
  ["W9", "Standard technical conditions for RHT technology grants (Year 2 agreements)", [4, 4, 2, 3, 5], "PM-E"],
  ["W10", "Behavioral-health connectivity (designated and specialized service agencies), MDAAP successor, 42 CFR Part 2", [3, 3, 4, 4, 3], "PM-F"],
  ["W11", "VDH registries: native UHDS integration (VDH–VHIE Phase 2)", [2, 2, 3, 3, 2], "PM-F"],
  ["W12", "Social-needs (SDOH/HRSN) data integration", [2, 2, 4, 4, 2], "PM-C"],
  ["W13", "Medicare and statewide clinical data phase (2028–2029): data use agreements, design", [2, 2, 4, 4, 2], "PM-C"],
  ["W14", "Security, disaster recovery and concentration risk before cutover", [4, 4, 4, 3, 4], "PM-A"],
  ["W15", "Technical input to the annual HIE Plan update and legislative reports", [3, 2, 2, 3, 2], "Program Manager"],
].map(([id, name, s, lead]) => ({ id, name, s, lead, score: s.reduce((t, v, i) => t + v * WEIGHTS[i], 0) }));
WS.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id, undefined, { numeric: true }));
const tierOf = w => w.score >= 3.85 ? 1 : w.score >= 3.0 ? 2 : 3;
const ids = xs => xs.map(w => w.id).join(", ");
const T1 = WS.filter(w => tierOf(w) === 1), T2 = WS.filter(w => tierOf(w) === 2), T3 = WS.filter(w => tierOf(w) === 3);
if (T1.length !== 8) console.warn("NOTE: tier 1 count changed:", T1.length);

module.exports = { WEIGHTS, WS, tierOf, ids, T1, T2, T3 };
