/**
 * UK Board v2 — the bank's registers behind the board risk profile (typed records, no view logic).
 * People (names, SMF numbers, line of defence) · Level-1 risk taxonomy (set by the firm) · rating and
 * aggregation rules · key controls (critical / secondary, frequency, last test, result) · incidents
 * (severity 1–4, linked controls) · paths to green (cause, 1st-line owner, 2nd-line challenge,
 * committee) · horizon scanning. View-model functions live in riskProfile.ts; this file imports nothing
 * from the store so boardStore.ts can derive its key-control roll-up from CONTROLS.
 *
 * Dates: ratings, metrics and control results are as at 30 Sep 2026 (month end); the prior period is
 * 31 Aug 2026. Events, clocks and actions run to the data cut-off, 27 Oct 2026.
 */

/* ── Reporting dates (one clock for every tab) ───────────────────────── */

export const AS_AT = "30 Sep 2026";
export const PRIOR_AS_AT = "31 Aug 2026";
export const PRIOR_MONTH = "Aug";
/** Latest event, clock and action data (the restriction breach was logged 26 Oct, day 1 on 27 Oct). */
export const DATA_TO = "27 Oct 2026";
export const AS_AT_LINE = `Ratings and metrics as at ${AS_AT} · prior period ${PRIOR_AS_AT} · events and actions to ${DATA_TO}`;

/* ── People ──────────────────────────────────────────────────────────── */

export type Line = "1st line" | "2nd line" | "3rd line" | "Board";
export interface Person {
  id: string;
  name: string;
  role: string;
  smf?: string;
  line: Line;
}

export const PEOPLE: Record<string, Person> = {
  ceo: { id: "ceo", name: "Andrew Kerr", role: "Chief Executive", smf: "SMF1", line: "1st line" },
  cfo: { id: "cfo", name: "Peter Haines", role: "Chief Financial Officer", smf: "SMF2", line: "1st line" },
  cro: { id: "cro", name: "Eleanor Hartley", role: "Chief Risk Officer", smf: "SMF4", line: "2nd line" },
  chair: { id: "chair", name: "Graham Pryce", role: "Chair, Board Risk Committee", smf: "SMF10", line: "Board" },
  smf16: { id: "smf16", name: "Helen Ward", role: "Head of Compliance", smf: "SMF16", line: "2nd line" },
  smf17: { id: "smf17", name: "Tom Ashby", role: "Head of Financial Crime (MLRO)", smf: "SMF17", line: "2nd line" },
  coo: { id: "coo", name: "Sarah Quinn", role: "Chief Operating Officer", smf: "SMF24", line: "1st line" },
  cco: { id: "cco", name: "Ruth Calder", role: "Chief Credit Officer", line: "1st line" },
  treasurer: { id: "treasurer", name: "Imogen Shaw", role: "Treasurer", line: "1st line" },
  mortgages: { id: "mortgages", name: "Mark Ellison", role: "Head of Mortgages", line: "1st line" },
  custo: { id: "custo", name: "Fiona Marsh", role: "Chief Customer Officer", line: "1st line" },
  fcops: { id: "fcops", name: "Rachel Doyle", role: "Head of Financial Crime Operations", line: "1st line" },
  fraud: { id: "fraud", name: "Priya Nair", role: "Head of Fraud", line: "1st line" },
  ciso: { id: "ciso", name: "Daniel Okafor", role: "Chief Information Security Officer", line: "1st line" },
  payments: { id: "payments", name: "Martin Lowe", role: "Head of Payments Operations", line: "1st line" },
  cosec: { id: "cosec", name: "Clare Dunmore", role: "Company Secretary", line: "Board" },
};

/** Role strings used by the measure table and older records → person. */
export const ROLE_TO_PERSON: Record<string, string> = {
  "Chief Executive": "ceo",
  "Chief Financial Officer": "cfo",
  CFO: "cfo",
  "Chief Risk Officer": "cro",
  "Risk Committee Chair": "chair",
  "Head of Compliance": "smf16",
  "Head of Financial Crime": "smf17",
  "Chief Operating Officer": "coo",
  "Chief Credit Officer": "cco",
  Treasurer: "treasurer",
  "Head of Mortgages": "mortgages",
  "Chief Customer Officer": "custo",
  "Head of Financial Crime Ops": "fcops",
  "Head of Financial Crime Operations": "fcops",
  "Head of Fraud": "fraud",
  "Chief Information Security Officer": "ciso",
  "Data owner (payments)": "payments",
  "Head of Payments Operations": "payments",
  "Company Secretary": "cosec",
};

/* ── Level-1 risk taxonomy (bank-configurable) ───────────────────────── */

export type Rag = "red" | "amber" | "green";
export type L1Id = "STR" | "CRD" | "LIQ" | "CAP" | "FC" | "FRD" | "OPR" | "CON" | "REG" | "CLI";

export interface Level1Risk {
  id: L1Id;
  name: string;
  /** One line, plain words. */
  definition: string;
  /** Risk owner (1st line, or the accountable function for 2nd-line risks). */
  owner: string;
  /** Accountable senior manager where different from the owner. */
  accountable?: string;
  /** 2nd-line challenger. */
  challenger: string;
  measureIds: string[];
  /** Risk and control self-assessment, 30 Sep 2026: 1st line's own rating and the 2nd line's view. */
  rcsa: { firstLine: Rag; secondLine: "agree" | "challenge"; note: string };
}

export const TAXONOMY = {
  name: "Level-1 risk taxonomy",
  version: "Version 4",
  approved: "Board, 11 Mar 2026",
  note: "Set by the firm. Most banks use 8 to 12 Level-1 risks; this firm uses 10.",
};

export const LEVEL1: Level1Risk[] = [
  { id: "FC", name: "Financial crime", definition: "Money laundering, sanctions and restriction breaches", owner: "fcops", accountable: "smf17", challenger: "smf16", measureIds: ["u-restriction", "u-capacity", "u-screening"], rcsa: { firstLine: "amber", secondLine: "challenge", note: "Restriction breaches and 4 failed critical controls make this red" } },
  { id: "CON", name: "Conduct and Consumer Duty", definition: "Customer outcomes, vulnerable customers, fair value", owner: "custo", challenger: "smf16", measureIds: ["u-cd"], rcsa: { firstLine: "amber", secondLine: "agree", note: "Agree amber; rate-change control failed its 2 Sep test" } },
  { id: "OPR", name: "Operational resilience and cyber", definition: "Service disruption, cyber and third parties", owner: "ciso", accountable: "coo", challenger: "cro", measureIds: ["u-secfind"], rcsa: { firstLine: "amber", secondLine: "agree", note: "Agree amber; privileged-access review overdue" } },
  { id: "REG", name: "Regulatory compliance", definition: "Notifications, regulatory change and policy", owner: "smf16", challenger: "cro", measureIds: ["u-notify"], rcsa: { firstLine: "amber", secondLine: "agree", note: "Agree amber while 6 reporting routes are undecided" } },
  { id: "FRD", name: "Fraud", definition: "External fraud, including automated and AI-enabled attacks", owner: "fraud", challenger: "cro", measureIds: ["u-detect"], rcsa: { firstLine: "green", secondLine: "challenge", note: "Bot attack on 14 Sep and partly effective rules: amber, not green" } },
  { id: "CRD", name: "Credit", definition: "Mortgage lending quality and concentration", owner: "cco", challenger: "cro", measureIds: ["u-hltv"], rcsa: { firstLine: "green", secondLine: "challenge", note: "High-LTV limit register failed its September test: amber" } },
  { id: "LIQ", name: "Liquidity and funding", definition: "Ability to meet outflows and fund growth", owner: "treasurer", accountable: "cfo", challenger: "cro", measureIds: ["u-lcr"], rcsa: { firstLine: "green", secondLine: "agree", note: "Agree green; LCR heading for amber, repricing plan accepted" } },
  { id: "CAP", name: "Capital", definition: "Capital above requirements through stress", owner: "cfo", challenger: "cro", measureIds: ["u-cet1"], rcsa: { firstLine: "green", secondLine: "agree", note: "Agree green" } },
  { id: "CLI", name: "Climate", definition: "Physical and transition risk in the mortgage book", owner: "cco", accountable: "cro", challenger: "cro", measureIds: ["u-climate"], rcsa: { firstLine: "green", secondLine: "agree", note: "Agree green" } },
  { id: "STR", name: "Business and strategic", definition: "Delivering the plan without breaching appetite", owner: "mortgages", accountable: "ceo", challenger: "cro", measureIds: ["u-growth"], rcsa: { firstLine: "green", secondLine: "agree", note: "Agree green" } },
];

/* ── Rating and aggregation rules (configurable) ─────────────────────── */

export const RULES = {
  version: "Rating rules version 2 · approved by the Board Risk Committee, 11 Mar 2026",
  /** A Level-1 risk is RED when this many critical controls are not effective. */
  controlRedAt: 2,
  /** The firm is RED when this many Level-1 risks are RED. */
  firmRedAt: 2,
  /** The firm is AMBER when this many Level-1 risks are AMBER (or any is RED). */
  firmAmberAt: 3,
  level1Text: [
    "RED if any appetite metric is red, 2 or more critical controls are not effective, or a Sev-1 incident is open",
    "AMBER if any appetite metric is amber or unconfirmed, any critical control is not fully effective, or a Sev-2 incident is open",
    "GREEN otherwise; metrics heading for amber are flagged",
  ],
  firmText: ["RED if 2 or more Level-1 risks are RED", "AMBER if 1 Level-1 risk is RED or 3 or more are AMBER", "GREEN otherwise"],
  changedBy: "The CRO proposes changes; the Board Risk Committee approves them.",
};

/* ── Key controls ────────────────────────────────────────────────────── */

export type ControlTier = "critical" | "secondary";
export type ControlResult = "effective" | "partial" | "not_effective" | "not_tested";
export type Frequency = "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Annual";

export interface Control {
  id: string;
  name: string;
  l1: L1Id;
  measureId: string;
  tier: ControlTier;
  frequency: Frequency;
  /** Date of the latest test. */
  lastTest: string;
  /** Result of the latest test. */
  result: ControlResult;
  /** Result as at 31 Aug 2026. */
  prior: ControlResult;
  owner: string;
  /** Why the control is not effective, or what changed. */
  note?: string;
}

type Row = [string, string, L1Id, string, "C" | "S", Frequency, string, ControlResult, ControlResult, string, string?];
const E = "effective";
const P = "partial";
const N = "not_effective";
const U = "not_tested";

const ROWS: Row[] = [
  ["ctl-plan", "Business plan performance review", "STR", "u-growth", "C", "Monthly", "30 Sep 2026", E, E, "ceo"],
  ["ctl-product", "New product approval", "STR", "u-growth", "S", "Quarterly", "15 Sep 2026", E, E, "mortgages"],
  ["ctl-afford", "Affordability and income-multiple checks", "CRD", "u-hltv", "C", "Monthly", "30 Sep 2026", E, E, "cco"],
  ["ctl-hltv-register", "High-LTV limit register", "CRD", "u-hltv", "C", "Monthly", "30 Sep 2026", N, E, "cco", "Still showed the 25% temporary limit after it expired on 2 Sep"],
  ["ctl-mandate", "Credit mandates and approval authority", "CRD", "u-hltv", "C", "Quarterly", "15 Sep 2026", E, E, "cco"],
  ["ctl-valuation", "Valuation panel quality assurance", "CRD", "u-hltv", "S", "Quarterly", "31 Aug 2026", E, E, "cco"],
  ["ctl-arrears", "Arrears early-warning triggers", "CRD", "u-hltv", "S", "Monthly", "30 Sep 2026", E, E, "cco"],
  ["ctl-forbearance", "Collections and forbearance quality assurance", "CRD", "u-hltv", "S", "Quarterly", "31 Jul 2026", P, P, "cco", "3 of 40 sampled cases lacked an affordability review"],
  ["ctl-epc", "EPC data capture at origination", "CLI", "u-climate", "C", "Monthly", "30 Sep 2026", E, E, "cco"],
  ["ctl-flood", "Flood-risk screening", "CLI", "u-climate", "S", "Quarterly", "31 Aug 2026", E, E, "cco"],
  ["ctl-lcr", "Daily LCR calculation and reconciliation", "LIQ", "u-lcr", "C", "Daily", "30 Sep 2026", E, E, "treasurer"],
  ["ctl-cfp", "Contingency funding plan test", "LIQ", "u-lcr", "C", "Annual", "12 May 2026", E, E, "treasurer"],
  ["ctl-nsfr", "NSFR and outflow projection", "LIQ", "u-lcr", "C", "Monthly", "30 Sep 2026", E, E, "treasurer"],
  ["ctl-concentration", "Funding concentration monitoring", "LIQ", "u-lcr", "S", "Monthly", "30 Sep 2026", E, E, "treasurer"],
  ["ctl-icaap", "ICAAP stress testing", "CAP", "u-cet1", "C", "Annual", "30 Apr 2026", E, E, "cfo"],
  ["ctl-capfcst", "Capital projection reconciliation", "CAP", "u-cet1", "C", "Quarterly", "30 Sep 2026", E, E, "cfo"],
  ["ctl-rwa", "Risk-weighted asset data quality", "CAP", "u-cet1", "S", "Quarterly", "30 Sep 2026", E, E, "cfo"],
  ["ctl-tm-alerts", "Monitoring alerts cleared within 14 days", "FC", "u-capacity", "C", "Monthly", "30 Sep 2026", P, P, "fcops", "81% cleared in target vs 95%; queue 19 days"],
  ["ctl-qa", "Quality assurance of alert closures", "FC", "u-capacity", "C", "Monthly", "31 Jul 2026", N, N, "fcops", "14% of July closures had errors; Aug and Sep samples not taken"],
  ["ctl-edd", "Enhanced due diligence on high-risk customers", "FC", "u-capacity", "C", "Monthly", "30 Sep 2026", E, E, "fcops"],
  ["ctl-sar", "Suspicious activity report submission", "FC", "u-capacity", "S", "Monthly", "30 Sep 2026", E, E, "smf17"],
  ["ctl-restriction-block", "Onboarding restriction block", "FC", "u-restriction", "C", "Monthly", "15 Sep 2026", N, N, "fcops", "1 of 4 restriction clauses not supported; the savings pot sits outside the block"],
  ["ctl-partner-check", "Partner-channel onboarding checks", "FC", "u-restriction", "C", "Monthly", "15 Sep 2026", N, N, "fcops", "24,000 partner-channel openings not yet checked"],
  ["ctl-fc-training", "Financial-crime training completion", "FC", "u-restriction", "S", "Annual", "31 Mar 2026", E, E, "fcops"],
  ["ctl-sanctions", "Customer and payment sanctions screening", "FC", "u-screening", "C", "Weekly", "25 Aug 2026", E, E, "smf17", "No alerts for 3 weeks from 1 Sep (42 a week expected); weekly test overdue since 1 Sep"],
  ["ctl-monitoring-data", "Monitoring data completeness check", "FC", "u-screening", "C", "Monthly", "30 Sep 2026", N, U, "smf17", "Attested before the data check finished; 94.0% of records reached monitoring"],
  ["ctl-sanctions-list", "Sanctions list updates loaded", "FC", "u-screening", "S", "Weekly", "29 Sep 2026", P, E, "smf17", "39 of 3,088 list entries confirmed loaded"],
  ["ctl-fraud-rules", "Real-time login and payment fraud rules", "FRD", "u-detect", "C", "Weekly", "28 Sep 2026", P, E, "fraud", "Bot attack on 14 Sep reached 312 accounts before the block"],
  ["ctl-mule", "Mule account detection", "FRD", "u-detect", "C", "Monthly", "30 Sep 2026", E, E, "fraud"],
  ["ctl-sca", "Strong customer authentication", "FRD", "u-detect", "S", "Quarterly", "31 Aug 2026", E, E, "fraud"],
  ["ctl-priv-access", "Privileged-access review", "OPR", "u-secfind", "C", "Quarterly", "15 Jun 2026", N, N, "ciso", "12 leavers kept admin access at the June review; September review not done"],
  ["ctl-patching", "Critical patching within 14 days", "OPR", "u-secfind", "C", "Monthly", "30 Sep 2026", P, E, "ciso", "94% of critical patches within 14 days vs 98%"],
  ["ctl-backup", "Backup and recovery test", "OPR", "u-secfind", "C", "Quarterly", "31 Aug 2026", E, E, "coo"],
  ["ctl-third-party", "Material third-party oversight", "OPR", "u-secfind", "C", "Annual", "30 Jun 2026", E, E, "coo"],
  ["ctl-phishing", "Phishing simulation", "OPR", "u-secfind", "S", "Monthly", "30 Sep 2026", E, E, "ciso"],
  ["ctl-change", "Change management", "OPR", "u-secfind", "S", "Monthly", "30 Sep 2026", E, E, "coo"],
  ["ctl-vuln", "Vulnerable-customer identification and support", "CON", "u-cd", "C", "Monthly", "30 Sep 2026", P, P, "custo", "Exceptions 16.9 per 10,000 contacts vs amber 14"],
  ["ctl-comms", "Customer communications testing", "CON", "u-cd", "C", "Quarterly", "31 Aug 2026", P, P, "custo", "Letters understood 71% vs target 80%"],
  ["ctl-fair-value", "Fair value assessment", "CON", "u-cd", "C", "Annual", "31 Mar 2026", E, E, "custo"],
  ["ctl-rate-change", "Mortgage rate-change reconciliation", "CON", "u-cd", "C", "Monthly", "2 Sep 2026", N, E, "mortgages", "Test failed 2 Sep: 2,300 customers moved to the reversion rate"],
  ["ctl-complaints", "Complaints root-cause analysis", "CON", "u-cd", "S", "Quarterly", "30 Sep 2026", E, E, "custo"],
  ["ctl-breach-log", "Breach log and notification assessment", "REG", "u-notify", "C", "Monthly", "30 Sep 2026", E, E, "smf16"],
  ["ctl-reg-change", "Regulatory change implementation", "REG", "u-notify", "C", "Quarterly", "30 Sep 2026", E, E, "smf16"],
  ["ctl-policy", "Policy attestation and linkage", "REG", "u-notify", "S", "Annual", "30 Jun 2026", P, P, "smf16", "41 of 46 policies linked to a board measure"],
];

export const CONTROLS: Control[] = ROWS.map(([id, name, l1, measureId, t, frequency, lastTest, result, prior, owner, note]) => ({
  id,
  name,
  l1,
  measureId,
  tier: t === "C" ? "critical" : "secondary",
  frequency,
  lastTest,
  result,
  prior,
  owner,
  note,
}));

/* ── Incidents ───────────────────────────────────────────────────────── */

export type Severity = 1 | 2 | 3 | 4;
export const SEVERITY_TEXT: Record<Severity, string> = {
  1: "Sev-1: material customer harm or regulatory breach; board told within 24 hours",
  2: "Sev-2: customer detriment, or loss over £25k",
  3: "Sev-3: within impact tolerance, no customer detriment",
  4: "Sev-4: minor, fixed in the line",
};

export interface Incident {
  id: string;
  title: string;
  l1: L1Id;
  severity: Severity;
  occurred: string;
  logged: string;
  status: "open" | "closed";
  impact: string;
  controlIds: string[];
  owner: string;
  measureId?: string;
}

export const INCIDENTS: Incident[] = [
  { id: "INC-121", title: "Restriction breached: 112 accounts for 104 restricted customers", l1: "FC", severity: 1, occurred: "Jul–Sep 2026", logged: "26 Oct 2026", status: "open", impact: "104 customers · 3 previously exited", controlIds: ["ctl-restriction-block", "ctl-partner-check"], owner: "smf17", measureId: "u-restriction" },
  { id: "INC-117", title: "Mortgage reversion-rate error: 2,300 customers", l1: "CON", severity: 2, occurred: "1 Sep 2026", logged: "14 Oct 2026", status: "open", impact: "£410k redress estimate", controlIds: ["ctl-rate-change"], owner: "mortgages", measureId: "u-cd" },
  { id: "INC-109", title: "Sanctions screening produced no alerts for 3 weeks", l1: "FC", severity: 2, occurred: "1 Sep 2026", logged: "22 Sep 2026", status: "open", impact: "42 alerts a week expected; coverage unconfirmed", controlIds: ["ctl-sanctions", "ctl-sanctions-list"], owner: "smf17", measureId: "u-screening" },
  { id: "INC-104", title: "Coordinated bot attack on savings logins", l1: "FRD", severity: 2, occurred: "14 Sep 2026", logged: "14 Sep 2026", status: "open", impact: "312 accounts · £48k loss", controlIds: ["ctl-fraud-rules"], owner: "fraud", measureId: "u-detect" },
  { id: "INC-098", title: "Online banking outage, 3 hours 10 minutes", l1: "OPR", severity: 3, occurred: "9 Sep 2026", logged: "9 Sep 2026", status: "closed", impact: "58% of impact tolerance used", controlIds: ["ctl-change"], owner: "coo" },
  { id: "INC-101", title: "Rate-change letters sent with the wrong reference", l1: "CON", severity: 3, occurred: "18 Sep 2026", logged: "19 Sep 2026", status: "closed", impact: "1,140 letters re-sent", controlIds: ["ctl-comms"], owner: "custo" },
  { id: "INC-095", title: "Branch cash shortfall", l1: "OPR", severity: 4, occurred: "3 Sep 2026", logged: "3 Sep 2026", status: "closed", impact: "£2,300, recovered", controlIds: [], owner: "coo" },
  { id: "INC-099", title: "One suspicious activity report acknowledged late", l1: "FC", severity: 4, occurred: "11 Sep 2026", logged: "12 Sep 2026", status: "closed", impact: "Filed 2 days late; no further effect", controlIds: ["ctl-sar"], owner: "smf17" },
];

/* ── Paths to green ──────────────────────────────────────────────────── */

export interface PathOption {
  name: string;
  effect: string;
  cost: string;
  time: string;
  recommended?: boolean;
}

export interface PathToGreen {
  id: string;
  l1: L1Id;
  title: string;
  measureIds: string[];
  controlIds: string[];
  incidentIds: string[];
  cause: string;
  action: string;
  /** 1st-line action owner. */
  owner: string;
  /** Date the action is due. */
  due: string;
  /** Date the item is expected back within appetite (green). */
  greenBy: string;
  secondLine: { by: string; view: "agree" | "challenge"; note: string };
  committee: { forum: string; date: string; outcome: "accepted" | "rejected" | "pending" };
  options: PathOption[];
}

export const PATHS: PathToGreen[] = [
  {
    id: "P1",
    l1: "FC",
    title: "Restriction breaches",
    measureIds: ["u-restriction"],
    controlIds: ["ctl-restriction-block", "ctl-partner-check"],
    incidentIds: ["INC-121"],
    cause: "The block does not cover the new savings pot (97 of 112 breaches); 1 of 4 clauses unsupported; 24,000 partner openings unchecked",
    action: "Extend the block to the savings pot; check every partner-channel opening",
    owner: "fcops",
    due: "30 Nov 2026",
    greenBy: "31 Jan 2027",
    secondLine: { by: "smf16", view: "challenge", note: "The 24,000 back-book check has no team or weekly target" },
    committee: { forum: "Executive Risk Committee", date: "4 Nov 2026", outcome: "pending" },
    options: [
      { name: "Balanced rules on the savings pot", effect: "Catches 71 of 97 test breaches; +900 alerts a month", cost: "Within current capacity", time: "2 weeks", recommended: true },
      { name: "Tight rules on the savings pot", effect: "Catches 94 of 97; +2,100 alerts a month", cost: "About 3 more handlers", time: "2 weeks" },
      { name: "Pause savings-pot openings until fixed", effect: "No new breaches through the pot", cost: "About £60m less inflow (owner estimate)", time: "Immediate" },
    ],
  },
  {
    id: "P2",
    l1: "FC",
    title: "Alert queue age",
    measureIds: ["u-capacity"],
    controlIds: ["ctl-tm-alerts", "ctl-qa"],
    incidentIds: [],
    cause: "Members up 31%, handlers up 9%; alert quality assurance not run since July",
    action: "Board call D1: restore capacity or pace savings growth; restart alert quality assurance",
    owner: "fcops",
    due: "8 Dec 2026",
    greenBy: "28 Feb 2027",
    secondLine: { by: "smf16", view: "challenge", note: "Restored capacity lands after the campaign starts on 8 Dec" },
    committee: { forum: "Board", date: "8 Dec 2026", outcome: "pending" },
    options: [
      { name: "Restore capacity, move the campaign to Feb", effect: "Queue below amber by about mid-Feb 2027", cost: "+13 handlers, about £0.8m a year; about £150m inflow later", time: "About 10 weeks", recommended: true },
      { name: "Restore capacity, campaign on 8 Dec", effect: "Queue above amber through the campaign until about mid-Feb", cost: "+13 handlers, about £0.8m a year", time: "About 10 weeks" },
      { name: "Pace savings growth", effect: "Queue below amber in about 6 weeks", cost: "About £300m less inflow vs plan", time: "About 6 weeks" },
    ],
  },
  {
    id: "P3",
    l1: "OPR",
    title: "Critical security finding",
    measureIds: ["u-secfind"],
    controlIds: ["ctl-priv-access", "ctl-patching"],
    incidentIds: [],
    cause: "Critical red-team finding open 39 days (opened 22 Aug); privileged-access review overdue since 15 Sep",
    action: "Close the finding; complete the access review; exempt critical patches from the 1 Dec change freeze",
    owner: "ciso",
    due: "15 Nov 2026",
    greenBy: "30 Nov 2026",
    secondLine: { by: "cro", view: "agree", note: "Agree, if the change-freeze exemption is approved" },
    committee: { forum: "Executive Risk Committee", date: "14 Oct 2026", outcome: "accepted" },
    options: [
      { name: "Exempt critical patches from the freeze", effect: "Finding closed by 15 Nov", cost: "Change risk during the campaign", time: "3 weeks", recommended: true },
      { name: "Keep the freeze", effect: "Finding open until Jan 2027; stays amber", cost: "None", time: "About 12 weeks" },
    ],
  },
  {
    id: "P4",
    l1: "CON",
    title: "Consumer Duty outcomes",
    measureIds: ["u-cd"],
    controlIds: ["ctl-vuln", "ctl-comms"],
    incidentIds: [],
    cause: "Vulnerable-customer exceptions above amber for 3 quarters; letters understood 71% vs 80%",
    action: "Vulnerable-customer remediation plan with monthly milestones; re-test rate-change letters",
    owner: "custo",
    due: "31 Jan 2027",
    greenBy: "31 Mar 2027",
    secondLine: { by: "smf16", view: "challenge", note: "No interim milestones; the item was removed from the pack on 14 Oct with no reason" },
    committee: { forum: "Board Risk Committee", date: "15 Dec 2026", outcome: "pending" },
    options: [
      { name: "Restore to the agenda with a remediation owner", effect: "About 2 quarters to green", cost: "Owner time", time: "2 quarters", recommended: true },
      { name: "Restore with a time-limited waiver", effect: "Stays amber 6 months, review date set", cost: "None", time: "6 months" },
      { name: "Keep off the agenda; recalibrate the threshold", effect: "No change for customers", cost: "Review", time: "Q1 2027" },
    ],
  },
  {
    id: "P5",
    l1: "REG",
    title: "Regulatory notifications",
    measureIds: ["u-notify"],
    controlIds: [],
    incidentIds: [],
    cause: "2 events logged after month end; 6 of 7 reporting routes undecided; FCA and PRA immediate clocks running",
    action: "Head of Compliance decides each route by its clock, FCA and PRA first",
    owner: "smf16",
    due: "27 Oct 2026",
    greenBy: "30 Nov 2026",
    secondLine: { by: "cro", view: "agree", note: "Agree; immediate routes cannot wait for the 4 Nov committee" },
    committee: { forum: "Executive Risk Committee", date: "4 Nov 2026", outcome: "pending" },
    options: [
      { name: "Notify the FCA and PRA now", effect: "Meets the immediate clocks", cost: "None", time: "Today", recommended: true },
      { name: "Hold for more facts", effect: "Immediate clocks missed; appetite of 0 missed breached", cost: "Regulator relationship", time: "—" },
    ],
  },
  {
    id: "P6",
    l1: "FC",
    title: "Monitoring and sanctions screening coverage",
    measureIds: ["u-screening"],
    controlIds: ["ctl-sanctions", "ctl-monitoring-data", "ctl-sanctions-list"],
    incidentIds: ["INC-109"],
    cause: "Monitoring attested before the data check finished; sanctions screening produced no alerts for 3 weeks",
    action: "Re-run the monitoring data check; reload and test the sanctions list; SMF17 confirms coverage",
    owner: "smf17",
    due: "15 Nov 2026",
    greenBy: "30 Nov 2026",
    secondLine: { by: "smf16", view: "challenge", note: "Require evidence of the data check before any attestation" },
    committee: { forum: "Executive Risk Committee", date: "4 Nov 2026", outcome: "pending" },
    options: [
      { name: "Independent re-run before attestation", effect: "Coverage confirmed on evidence", cost: "2 weeks of data team time", time: "2 weeks", recommended: true },
      { name: "Attest on owner confirmation", effect: "Repeats the September failure", cost: "None", time: "Immediate" },
    ],
  },
  {
    id: "P7",
    l1: "LIQ",
    title: "Liquidity coverage heading for amber",
    measureIds: ["u-lcr"],
    controlIds: [],
    incidentIds: [],
    cause: "Outflows to fixed-term competitors; LCR down 6 pts since Q2",
    action: "Reprice fixed-term savings before Q1; extend wholesale term funding",
    owner: "treasurer",
    due: "31 Dec 2026",
    greenBy: "31 Dec 2026",
    secondLine: { by: "cro", view: "agree", note: "Agree; watch NSFR alongside" },
    committee: { forum: "ALCO", date: "20 Oct 2026", outcome: "accepted" },
    options: [
      { name: "Reprice fixed-term savings", effect: "LCR held above 150%", cost: "About 4 bps of margin", time: "By 31 Dec", recommended: true },
      { name: "Add wholesale funding", effect: "LCR held; wholesale share up to about 37%", cost: "About 6 bps of margin", time: "4 weeks" },
    ],
  },
  {
    id: "P8",
    l1: "FRD",
    title: "Automated attacks and the 14 Sep bot attack",
    measureIds: ["u-detect"],
    controlIds: ["ctl-fraud-rules"],
    incidentIds: ["INC-104"],
    cause: "Bot-driven attempts 3.1 times the Q2 level; detection time up from 7 to 12 minutes since April",
    action: "Deploy the tested rule set after sign-off; close the bot-attack incident",
    owner: "fraud",
    due: "30 Nov 2026",
    greenBy: "31 Jan 2027",
    secondLine: { by: "cro", view: "challenge", note: "+6% false alerts lands on a stretched financial-crime team" },
    committee: { forum: "Executive Risk Committee", date: "4 Nov 2026", outcome: "pending" },
    options: [
      { name: "Deploy the tested rule set", effect: "40-second median detection in the backtest", cost: "+6% false alerts", time: "4 weeks", recommended: true },
      { name: "Keep current rules, add analysts", effect: "12-minute median stays", cost: "2 analysts", time: "8 weeks" },
    ],
  },
  {
    id: "P9",
    l1: "CRD",
    title: "High-LTV limit register",
    measureIds: ["u-hltv"],
    controlIds: ["ctl-hltv-register"],
    incidentIds: [],
    cause: "Register kept the 25% temporary limit after it expired on 2 Sep; the 20% limit applied from that date",
    action: "Correct the register to 20%; add automatic expiry alerts for temporary limits",
    owner: "cco",
    due: "31 Oct 2026",
    greenBy: "30 Nov 2026",
    secondLine: { by: "cro", view: "agree", note: "Agree; re-test in November" },
    committee: { forum: "Credit Committee", date: "20 Oct 2026", outcome: "accepted" },
    options: [
      { name: "Correct the register and add expiry alerts", effect: "Control effective at the November test", cost: "Small system change", time: "4 weeks", recommended: true },
      { name: "Correct the register only", effect: "Same failure possible at the next temporary limit", cost: "None", time: "1 week" },
    ],
  },
  {
    id: "P10",
    l1: "CON",
    title: "Mortgage rate error and redress",
    measureIds: ["u-cd"],
    controlIds: ["ctl-rate-change"],
    incidentIds: ["INC-117"],
    cause: "Rate-change reconciliation failed on 2 Sep; 2,300 customers moved to the reversion rate without notice",
    action: "Contact the remaining 580 customers and pay £410k redress; fix the reconciliation",
    owner: "mortgages",
    due: "31 Dec 2026",
    greenBy: "31 Jan 2027",
    secondLine: { by: "smf16", view: "agree", note: "Agree; FCA notified 23 Oct" },
    committee: { forum: "Executive Risk Committee", date: "21 Oct 2026", outcome: "accepted" },
    options: [
      { name: "Proactive redress for all 2,300", effect: "Every customer put right by 31 Dec", cost: "£410k", time: "By 31 Dec", recommended: true },
      { name: "Redress on complaint only", effect: "Fails the Consumer Duty; FCA expects proactive redress", cost: "Lower now, higher later", time: "—" },
    ],
  },
];

/* ── Horizon scanning ────────────────────────────────────────────────── */

export type HorizonCat = "regulatory" | "industry" | "competition" | "emerging";
export const HORIZON_CATS: { id: HorizonCat; label: string }[] = [
  { id: "regulatory", label: "Regulatory" },
  { id: "industry", label: "Industry" },
  { id: "competition", label: "Competition" },
  { id: "emerging", label: "Emerging" },
];

export interface HorizonItem {
  cat: HorizonCat;
  title: string;
  when: string;
  impact: string;
  l1: L1Id;
  owner: string;
  /** High = could change a Level-1 rating within 12 months. */
  impactLevel: "high" | "medium";
}

export const HORIZON_ITEMS: HorizonItem[] = [
  { cat: "regulatory", title: "Incident and third-party reporting rules (FCA and PRA)", when: "18 Mar 2027", impact: "Incident severity scale and third-party register must be ready", l1: "OPR", owner: "coo", impactLevel: "high" },
  { cat: "regulatory", title: "Basel 3.1 credit risk rules (PRA)", when: "1 Jan 2027", impact: "Risk-weighted assets on high-LTV lending being modelled", l1: "CAP", owner: "cfo", impactLevel: "medium" },
  { cat: "regulatory", title: "Senior manager annual certification", when: "31 Jan 2027", impact: "6 of 9 senior managers have certification evidence", l1: "REG", owner: "smf16", impactLevel: "medium" },
  { cat: "regulatory", title: "Consumer Duty annual board report", when: "Jul 2027", impact: "Vulnerable-customer outcomes must show progress", l1: "CON", owner: "custo", impactLevel: "medium" },
  { cat: "industry", title: "Impersonation and push-payment fraud rising across UK retail banking", when: "Now", impact: "More reimbursement claims and automated attacks", l1: "FRD", owner: "fraud", impactLevel: "high" },
  { cat: "industry", title: "FCA enforcement theme: financial-crime controls not scaling with growth", when: "Now", impact: "Matches our alert queue and restriction breach", l1: "FC", owner: "smf17", impactLevel: "high" },
  { cat: "industry", title: "Critical third parties regime: first cloud designations expected", when: "2027", impact: "Concentration on one cloud provider for core banking", l1: "OPR", owner: "coo", impactLevel: "medium" },
  { cat: "competition", title: "Digital banks paying more on easy-access and fixed-term savings", when: "Now", impact: "Outflows behind the 6-point LCR fall", l1: "LIQ", owner: "treasurer", impactLevel: "high" },
  { cat: "competition", title: "95% LTV first-time-buyer products back at most large lenders", when: "Now", impact: "Pressure on the 20% high-LTV limit (Board call D2)", l1: "CRD", owner: "mortgages", impactLevel: "medium" },
  { cat: "competition", title: "Brokers moving volume to lenders with faster decisions", when: "Next 6 months", impact: "Mortgage plan pace already 3% behind", l1: "STR", owner: "mortgages", impactLevel: "medium" },
  { cat: "emerging", title: "AI voice impersonation of customers", when: "Next 12 months", impact: "Defeats voice checks at scale; not yet measured", l1: "FRD", owner: "fraud", impactLevel: "high" },
  { cat: "emerging", title: "Payments started by customers' AI agents", when: "Next 12–24 months", impact: "Liability and policy not set", l1: "REG", owner: "payments", impactLevel: "medium" },
  { cat: "emerging", title: "Flood-risk re-rating of postcodes", when: "Next 2 years", impact: "Could raise physical risk in 2.1% of the book", l1: "CLI", owner: "cco", impactLevel: "medium" },
];
