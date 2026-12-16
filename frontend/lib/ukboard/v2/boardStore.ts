/**
 * UK Board v2 — one source of truth for every board figure, built around the board's risk appetite:
 * strategic objectives → Level-1 risks (registers.ts) → 12 risk appetite metrics → supporting metrics
 * and key controls. "Level" is used for risks only; metrics and controls are not levelled.
 * Counts, percentages, headroom, posture, objective status and every roll-up are computed here; the
 * key-control roll-up under each metric is derived from the control register (registers.ts).
 * validateBoardStore() fails loudly if a cross-check breaks (development and tests).
 *
 * Dates: monthly metrics as at 30 Sep 2026; the prior period is 31 Aug 2026; daily feeds and events
 * run to 27 Oct 2026. Deltas always name their period.
 */
import { CAPACITY, EVENTS, FIRM, HORIZON, KRI_DETAIL, PACK_ITEMS, PEOPLE, RESTRICTION, ROUTES, SERIES, THRESHOLDS } from "../v1/data";
import { AGENTS, checksThisWeek, FINDINGS, QUEUE } from "./agentsData";
import { ISSUES_FOUND, JOURNEYS, SIGNOFF_HISTORY, type SignOffMark } from "./boardMemberData";
import { CONTROLS, PEOPLE as STAFF } from "./registers";

/* ── Number formats ──────────────────────────────────────────────────── */

export const fmt = {
  n: (v: number) => v.toLocaleString("en-GB"),
  pct: (v: number, dp = 0) => `${v.toFixed(dp)}%`,
  pts: (v: number, dp = 1) => `${Math.abs(v).toFixed(dp)} pts`,
  gbpM: (m: number) => (m >= 1000 ? `£${(m / 1000).toFixed(1)}bn` : m < 1 ? `£${m.toFixed(1)}m` : `£${Math.round(m)}m`),
  gbpBn: (bn: number) => `£${bn.toFixed(1)}bn`,
  gbpK: (k: number) => `£${k}k`,
  nOfM: (n: number, m: number) => `${fmt.n(n)} of ${fmt.n(m)}`,
  share: (n: number, m: number) => `${Math.round((n / m) * 100)}%`,
};

/* ── Types ───────────────────────────────────────────────────────────── */

export type MeasureStatus = "red" | "amber" | "projected" | "within" | "unconfirmed";
export type Tier = "top" | "emerging" | "obligatory";
export type ObjId = "O1" | "O2" | "O3" | "O4";
export type Stance = "tighten" | "hold" | "loosen" | "new";
export type AttestState = "attested" | "due" | "unconfirmed";
/** One visual form per kind of fact (§3): every measure renders through this switch. */
export type VisualKind = "bullet" | "pips" | "pipsStatus" | "zero" | "unconfirmed";

/* ── Data sources (what the bank connects) ───────────────────────────── */

export type SourceId = "RAS" | "TRE" | "LEN" | "SAV" | "FCR" | "FRD" | "SEC" | "CUS" | "SIG" | "REG" | "PUB" | "GOV" | "PPL" | "AGT";
export interface SourceRef {
  id: SourceId;
  cadence: string;
  asAt: string;
}
/** Every figure on screen comes from one of these feeds; cards show the source, cadence and as-at date. */
export const SOURCES: Record<SourceId, { name: string; system: string; takes: string; cadence: string; asAt: string }> = {
  RAS: { name: "Risk appetite register", system: "Risk appetite and risk register (GRC tool or the CRO's workbook)", takes: "Appetite statements, the 12 measures, amber triggers and limits, risk and control owners, policy-to-control mapping, control tests, issues and actions, attestations, SMF certification, MI distribution lists", cadence: "Monthly", asAt: "30 Sep 2026" },
  TRE: { name: "Treasury and finance MI", system: "Treasury and finance MI (liquidity and capital returns)", takes: "LCR, NSFR, wholesale funding, CET1", cadence: "Monthly", asAt: "30 Sep 2026" },
  LEN: { name: "Mortgage origination", system: "Mortgage origination and servicing", takes: "Lending vs plan, high-LTV share, loans above 4.5× income, arrears, cost of risk, EPC band at origination", cadence: "Monthly", asAt: "30 Sep 2026" },
  SAV: { name: "Core banking (savings)", system: "Core banking (savings)", takes: "Balances, members, account openings by route", cadence: "Monthly", asAt: "30 Sep 2026" },
  FCR: { name: "Transaction monitoring", system: "Transaction monitoring and case management; screening logs; onboarding restriction checks; SAR log", takes: "Alert queue age, alerts cleared in target, handlers, members per handler, screening coverage, restriction breaches by route, SAR timeliness", cadence: "Daily", asAt: "27 Oct 2026" },
  FRD: { name: "Fraud platform logs", system: "Fraud platform logs", takes: "Detection time, automated attempts and block rate", cadence: "Daily", asAt: "27 Oct 2026" },
  SEC: { name: "Vulnerability scanner and red-team reports", system: "Vulnerability scanner and red-team and penetration-test reports", takes: "Critical findings open over 30 days, patch timeliness, red-team and blue-team results", cadence: "Weekly and per exercise", asAt: "27 Oct 2026" },
  CUS: { name: "Complaints and Consumer Duty MI", system: "Complaints system, contact-centre MI, Financial Ombudsman data, Consumer Duty MI", takes: "Complaints and themes, ombudsman uphold rate, call wait, Consumer Duty outcome measures, vulnerable-customer exceptions, redress progress", cadence: "Monthly", asAt: "30 Sep 2026" },
  SIG: { name: "Customer-signals platform", system: "Customer-signals platform (complaint text, social posts)", takes: "Emerging themes such as account-frozen mentions", cadence: "Daily", asAt: "27 Oct 2026" },
  REG: { name: "Compliance breach log", system: "Compliance breach and regulatory log", takes: "Reportable events, routes, clocks, deciders, read-across, open regulator requests", cadence: "As logged", asAt: "27 Oct 2026" },
  PUB: { name: "FCA final notices", system: "FCA public final notices", takes: "Enforcement themes", cadence: "As published", asAt: "27 Oct 2026" },
  GOV: { name: "Board and committee papers", system: "Board and committee papers", takes: "Pack items removed or downgraded, agenda, decision log, board stances", cadence: "Per meeting", asAt: "26 Oct 2026" },
  PPL: { name: "Speak-up log and staff survey", system: "Speak-up log and annual staff survey (aggregates only)", takes: "Speak-up cases, days to close, safe to speak up", cadence: "Quarterly and annual", asAt: "30 Sep 2026" },
  AGT: { name: "Agent activity log", system: "Agent activity log", takes: "Agent findings, drafts, approvals, autonomy levels, backtest results", cadence: "Continuous log", asAt: "27 Oct 2026" },
};
export const sourceRef = (id: SourceId): SourceRef => ({ id, cadence: SOURCES[id].cadence, asAt: SOURCES[id].asAt });

/** Panel sources, keyed by section id; `note` names a projection method or an estimate. */
export const PANEL_SOURCES: Record<string, { ids: SourceId[]; note?: string }> = {
  O_SCORECARD: { ids: ["RAS", "LEN", "SAV"] },
  O_POSTURE: { ids: ["RAS"], note: "heading for amber is a projection: 6-month trend" },
  O_OUTSIDE: { ids: ["RAS"], note: "heading for amber is a projection: 6-month trend" },
  O_DECISIONS: { ids: ["GOV"] },
  O_TELL: { ids: ["REG"] },
  O_OWNERSHIP: { ids: ["RAS", "GOV"] },
  O_CALLS_B: { ids: ["GOV"] },
  O_TOP: { ids: ["RAS", "LEN", "TRE", "FCR", "SEC"], note: "projection: 6-month trend" },
  O_EMERGING: { ids: ["RAS", "FRD", "LEN"], note: "projection: 6-month trend" },
  O_OBLIGATORY: { ids: ["RAS", "FCR", "CUS", "REG"] },
  O_CALLS: { ids: ["GOV"] },
  O_EXPOSURE: { ids: ["REG"], note: "● decided · ◐ pending · Now = immediately · ASAP = as soon as practicable · Period = within the reporting period" },
  O_SINCE: { ids: ["GOV", "REG"] },
  M_TABLE: { ids: ["RAS"], note: "each row's feed is shown when opened · time to threshold is a projection: 6-month trend" },
  M_TABLE_CRO: { ids: ["RAS"], note: "each row's feed is shown when opened · time to threshold is a projection: 6-month trend" },
  R_CAPACITY: { ids: ["FCR", "SAV"], note: "handler cost: owner estimate" },
  R_CYBER: { ids: ["SEC"] },
  E_TRIAL: { ids: ["AGT", "FRD"], note: "backtest on historical data" },
  E_UNMEASURED: { ids: ["RAS"] },
  E_HORIZON: { ids: ["REG", "RAS"] },
  S_TENSIONS: { ids: ["RAS", "GOV"] },
  S_POLICY: { ids: ["RAS"] },
  S_HISTORY: { ids: ["RAS"] },
  OB_CARDS: { ids: ["FCR", "CUS", "REG", "RAS"] },
  OB_REPORTABLE: { ids: ["REG"] },
  OB_RESTRICTION: { ids: ["FCR"] },
  OB_SCREENING: { ids: ["FCR"] },
  OB_DUTY: { ids: ["CUS"] },
  OB_VULN: { ids: ["CUS"] },
  OB_REDRESS: { ids: ["CUS"], note: "redress: owner estimate" },
  OB_ENFORCEMENT: { ids: ["PUB"] },
  AC_OWNERS: { ids: ["RAS"] },
  AC_SIGHT: { ids: ["RAS", "CUS"] },
  AC_HEATMAP: { ids: ["RAS"] },
  AC_DEFENCE: { ids: ["RAS"] },
  AC_CULTURE: { ids: ["PPL"] },
  AC_REMOVED: { ids: ["GOV"] },
  DECISION_LOG: { ids: ["GOV"] },
  A_TILES: { ids: ["AGT"] },
  A_FINDINGS: { ids: ["AGT"] },
  A_AUTONOMY: { ids: ["AGT"] },
  A_ROSTER: { ids: ["AGT"] },
  A_RULES: { ids: ["AGT"] },
  A_ACTIVITY: { ids: ["AGT"] },
  C_AGENDA: { ids: ["GOV"] },
  C_PACK: { ids: ["GOV"] },
  C_WAITING: { ids: ["AGT"] },
  P_PAPER: { ids: ["GOV"] },
  P_TIERS: { ids: ["RAS"], note: "heading for amber is a projection: 6-month trend" },
  ESCALATION: { ids: ["RAS"] },
  R_QUEUE: { ids: ["RAS", "REG", "AGT"] },
  R_DEADLINES: { ids: ["GOV", "REG"] },
  R_CLOCKS_DUE: { ids: ["REG"] },
  R_PACK: { ids: ["GOV"] },
  CALL: { ids: ["GOV", "RAS"], note: "effects are projections: 6-month trend · costs: owner estimate" },
};

export interface Delta {
  value: number;
  unit: "pts" | "days" | "min" | "";
  worse: boolean;
  dp?: number;
  /** Comparison period, shown with every delta: "vs Q2 2026" unless set (e.g. "since Q2 2025", "vs Aug run"). */
  since?: string;
}

/** Supporting metric under a risk appetite metric. Every one carries a target or limit. */
export interface L2 {
  name: string;
  value: string;
  threshold: string;
  status: MeasureStatus;
}

/** Key controls under a metric (derived from the control register): the count, and those not effective. */
export interface L3 {
  count: number;
  reds: { name: string; owner: string; lastTested: string }[];
}
const NO_L3: L3 = { count: 0, reds: [] };

export interface Measure {
  id: string;
  num: number;
  name: string;
  tier: Tier;
  category: string;
  type: "leading" | "lagging";
  direction: "higherIsWorse" | "lowerIsWorse" | "status";
  value: string;
  short?: string;
  comparator: string;
  actual?: number;
  amber?: number;
  limit?: number;
  unit?: string;
  status: MeasureStatus;
  projection?: string;
  quartersToAmber?: number;
  delta?: Delta;
  /** Risk owner (end to end). */
  owner: string;
  objectives: ObjId[];
  /** Primary objective (first linked), kept for the derived board metrics. */
  objectiveId?: ObjId;
  /** Risk appetite statement, at most 12 words. */
  statement: string;
  stance: Stance;
  proposal?: { stance: "tighten" | "loosen" | "set"; text: string; proposer: string; ai?: boolean };
  l2: L2[];
  l3: L3;
  linkage: { tested: string; result: "linked" | "gap"; note?: string };
  attest: { state: AttestState; date?: string };
  isNew?: boolean;
  /** How the measure is drawn: bullet bar, pip row, zero counter or unconfirmed placeholder. */
  visualKind: VisualKind;
  /** Feed the measure's value comes from. */
  source: SourceRef;
  /** Natural scale for a bullet bar (no normalising). */
  scale?: [number, number];
  /** Value and status at the prior month end (31 Aug 2026). */
  prior: { value: string; status: MeasureStatus | "new" };
}

/* ── The 12 board measures ───────────────────────────────────────────── */

const t = THRESHOLDS;
const hltvSeries = SERIES["u-hltv"];
const hltvNow = hltvSeries[hltvSeries.length - 1].value;
const handlersNow = CAPACITY.handlers[CAPACITY.handlers.length - 1];
const LINKED = { tested: "30 Sep", result: "linked" as const };

const FIG_UNTESTED = RESTRICTION.untested.reduce((a, u) => a + u.count, 0);
const ROUTES_UNDECIDED = ROUTES.filter((r) => r.status !== "decided").length;
/** One wording for the notifications metric on every tab. */
export const NOTIFY_TEXT = `0 missed · ${ROUTES_UNDECIDED} of ${ROUTES.length} routes undecided`;

export const MEASURES: Measure[] = [
  {
    id: "u-growth",
    source: sourceRef("LEN"),
    visualKind: "bullet", scale: [70, 110],
    num: 1,
    name: "Lending vs plan to date",
    tier: "top",
    category: "Strategic growth",
    type: "lagging",
    direction: "lowerIsWorse",
    value: "£2.9bn of £3.0bn · 97%",
    short: "97% of plan",
    comparator: "amber < 92% · limit < 85%",
    actual: 97,
    amber: 92,
    limit: 85,
    unit: "%",
    status: "within",
    owner: "Head of Mortgages",
    objectives: ["O1"],
    statement: "Deliver planned growth without breaching any other appetite",
    stance: "hold",
    l2: [
      { name: "Full-year lending", value: "£2.9bn", threshold: "plan £4.0bn", status: "within" },
      { name: "Mortgage book", value: "£17.9bn", threshold: "plan £18.0bn", status: "within" },
      { name: "Savings balances growth", value: "+£1.1bn", threshold: "plan +£0.8bn", status: "within" },
      { name: "Members", value: "1.90m", threshold: "plan 1.85m", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "1 Oct" },
    prior: { value: "96%", status: "within" },
  },
  {
    id: "u-hltv",
    source: sourceRef("LEN"),
    visualKind: "bullet", scale: [10, 25],
    num: 2,
    name: "High-LTV share of new lending",
    tier: "top",
    category: "Credit",
    type: "leading",
    direction: "higherIsWorse",
    value: `${hltvNow}%`,
    comparator: `amber ${t["u-hltv"].amber}% · limit ${t["u-hltv"].red}%`,
    actual: hltvNow,
    amber: t["u-hltv"].amber,
    limit: t["u-hltv"].red,
    unit: "%",
    status: "within",
    projection: "amber by Q2 2027",
    delta: { value: Math.round((hltvNow - hltvSeries[0].value) * 10) / 10, unit: "pts", worse: true, since: "since Q2 2025" },
    owner: "Chief Credit Officer",
    objectives: ["O1"],
    statement: "Grow first-time-buyer lending within high-LTV and affordability limits",
    stance: "hold",
    proposal: { stance: "loosen", text: "Loosen to 22% for first-time buyers, with income multiple capped at 4.5×", proposer: "Chief Credit Officer", ai: true },
    l2: [
      { name: "Loans above 4.5× income", value: "9.2%", threshold: "limit 15%", status: "within" },
      { name: "Mortgage arrears 3 months+", value: "0.42%", threshold: "appetite 1.0%", status: "within" },
      { name: "Cost of risk", value: "6 bps", threshold: "limit 15 bps", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "30 Sep" },
    prior: { value: "17.5%", status: "within" },
  },
  {
    id: "u-lcr",
    source: sourceRef("TRE"),
    visualKind: "bullet", scale: [100, 200],
    num: 3,
    name: "Liquidity coverage (LCR)",
    tier: "top",
    category: "Liquidity & funding",
    type: "leading",
    direction: "lowerIsWorse",
    value: "162%",
    comparator: `amber ${t["u-lcr"].amber}% · limit ${t["u-lcr"].red}%`,
    actual: 162,
    amber: t["u-lcr"].amber,
    limit: t["u-lcr"].red,
    unit: "%",
    status: "projected",
    projection: "amber in about 9 weeks",
    quartersToAmber: 1,
    delta: { value: -6, unit: "pts", worse: true, dp: 0 },
    owner: "Treasurer",
    objectives: ["O1", "O2"],
    statement: "Hold liquidity well above minimums throughout growth",
    stance: "hold",
    l2: [
      { name: "Stable funding (NSFR)", value: "117%", threshold: "amber 115%", status: "projected" },
      { name: "Wholesale funding", value: "34%", threshold: "ceiling 40%", status: "within" },
      { name: "High-quality liquid assets", value: "£2.6bn", threshold: "floor £2.1bn", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "1 Oct" },
    prior: { value: "165%", status: "within" },
  },
  {
    id: "u-cet1",
    source: sourceRef("TRE"),
    visualKind: "bullet", scale: [10, 20],
    num: 4,
    name: "CET1 ratio",
    tier: "top",
    category: "Capital",
    type: "lagging",
    direction: "lowerIsWorse",
    value: "16.8%",
    comparator: `amber ${t["u-cet1"].amber}% · limit ${t["u-cet1"].red}%`,
    actual: 16.8,
    amber: t["u-cet1"].amber,
    limit: t["u-cet1"].red,
    unit: "%",
    status: "within",
    delta: { value: -0.2, unit: "pts", worse: true },
    owner: "Chief Financial Officer",
    objectives: ["O1"],
    statement: "Keep capital at least 3 points above requirement",
    stance: "hold",
    l2: [
      { name: "Leverage ratio", value: "5.9%", threshold: "limit 4.25%", status: "within" },
      { name: "Headroom over limit", value: "3.3 pts", threshold: "at least 3 pts", status: "within" },
      { name: "Risk-weighted assets", value: "£7.9bn", threshold: "plan £8.1bn", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "2 Oct" },
    prior: { value: "16.9%", status: "within" },
  },
  {
    id: "u-capacity",
    source: sourceRef("FCR"),
    visualKind: "bullet", scale: [0, 28],
    num: 5,
    name: "Alert queue age",
    tier: "top",
    category: "Financial crime",
    type: "leading",
    direction: "higherIsWorse",
    value: "19 days",
    comparator: `amber ${t["u-capacity"].amber} · limit ${t["u-capacity"].red}`,
    actual: 19,
    amber: t["u-capacity"].amber,
    limit: t["u-capacity"].red,
    unit: " days",
    status: "amber",
    delta: { value: 7, unit: "days", worse: true },
    owner: "Head of Financial Crime",
    objectives: ["O2", "O3"],
    statement: "Grow only as fast as crime checks keep pace",
    stance: "hold",
    l2: [
      { name: "Members per handler", value: "30,160", threshold: "target 25,000", status: "amber" },
      { name: "Alerts cleared in target", value: "81%", threshold: "target 95%", status: "amber" },
      { name: "Enhanced due diligence in target", value: "92%", threshold: "target 90% · 1,380 of 1,500", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "26 Oct" },
    prior: { value: `${CAPACITY.queueAge[CAPACITY.queueAge.length - 2].value} days`, status: "amber" },
  },
  {
    id: "u-secfind",
    source: sourceRef("SEC"),
    visualKind: "pips",
    num: 6,
    name: "Critical security findings open over 30 days",
    tier: "top",
    category: "Cyber & resilience",
    type: "leading",
    direction: "higherIsWorse",
    value: "1",
    short: "1 open",
    comparator: "amber 1 · limit 2",
    actual: 1,
    amber: 1,
    limit: 2,
    unit: "",
    status: "amber",
    delta: { value: 1, unit: "", worse: true, since: "vs 31 Aug" },
    owner: "Chief Information Security Officer",
    objectives: ["O3"],
    statement: "No critical security weakness open beyond 30 days",
    stance: "hold",
    proposal: { stance: "tighten", text: "Limit 2 → 1 after the January red-team exercise", proposer: "Chief Information Security Officer" },
    l2: [
      { name: "Critical patches within 14 days", value: "94%", threshold: "target 98%", status: "amber" },
      { name: "Critical vulnerabilities past target", value: "2 of 146", threshold: "appetite ≤ 5", status: "within" },
      { name: "Service disruption", value: "58%", threshold: "of impact tolerance · limit 100%", status: "within" },
      { name: "Phishing simulation click rate", value: "3.1%", threshold: "target < 5%", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "due", date: "8 Nov" },
    prior: { value: "0", status: "within" },
  },
  {
    id: "u-detect",
    source: sourceRef("FRD"),
    visualKind: "bullet", scale: [0, 40],
    num: 7,
    name: "Time to detect a coordinated automated attack",
    tier: "emerging",
    category: "Agentic-AI fraud",
    type: "leading",
    direction: "higherIsWorse",
    value: "12 min",
    short: "12 min median",
    comparator: "amber 15 · limit 30",
    actual: 12,
    amber: 15,
    limit: 30,
    unit: " min",
    status: "projected",
    projection: "amber in about 3 months",
    delta: { value: 1, unit: "min", worse: true, since: "vs 31 Aug" },
    owner: "Head of Fraud",
    objectives: ["O2", "O3"],
    statement: "Detect automated attacks in minutes, not hours",
    stance: "new",
    proposal: { stance: "set", text: "Set the band after the detection backtest", proposer: "Head of Fraud" },
    l2: [
      { name: "Bot-driven attempts", value: "3.1× Q2 level", threshold: "amber 2× · limit 4×", status: "amber" },
      { name: "Attempts blocked", value: "99.2%", threshold: "target 99%", status: "within" },
      { name: "Agent-initiated payment policy", value: "Not set", threshold: "required by 31 Mar 2027", status: "unconfirmed" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "due", date: "8 Nov" },
    isNew: true,
    prior: { value: "11 min", status: "new" },
  },
  {
    id: "u-climate",
    source: sourceRef("LEN"),
    visualKind: "bullet", scale: [0, 12],
    num: 8,
    name: "Lending to least-efficient homes (EPC F–G)",
    tier: "emerging",
    category: "Climate",
    type: "lagging",
    direction: "higherIsWorse",
    value: "7.4%",
    comparator: "amber 9% · limit 10%",
    actual: 7.4,
    amber: 9,
    limit: 10,
    unit: "%",
    status: "within",
    delta: { value: 0.2, unit: "pts", worse: true },
    owner: "Chief Credit Officer",
    objectives: ["O1"],
    statement: "Limit lending to the least energy-efficient homes",
    stance: "hold",
    l2: [
      { name: "Flood-risk exposure", value: "2.1% of book", threshold: "limit 3%", status: "within" },
      { name: "Transition plan milestones", value: "7 of 8", threshold: "plan 7 by Sep", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "2 Oct" },
    prior: { value: "7.3%", status: "within" },
  },
  {
    id: "u-restriction",
    source: sourceRef("FCR"),
    visualKind: "zero",
    num: 9,
    name: "Customer restriction breaches",
    tier: "obligatory",
    category: "Financial crime (regulatory)",
    type: "lagging",
    direction: "status",
    value: `${RESTRICTION.breachesAccounts} of ${fmt.n(RESTRICTION.tested)} tested`,
    short: `${RESTRICTION.breachesAccounts} breaches`,
    comparator: "tolerance 0",
    status: "red",
    delta: { value: RESTRICTION.breachesAccounts - RESTRICTION.previousRun.breachesAccounts, unit: "", worse: true, since: "vs Aug run" },
    owner: "Head of Financial Crime",
    objectives: ["O3"],
    statement: "Zero breaches of the voluntary customer restriction",
    stance: "hold",
    l2: [
      { name: "Openings not yet checked", value: fmt.n(FIG_UNTESTED), threshold: "limit 0 unchecked after 30 days", status: "red" },
      { name: "Accounts tested", value: fmt.n(RESTRICTION.tested), threshold: `of ${fmt.n(RESTRICTION.inScope)} in scope · target all`, status: "amber" },
      { name: "Restriction clauses supported", value: "3 of 4", threshold: "target 4 of 4", status: "red" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "due", date: "8 Nov" },
    prior: { value: `${RESTRICTION.previousRun.breachesAccounts} breaches`, status: "red" },
  },
  {
    id: "u-screening",
    source: sourceRef("FCR"),
    visualKind: "unconfirmed",
    num: 10,
    name: "Monitoring and sanctions screening coverage",
    tier: "obligatory",
    category: "Screening",
    type: "lagging",
    direction: "status",
    value: "94.0% monitored · sanctions unconfirmed",
    short: "94.0% · unconfirmed",
    comparator: "tolerance: full coverage",
    status: "unconfirmed",
    owner: "Head of Financial Crime",
    objectives: ["O3"],
    statement: "Every transaction and customer screened",
    stance: "hold",
    l2: [
      { name: "Monitoring coverage", value: "94.0%", threshold: "of 2.4m records · target 100%", status: "unconfirmed" },
      { name: "Sanctions list coverage", value: "1.3%", threshold: "39 of 3,088 · target 100%", status: "unconfirmed" },
      { name: "Payments to sanctioned parties", value: "0", threshold: "tolerance 0", status: "within" },
    ],
    l3: NO_L3,
    linkage: { tested: "30 Sep", result: "gap", note: "Sanctions rule changes not linked to the coverage measure" },
    attest: { state: "unconfirmed" },
    prior: { value: "Not confirmed", status: "unconfirmed" },
  },
  {
    id: "u-cd",
    source: sourceRef("CUS"),
    visualKind: "pipsStatus",
    num: 11,
    name: "Consumer Duty outcomes",
    tier: "obligatory",
    category: "Conduct",
    type: "lagging",
    direction: "status",
    value: "2 of 4 outcomes amber",
    comparator: "appetite: all within tolerance",
    status: "amber",
    owner: "Chief Customer Officer",
    objectives: ["O4"],
    statement: "Every Consumer Duty outcome within tolerance",
    stance: "hold",
    l2: [
      { name: "Products & services", value: "3 of 3", threshold: "target 3 of 3 in tolerance", status: "within" },
      { name: "Price & value", value: "3 of 3", threshold: "target 3 of 3 in tolerance", status: "within" },
      { name: "Consumer understanding", value: "2 of 3", threshold: "target 3 of 3 · letters 71% vs 80%", status: "amber" },
      { name: "Consumer support", value: "1 of 3", threshold: "target 3 of 3 · vulnerable exceptions 16.9 vs amber 14", status: "amber" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "3 Oct" },
    prior: { value: "2 of 4 outcomes amber", status: "amber" },
  },
  {
    id: "u-notify",
    source: sourceRef("REG"),
    visualKind: "pipsStatus",
    num: 12,
    name: "Regulatory notifications on time",
    tier: "obligatory",
    category: "Regulatory",
    type: "leading",
    direction: "status",
    value: NOTIFY_TEXT,
    short: NOTIFY_TEXT,
    comparator: "tolerance 0 missed",
    status: "amber",
    owner: "Head of Compliance",
    objectives: ["O3"],
    statement: "Every reportable event notified within its deadline",
    stance: "hold",
    l2: [
      { name: "Immediate clocks running", value: "2", threshold: "deadline 24 hours from 26 Oct", status: "amber" },
      { name: "Rate-error FCA notification", value: "Decided 23 Oct", threshold: "deadline: reporting period", status: "within" },
      { name: "Deadlines missed", value: "0", threshold: "tolerance 0", status: "within" },
    ],
    l3: NO_L3,
    linkage: LINKED,
    attest: { state: "attested", date: "2 Oct" },
    prior: { value: "0 missed · 0 open", status: "within" },
  },
];
for (const m of MEASURES) {
  m.objectiveId = m.objectives[0];
  const cs = CONTROLS.filter((c) => c.measureId === m.id);
  m.l3 = { count: cs.length, reds: cs.filter((c) => c.result === "not_effective").map((c) => ({ name: c.name, owner: STAFF[c.owner]?.role ?? c.owner, lastTested: c.lastTest.replace(/ 2026$/, "") })) };
}

export const measure = (id: string) => {
  const m = MEASURES.find((x) => x.id === id);
  if (!m) throw new Error(`boardStore: unknown measure ${id}`);
  return m;
};

/** High-LTV change since Q2 2025 (drawer only; the vs Q2 column shows the Q2 2026 change). */
export const hltvSinceQ2_2025 = () => Math.round((hltvNow - hltvSeries[0].value) * 10) / 10;

/** The comparison period every delta is shown with. */
export const deltaPeriod = (d: Delta) => d.since ?? "vs Q2 2026";

export function deltaText(d?: Delta): string {
  if (!d) return "no change";
  const arrow = d.value > 0 ? "▲" : "▼";
  const v = Math.abs(d.value);
  const core = d.unit === "pts" ? `${v.toFixed(d.dp ?? 1)} ${v === 1 ? "pt" : "pts"}` : d.unit === "days" ? `${v} days` : d.unit === "min" ? `${v} min` : `${v}`;
  return `${arrow} ${core} ${deltaPeriod(d)}`;
}

/** Position on one scale (0–120, share of appetite used; further right is worse). */
export function position(m: Measure): { actual?: number; amber?: number; limit: number; projection?: number } {
  if (m.id === "u-restriction") return { actual: 120, limit: 100 };
  if (m.actual === undefined || m.limit === undefined) return { limit: 100 };
  const ratio = (v: number) => (m.direction === "lowerIsWorse" ? (m.limit! / v) * 100 : (v / m.limit!) * 100);
  return {
    actual: Math.min(120, ratio(m.actual)),
    amber: m.amber !== undefined ? ratio(m.amber) : undefined,
    limit: 100,
    projection: m.projection && m.amber !== undefined ? ratio(m.amber) : undefined,
  };
}

/** Gap between amber trigger and appetite limit, as a share of the limit. */
export const bandWidth = (m: Measure) => (m.amber !== undefined && m.limit !== undefined ? Math.abs(m.limit - m.amber) / Math.abs(m.limit) : undefined);
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
export function bandMedians() {
  const of = (tier: Tier) => median(MEASURES.filter((m) => m.tier === tier).map(bandWidth).filter((x): x is number => x !== undefined));
  return { top: of("top"), emerging: of("emerging") };
}

/* ── Posture and tiers ───────────────────────────────────────────────── */

export const STATUS_ORDER: MeasureStatus[] = ["red", "amber", "unconfirmed", "projected", "within"];
export const STATUS_WORD: Record<MeasureStatus, string> = { red: "Red", amber: "Amber", unconfirmed: "Unconfirmed", projected: "Heading for amber", within: "Within" };

export function postureCounts() {
  const c = { within: 0, projected: 0, amber: 0, red: 0, unconfirmed: 0 } as Record<MeasureStatus, number>;
  for (const m of MEASURES) c[m.status] += 1;
  return c;
}

export function postureText(): string {
  const c = postureCounts();
  return `${c.within} within · ${c.projected} heading for amber · ${c.amber} amber · ${c.red} red · ${c.unconfirmed} unconfirmed`;
}

export const measuresMoved = () => MEASURES.filter((m) => m.delta && m.delta.value !== 0).length;

/** Internal grouping only (band design). On screen, metrics are grouped by Level-1 risk; zero-tolerance metrics are labelled as such. */
export const TIER_INFO: Record<Tier, { label: string; meaning: string }> = {
  top: { label: "Appetite limit", meaning: "Amber trigger and limit" },
  emerging: { label: "Appetite limit (new band)", meaning: "Wider band while evidence builds" },
  obligatory: { label: "Zero tolerance", meaning: "Regulatory requirement, no appetite for breach" },
};

export function measuresByTier() {
  const tiers: Tier[] = ["top", "emerging", "obligatory"];
  return tiers.map((tier) => ({ tier, rows: MEASURES.filter((m) => m.tier === tier).sort((a, b) => a.num - b.num) }));
}

/** Emerging risks in the register with no measure yet (not among the 12). */
export const EMERGING_UNMEASURED: { name: string; why: string; owner: string }[] = [
  { name: "Agent-initiated payments", why: "Liability and policy not set", owner: "Head of Payments (proposed)" },
  { name: "Synthetic-voice impersonation of customers", why: "Defeats voice checks at scale", owner: "Head of Fraud" },
];

/* ── Strategic objectives ────────────────────────────────────────────── */

export type ObjStatus = "on_track" | "at_risk" | "off_track";
/** "At risk" is a banned UK Board phrase (lint guardrail); the middle state reads "Under pressure". */
export const OBJ_WORD: Record<ObjStatus, string> = { on_track: "On track", at_risk: "Under pressure", off_track: "Off track" };

export const OBJECTIVE_LIST: { id: ObjId; name: string; short: string }[] = [
  { id: "O1", name: "Grow mortgage lending to £4.0bn this year", short: "Grow mortgage lending" },
  { id: "O2", name: "Grow savings membership safely", short: "Grow savings safely" },
  { id: "O3", name: "Stay safe to operate", short: "Stay safe to operate" },
  { id: "O4", name: "Good outcomes for every customer", short: "Good customer outcomes" },
];

/** Worst linked measure: Red → Off track; Amber or Unconfirmed → Under pressure; Heading for amber and Within → On track. */
export function objectiveStatus(id: ObjId): ObjStatus {
  const s = MEASURES.filter((m) => m.objectives.includes(id)).map((m) => m.status);
  if (s.includes("red")) return "off_track";
  if (s.includes("amber") || s.includes("unconfirmed")) return "at_risk";
  return "on_track";
}

/** Objective names keyed by id (kept for the business-line views). */
export const APPETITE_STATEMENTS: Record<ObjId, string> = Object.fromEntries(OBJECTIVE_LIST.map((o) => [o.id, o.name])) as Record<ObjId, string>;

export const OBJECTIVE_REASON: Record<ObjId, string> = {
  O1: "£2.9bn of £4.0bn plan; £96m high-LTV headroom",
  O2: "+£1.1bn vs +£0.8bn plan; crime checks not keeping pace",
  O3: "Restriction breach red; security finding open",
  O4: "2 of 4 Consumer Duty outcomes amber",
};

/* ── Roll-up below the 12 ────────────────────────────────────────────── */

const off = (s: MeasureStatus) => s === "red" || s === "amber" || s === "projected";
export function rollupOf(m: Measure) {
  const l2Off = m.l2.filter((x) => off(x.status)).length;
  const l2Unconf = m.l2.filter((x) => x.status === "unconfirmed").length;
  return { below: m.l2.length + m.l3.count, l2: m.l2.length, l3: m.l3.count, l2Off, l2Unconf, l3Red: m.l3.reds.length, offTrack: l2Off + m.l3.reds.length };
}
export function rollupTotals() {
  const r = MEASURES.map(rollupOf);
  const sum = (k: keyof ReturnType<typeof rollupOf>) => r.reduce((a, x) => a + x[k], 0);
  return { below: sum("below"), l2: sum("l2"), l3: sum("l3"), offTrack: sum("offTrack"), unconfirmed: sum("l2Unconf"), l3Red: sum("l3Red") };
}

/** Which Level 2 rows a persona sees (§2.2). */
export function l2Visible(m: Measure, persona: string) {
  return persona === "cro" ? m.l2 : m.l2.filter((x) => x.status !== "within");
}
export const l3Visible = (m: Measure) => m.l3.reds;

/* ── Status at the last board ────────────────────────────────────────── */

/** Status at the prior month end (31 Aug 2026); "new" for a metric added this month. */
export const statusAtLastBoard = (m: Measure): MeasureStatus | "new" => (m.isNew ? "new" : m.prior.status);
export const statusChanges = () => MEASURES.filter((m) => !m.isNew && statusAtLastBoard(m) !== m.status).map((m) => ({ id: m.id, name: m.name, from: statusAtLastBoard(m), to: m.status }));
export const newMeasures = () => MEASURES.filter((m) => m.isNew);

/* ── Tensions and policy linkage ─────────────────────────────────────── */

export type TensionState = "not_agreed" | "agreed" | "agreed_broken" | "floor";
/** The one tension list (Tensions panel and decision log read it). `decided` links to the decision log. */
export const TENSION_LIST: { id: string; a: string; b: string; state: TensionState; note: string; measureId: string; decided?: string }[] = [
  { id: "T1", a: "Savings growth target", b: "Alert queue appetite", state: "not_agreed", note: "Campaign 8 Dec adds load to a queue at amber; Board call D1", measureId: "u-capacity" },
  { id: "T2", a: "Fast digital onboarding", b: "Onboarding risk limits", state: "agreed_broken", note: "Agreed 14 Apr with 3 limits; 2 of 3 now broken. Checks before transacting are a regulatory floor", measureId: "u-restriction", decided: "14 Apr 2026" },
  { id: "T3", a: "First-time-buyer growth", b: "High-LTV limit", state: "agreed", note: "Agreed 11 Mar; review Q1 2027 (Board call D2)", measureId: "u-hltv", decided: "11 Mar 2026" },
  { id: "T4", a: "Savings campaign change freeze", b: "Critical patching", state: "not_agreed", note: "Freeze from 1 Dec delays 2 critical patches", measureId: "u-secfind" },
];

export const POLICIES = {
  total: 46,
  untracked: [
    "Onboarding policy: source-of-funds clause",
    "Agent-initiated payments (no policy)",
    "Vulnerable-customer policy: exits section",
    "Third-party AI model use",
    "Savings-pot product terms",
  ],
};
export const policiesTracked = () => POLICIES.total - POLICIES.untracked.length;

/* ── Board calls (Tighten · Hold · Loosen decisions) ───────────────────────────── */

export const FTB = { limitNow: 20, loosenTo: 22, tightenTo: 18 };
export const ftbHeadroomM = (limit: number) => Math.round(((limit - hltvNow) / 100) * 4.0 * 1000);

/** Board calls. `pill` is the one verb shown for the call everywhere. */
export const BOARD_CALLS = [
  {
    id: "D1",
    pill: "Decide",
    verb: "Restore or pace?",
    title: "Savings growth vs crime checks",
    question: "Restore crime-check capacity, or pace savings growth?",
    decider: "Board",
    due: "8 Dec",
    meeting: "Board, by written resolution before the campaign",
    measureId: "u-capacity",
    options: [
      { option: "Restore capacity, move the campaign to Feb", growth: "About £150m inflow moves to Q1", risk: "Queue below amber by about mid-Feb 2027", cost: "+13 handlers · about £0.8m a year · owner estimate", time: "about 10 weeks", recommended: true },
      { option: "Restore capacity, campaign on 8 Dec", growth: "Campaign goes ahead 8 Dec", risk: "Queue above amber until handlers arrive, about mid-Feb 2027", cost: "+13 handlers · about £0.8m a year · owner estimate", time: "about 10 weeks" },
      { option: "Pace savings growth", growth: "About £300m less inflow vs plan", risk: "Queue below amber in about 6 weeks", cost: "None", time: "about 6 weeks" },
    ],
    effects: ["Restore capacity, campaign on 8 Dec → campaign load lands before the handlers do", "Pace savings growth → savings plan missed by about £300m"],
    questions: ["Handlers arrive about 10 weeks after the decision. What happens to the queue in between?", "Why no resourcing decision since August?", "What would pacing growth cost in members?"],
  },
  {
    id: "D2",
    pill: "Loosen",
    verb: "Loosen?",
    title: "First-time-buyer high-LTV limit",
    question: "Loosen the first-time-buyer high-LTV limit to 22%?",
    decider: "Board",
    due: "15 Dec",
    meeting: "Board Risk Committee recommends on 15 Dec; Board approves",
    measureId: "u-hltv",
    options: [
      { option: `Hold ${FTB.limitNow}%`, growth: "Plan gap −£0.2bn", risk: `£${ftbHeadroomM(FTB.limitNow)}m headroom`, cost: "None", time: "—" },
      { option: `Loosen to ${FTB.loosenTo}% with income cap`, growth: "Plan met", risk: `about £${ftbHeadroomM(FTB.loosenTo)}m headroom`, cost: "Cost of risk +2 bps", time: "Q1 2027", ai: true },
      { option: `Tighten to ${FTB.tightenTo}%`, growth: "Plan gap −£0.5bn", risk: `£${ftbHeadroomM(FTB.tightenTo)}m headroom`, cost: "Cost of risk −1 bp", time: "Immediate" },
    ],
    effects: ["Loosen → arrears +0.03 pts projection", "Loosen → capital −0.1 pts projection"],
    questions: ["How do the income cap and the higher limit interact?", "What would make us tighten again, and who watches it?", "Does the projection hold if house prices fall?"],
  },
  {
    id: "D3",
    pill: "Restore",
    verb: "Restore?",
    title: "Item removed from the board pack",
    question: "Restore the vulnerable-customer item to the board pack, and on what terms?",
    decider: "Risk Committee Chair",
    due: "15 Dec",
    meeting: "Board Risk Committee, 15 Dec",
    measureId: "u-cd",
    options: [
      { option: "Restore to the agenda with a remediation owner", growth: "None", risk: "About 2 quarters to green", cost: "Owner time", time: "2 quarters", recommended: true },
      { option: "Restore with a time-limited waiver", growth: "None", risk: "Stays amber 6 months", cost: "None", time: "6 months" },
      { option: "Keep off the agenda; recalibrate the threshold", growth: "None", risk: "No customer change", cost: "Review", time: "Q1 2027" },
    ],
    effects: ["Restore with a time-limited waiver → item stays amber until the review date"],
    questions: ["Who removed this item, and on what authority?", "Why no action while it stayed amber?", "What stops an item being dropped silently?"],
  },
];
/** Who acts once the Chair decides D3: the Company Secretary restores the item; the Chief Customer Officer owns the remediation. */
export const D3_RESTORE = { restoredBy: "Company Secretary", remediationOwner: "Chief Customer Officer" };

/* ── Reportable-or-not layer ─────────────────────────────────────────── */

export const REPORTABLE_EVENTS = [
  { id: "e-r03", event: "Restriction breach", found: "26 Oct", measureId: "u-restriction", breached: true, classification: "Reportable", rule: "Pre-defined: reportable unless escalated", clock: "Immediate", decider: "Head of Compliance", forum: "Executive Risk Committee", readAcross: "Not started" as const },
  { id: "e-117", event: "Mortgage rate error, 2,300 customers", found: "15 Oct", measureId: "u-cd", breached: true, classification: "Reportable", rule: "Judgement: escalate to decider", clock: "Reporting period", decider: "Head of Compliance", forum: "Board Risk Committee", readAcross: "Done" as const },
];

export function reportingEvents() {
  return EVENTS.map((e) => {
    const rs = ROUTES.filter((r) => r.eventId === e.eventId);
    return { id: e.eventId, day: e.dayN, decided: rs.filter((r) => r.status === "decided").length, routes: rs.length };
  });
}
export const routesDecided = () => ({ decided: ROUTES.filter((r) => r.status === "decided").length, total: ROUTES.length });

/* ── Accountability ──────────────────────────────────────────────────── */

export const LINE_OF_SIGHT: Record<string, [boolean, boolean, boolean]> = {
  "Open a savings account": [false, true, false],
  "Mortgage rate change": [true, true, true],
  "Vulnerable customer support": [true, false, true],
  Payments: [false, true, false],
};
export const SMF_CERT = { next: "31 Jan 2027", smfs: 9, evidence: 6 };
export const CYBER_EXERCISES = [
  { label: "Last red-team exercise", value: "Aug 2026", note: "3 findings · 1 critical open 39 days at 30 Sep" },
  { label: "Blue-team detection", value: "7 of 9", note: "attack scenarios detected" },
  { label: "Next exercise", value: "Jan 2027", note: "red team" },
  { label: "Last board cyber session", value: "Jun 2026", note: "board" },
];
export const ATTACK_SIGNALS = [
  { label: "Bot-driven attempts", value: "▲ 3×", note: "since Q2" },
  { label: "Attempts blocked", value: "99.2%", note: "login and payment" },
  { label: "Tested rule set median (backtest)", value: "40 sec", note: "vs 12 min today" },
  { label: "Tested rule set false alerts (backtest)", value: "+6%", note: "historical data" },
];
/** Monthly median detection time (minutes) to 30 Sep, rising towards the 15-minute amber trigger. */
export const DETECTION_SERIES = [
  { label: "Apr", value: 7 },
  { label: "May", value: 8 },
  { label: "Jun", value: 8 },
  { label: "Jul", value: 9 },
  { label: "Aug", value: 11 },
  { label: "Sep", value: 12 },
];

/* ── Other canonical figures ─────────────────────────────────────────── */

const MEMBERS = CAPACITY.membersM[CAPACITY.membersM.length - 1] * 1_000_000;
const PER_HANDLER_WAS = 25_000;

export const FIG = {
  dates: { asAt: "30 Sep", dataTo: "27 Oct", evidenceTo: "26 Oct", restrictionSignOff: "8 Nov", campaign: "8 Dec", brc: "15 Dec", incidentRules: HORIZON.incidentRulesDate.replace("March", "Mar") },
  mortgages: { lentBn: 2.9, planBn: 4.0, pace: 0.75, bookBn: 17.9 },
  savings: { balancesBn: 1.1, planBn: 0.8, membersM: CAPACITY.membersM[CAPACITY.membersM.length - 1], membersGrowthPct: 31, limitsBroken: 2, limits: 3 },
  capacity: {
    handlers: handlersNow,
    perHandlerWas: PER_HANDLER_WAS,
    perHandler: Math.round(MEMBERS / handlersNow / 10) * 10,
    restoreNeeded: Math.round(MEMBERS / PER_HANDLER_WAS) - handlersNow,
    cleared: 31_600,
    alerts: 39_000,
    restoreCostM: 0.8,
  },
  credit: { above45: 9.2, above45Limit: 15, arrears: 0.42, arrearsAppetite: 1.0, arrearsQ2: 0.38, costOfRiskBps: 6, costOfRiskQ2Bps: 5 },
  liquidity: { nsfr: 117, nsfrAmber: 115, wholesale: 34, wholesaleCeiling: 40 },
  tradeoff: { agreed: "14 Apr 2026", overdueDays: 27, uplift: 6.2, upliftLimit: 5, acceptance: 1.1, acceptanceLimit: 0.8, fraudBp: 0.9, fraudLimitBp: 1.5 },
  outcomes: [
    { name: "Products & services", status: "within" as const, inTolerance: 3, measures: 3, key: "14 of 14 product reviews done", owner: "Chief Customer Officer" },
    { name: "Price & value", status: "within" as const, inTolerance: 3, measures: 3, key: "Savings rates reviewed against fair value", owner: "Head of Savings" },
    { name: "Consumer understanding", status: "amber" as const, inTolerance: 2, measures: 3, key: "Letters understood 71% · target 80%", owner: "Chief Customer Officer" },
    { name: "Consumer support", status: "amber" as const, inTolerance: 1, measures: 3, key: "Vulnerable exceptions 16.9 per 10,000 · amber at 14", owner: "Chief Customer Officer" },
  ],
  callWait: { value: "6m 40s", target: "5m" },
  letters: { pct: 71, target: 80 },
  vuln: { series: SERIES["u-vuln"].map((p) => p.value), labels: SERIES["u-vuln"].map((p) => p.label), amber: 14, red: 18, quartersAmber: 3, basis: "per 10,000 contacts" },
  complaints: { basis: "per 1,000 accounts", quarters: ["Q4 25", "Q1 26", "Q2 26", "Q3 26"], perThousand: [1.6, 1.7, 1.8, 2.1], uphold: 31, upholdQ2: 27, upheld: 118, referred: 381, themes: [{ theme: "Savings account access", share: 34 }, { theme: "Mortgage rate-change letters", share: 21 }, { theme: "App login", share: 14 }] },
  rateError: { customers: 2300, contacted: 1720, redressK: 410, due: "31 Dec" },
  restriction: {
    breaches: RESTRICTION.breachesAccounts,
    tested: RESTRICTION.tested,
    previous: RESTRICTION.previousRun.breachesAccounts,
    customers: RESTRICTION.breachesCustomers,
    exited: RESTRICTION.previouslyExited,
    untested: RESTRICTION.untested.reduce((a, u) => a + u.count, 0),
    blockFired: 1208,
    runs: [
      { label: "Jul", value: 38 },
      { label: "Aug", value: RESTRICTION.previousRun.breachesAccounts },
      { label: "Sep", value: RESTRICTION.breachesAccounts },
    ],
    clausesUnsupported: 1,
    clauses: 4,
  },
  escalation: {
    medianMonths: Number(KRI_DETAIL.latency.median.split(" ")[0]),
    issues: KRI_DETAIL.latency.n,
    notEscalated: KRI_DETAIL.latency.unescalated.length,
    unescalated: KRI_DETAIL.latency.unescalated,
    overdueChecks: 26_900,
    overdueTarget: 10_000,
    actionsClosed: 42,
    downgraded: 2,
    backlogMonths: 31,
    backlogCommitted: 12,
    extensions: 3,
    extensionLimit: 2,
    removedFromPack: 1,
  },
  culture: { speakUp: 9, speakUpQ2: 5, safe: 78, safeTarget: 80 },
  sanctions: { rules: 39, entries: 3088, weeksNoAlerts: 3, expectedPerWeek: 42 },
  monitoring: { coverage: 94.0, records: "2.4m" },
  pack: { items: PACK_ITEMS.length },
  unmapped: { launch: "Business current account launch", when: "Q1 2027", accounts: 18_000 },
};

export function consumerDuty() {
  const o = FIG.outcomes;
  const amber = o.filter((x) => x.status === "amber").length;
  const inTol = o.reduce((a, x) => a + x.inTolerance, 0);
  const total = o.reduce((a, x) => a + x.measures, 0);
  return { amber, outcomes: o.length, inTol, total, text: `${amber} of ${o.length} outcomes amber · ${inTol} of ${total} measures in tolerance` };
}

export function signOffTotals() {
  const all: SignOffMark[] = SIGNOFF_HISTORY.flatMap((o) => o.marks);
  const count = (k: SignOffMark) => all.filter((m) => m === k).length;
  return { cells: all.length, onTime: count("on_time"), late: count("late"), missing: count("missing"), early: count("early"), pending: count("pending") };
}

export const issuesFound = () => ({ ...ISSUES_FOUND, firstPct: Math.round((ISSUES_FOUND.by[0].n / ISSUES_FOUND.total) * 100) });
export const journeysWithoutOwner = () => ({ n: JOURNEYS.filter((j) => !j.riskOwner).length, of: JOURNEYS.length });

export function agentFigures(waitingDrafts: number) {
  return { agents: AGENTS.length, checksThisWeek: checksThisWeek(), findings: FINDINGS.length, drafts: waitingDrafts, queue: QUEUE.length, withoutApproval: 0, packHoursWas: 41, packHours: 9 };
}

export const mortgageHeadroomM = () => ftbHeadroomM(measure("u-hltv").limit!);
export const appetiteUsedPct = () => Math.round((measure("u-hltv").actual! / measure("u-hltv").limit!) * 100);
export const rateErrorPct = () => Math.round((FIG.rateError.contacted / FIG.rateError.customers) * 100);
export const mortgagePlanPct = () => Math.round((FIG.mortgages.lentBn / FIG.mortgages.planBn) * 100);
export const mortgagePaceGapPts = () => Math.round(FIG.mortgages.pace * 100) - mortgagePlanPct();

/* ── Attestation and owners ──────────────────────────────────────────── */

export const attestationOf = (id: string): AttestState => measure(id).attest.state;
export function attestationThisMonth() {
  const s = MEASURES.map((m) => m.attest.state);
  return { attested: s.filter((x) => x === "attested").length, due: s.filter((x) => x === "due").length, unconfirmed: s.filter((x) => x === "unconfirmed").length, total: s.length };
}
export function attestationRecord() {
  const r = signOffTotals();
  return { onTime: r.onTime, cells: r.cells, late: r.late, missing: r.missing, early: r.early };
}

/** Owners: every risk owner in the measure table, plus the Head of Compliance as reporting decider. */
const DRAFT_TARGET: Record<string, string[]> = {
  "Head of Financial Crime": ["Head of Financial Crime"],
  Treasurer: ["Treasurer"],
  "Chief Financial Officer": ["CFO"],
  "Head of Compliance": ["Head of Compliance"],
};
export const OWNER_ROLES: { role: string; targets: string[] }[] = [...new Set(MEASURES.map((m) => m.owner))].map((role) => ({ role, targets: DRAFT_TARGET[role] ?? [role] }));

export function ownerRows(openDraftIds: string[], draftTargets: Record<string, string>) {
  return OWNER_ROLES.map((o) => {
    const ms = MEASURES.filter((m) => m.owner === o.role);
    const offTrack = ms.filter((m) => m.status !== "within").length;
    const actions = openDraftIds.filter((id) => o.targets.some((x) => (draftTargets[id] ?? "").startsWith(x))).length;
    const att = ms.map((m) => m.attest.state);
    const attest: AttestState | "none" = !ms.length ? "none" : att.includes("unconfirmed") ? "unconfirmed" : att.includes("due") ? "due" : "attested";
    const worst = ms.map((m) => m.status);
    const status: MeasureStatus | "none" = !ms.length ? "none" : (["red", "unconfirmed", "amber", "projected", "within"] as MeasureStatus[]).find((s) => worst.includes(s))!;
    return { role: o.role, measures: ms, offTrack, actions, attest, status };
  });
}

export function roleOf(personId: string): string {
  const r = PEOPLE[personId]?.roleShort ?? personId;
  return r === "BRC chair" ? "Risk Committee Chair" : r === "CRO" ? "Chief Risk Officer" : r;
}

export const ENFORCEMENT_THEMES: { theme: string; source: string; measureId: string }[] = [
  { theme: "High-risk customers onboarded despite a restriction", source: "FCA final notice · 2024", measureId: "u-restriction" },
  { theme: "Financial-crime controls not scaling with growth", source: "FCA final notice · 2025", measureId: "u-capacity" },
  { theme: "Transactions not reaching monitoring", source: "Enforcement theme · notice unconfirmed", measureId: "u-screening" },
];

/* ── Dates, events and standing items ────────────────────────────────── */

/** Days from the data cut-off (27 Oct 2026) to the committee; fixed, never the browser clock. */
export function daysToCommittee(from: Date = new Date(2026, 9, 27)): number {
  const [d, mon, y] = FIRM.nextBrc.split(" ");
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const brc = Date.UTC(Number(y), months.indexOf(mon), Number(d));
  const today = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.max(0, Math.round((brc - today) / 86_400_000));
}
export const AS_AT_LABEL = "Ratings and metrics as at 30 Sep 2026 · events and actions to 27 Oct 2026";

export const SINCE_LAST_BOARD: { date: string; text: string; tag?: string; rail: "red" | "amber" | "grey"; drawer: string; ai?: boolean }[] = [
  { date: "26 Oct", text: "Restriction breach logged (Sev-1)", rail: "red", drawer: "event:e-r03" },
  { date: "15 Oct", text: "Item removed from pack flagged", rail: "amber", drawer: "removed", ai: true },
  { date: "14 Sep", text: "Bot attack on savings logins (Sev-2)", rail: "amber", drawer: "incident:INC-104" },
  { date: "22 Aug", text: "Critical security finding opened", rail: "amber", drawer: "metric:u-secfind" },
];

export function stillUnresolved() {
  return [
    { text: "Vulnerable exceptions amber", duration: `${FIG.vuln.quartersAmber} quarters`, drawer: "removed" },
    { text: "Customer-check backlog", duration: `${FIG.escalation.backlogMonths} months vs ${FIG.escalation.backlogCommitted}`, drawer: "badnews" },
    { text: "Issues not escalated", duration: `${FIG.escalation.notEscalated} issues`, drawer: "badnews" },
    { text: "Tension review", duration: `${FIG.tradeoff.overdueDays} days overdue`, drawer: "franchise:O2" },
  ];
}

export function thresholdCells(m: Measure) {
  const u = m.unit ?? "";
  if (m.direction === "status") return { amber: "—", limit: m.comparator.replace(/^appetite:? ?/, "") };
  if (m.id === "u-growth") return { amber: `< ${m.amber}${u}`, limit: `< ${m.limit}${u}` };
  return { amber: m.amber !== undefined ? `${m.amber}${u}` : "—", limit: m.limit !== undefined ? `${m.limit}${u}` : "—" };
}

export function timeToThreshold(m: Measure): string {
  if (m.status === "red") return "Past limit";
  if (m.status === "amber") return "Past amber";
  if (m.status === "unconfirmed") return "—";
  return m.projection ? m.projection.replace(/^amber /, "Amber ") : "—";
}

/* ── Consistency checks ──────────────────────────────────────────────── */

/** Cumulative mortgage lending, Jan–Sep 2026, £bn (Mortgage origination, monthly). Ends at FIG.mortgages.lentBn. */
export const MORTGAGE_YTD = [0.3, 0.62, 0.95, 1.28, 1.6, 1.93, 2.25, 2.57, 2.9];
/** Plan pace: a straight line to the £4.0bn annual plan, by month (Jan = 1). */
export const mortgagePlanAt = (month: number) => Math.round(((FIG.mortgages.planBn * month) / 12) * 100) / 100;

/** Recorded history for a measure's sparkline, or null where the store holds none before Q3 2026. */
export function historyOf(id: string): { values: number[]; span: string } | null {
  if (id === "u-hltv" || id === "u-lcr") return { values: SERIES[id].map((p) => p.value), span: "6 quarters" };
  if (id === "u-capacity") return { values: CAPACITY.queueAge.map((p) => p.value), span: "6 months" };
  if (id === "u-detect") return { values: DETECTION_SERIES.map((p) => p.value), span: "6 months" };
  return null;
}

/** Plan-pace marker for the lending-growth bullet bar (share of plan that should be lent by now). */
/** Plan-to-date marker for the lending bullet bar: 100% = on plan. */
export const planPacePct = () => 100;

/** Categorical pips for "n of m" measures: Consumer Duty outcomes and reporting routes. */
export type PipStatus = "within" | "amber" | "red" | "decided" | "pending" | "open";
export function pipsOf(m: Measure): { items: { label: string; status: PipStatus }[]; label: string } {
  if (m.id === "u-cd") {
    const items = FIG.outcomes.map((o) => ({ label: o.name, status: (o.status === "amber" ? "amber" : "within") as PipStatus }));
    return { items, label: `${items.filter((i) => i.status === "amber").length} of ${items.length} amber` };
  }
  const items = ROUTES.map((r) => ({ label: r.name, status: (r.status === "decided" ? "decided" : r.status === "undecided" ? "pending" : "open") as PipStatus }));
  return { items, label: NOTIFY_TEXT };
}

export function validateBoardStore(): string[] {
  const errs: string[] = [];
  if (MORTGAGE_YTD[MORTGAGE_YTD.length - 1] !== FIG.mortgages.lentBn) errs.push("mortgage lending to date does not end at the lent figure");
  const kinds: Record<string, VisualKind> = { "u-growth": "bullet", "u-hltv": "bullet", "u-lcr": "bullet", "u-cet1": "bullet", "u-capacity": "bullet", "u-secfind": "pips", "u-detect": "bullet", "u-climate": "bullet", "u-restriction": "zero", "u-screening": "unconfirmed", "u-cd": "pipsStatus", "u-notify": "pipsStatus" };
  for (const m of MEASURES) {
    if (!m.source || !SOURCES[m.source.id]) errs.push(`${m.id} has no source`);
    if (m.visualKind !== kinds[m.id]) errs.push(`${m.id} visualKind ${m.visualKind}, expected ${kinds[m.id]}`);
    if (m.visualKind === "bullet" && !(m.scale && m.actual !== undefined && m.amber !== undefined && m.limit !== undefined)) errs.push(`${m.id} bullet needs scale, actual, amber and limit`);
  }
  const c = postureCounts();
  if (MEASURES.length !== 12) errs.push(`expected 12 measures, found ${MEASURES.length}`);
  if (new Set(MEASURES.map((m) => m.id)).size !== 12) errs.push("duplicate measure id");
  const want = { within: 4, projected: 2, amber: 4, red: 1, unconfirmed: 1 };
  for (const [k, v] of Object.entries(want)) if (c[k as MeasureStatus] !== v) errs.push(`posture ${k} ${c[k as MeasureStatus]}, expected ${v}`);
  const r = rollupTotals();
  if (r.l2 !== 38 || r.l3 !== 44 || r.below !== 82) errs.push(`roll-up ${r.l2} + ${r.l3} = ${r.below}, expected 38 + 44 = 82`);
  if (r.offTrack !== 18) errs.push(`off track below ${r.offTrack}, expected 18`);
  if (r.unconfirmed !== 3) errs.push(`unconfirmed below ${r.unconfirmed}, expected 3`);
  const bm = bandMedians();
  if (!(bm.top <= bm.emerging)) {
    const wide = MEASURES.filter((m) => m.tier === "top" && (bandWidth(m) ?? 0) > bm.emerging).map((m) => m.id);
    errs.push(`median top-risk band ${bm.top.toFixed(3)} wider than emerging ${bm.emerging.toFixed(3)}: ${wide.join(", ")}`);
  }
  const objWant: Record<ObjId, ObjStatus> = { O1: "on_track", O2: "at_risk", O3: "off_track", O4: "at_risk" };
  for (const o of OBJECTIVE_LIST) if (objectiveStatus(o.id) !== objWant[o.id]) errs.push(`objective ${o.id} ${objectiveStatus(o.id)}, expected ${objWant[o.id]}`);
  if (!(FIG.savings.balancesBn > FIG.savings.planBn) || measure("u-capacity").status !== "amber") errs.push("O2 exception: savings must be ahead of plan with the alert queue at amber");
  const a = attestationThisMonth();
  if (a.attested !== 8 || a.due !== 3 || a.unconfirmed !== 1) errs.push(`attestation ${a.attested}/${a.due}/${a.unconfirmed}, expected 8/3/1`);
  const rd = routesDecided();
  if (rd.decided !== 1 || rd.total !== 7) errs.push(`routes ${rd.decided} of ${rd.total}, expected 1 of 7`);
  if (POLICIES.total !== 46 || policiesTracked() !== 41) errs.push(`policies ${policiesTracked()} of ${POLICIES.total}, expected 41 of 46`);
  if (statusChanges().length !== 3 || newMeasures().length !== 1) errs.push(`status changes ${statusChanges().length} · new ${newMeasures().length}, expected 3 · 1`);
  const TARGET = /target|limit|appetite|amber|tolerance|ceiling|floor|plan|required|deadline|at least/;
  for (const m of MEASURES) for (const x of m.l2) if (!TARGET.test(x.threshold)) errs.push(`${m.id} · ${x.name} has no target or limit`);
  if (CONTROLS.some((c) => !MEASURES.some((m) => m.id === c.measureId))) errs.push("a control points at an unknown metric");
  const cd = consumerDuty();
  if (cd.inTol !== 9 || cd.total !== 12 || cd.amber !== 2) errs.push("Consumer Duty must be 2 of 4 amber, 9 of 12 in tolerance");
  if (FIG.capacity.perHandler !== 30_160 || FIG.capacity.restoreNeeded !== 13) errs.push("capacity figures do not compute");
  const s = signOffTotals();
  if (s.cells !== 108) errs.push(`sign-off cells ${s.cells}, expected 108 (9 owners × 12 months)`);
  if (ISSUES_FOUND.by.reduce((x, b) => x + b.n, 0) !== ISSUES_FOUND.total) errs.push("issues found do not sum to the total");
  if (mortgageHeadroomM() !== 96) errs.push(`mortgage headroom £${mortgageHeadroomM()}m, expected £96m`);
  for (const m of MEASURES) if (m.statement.split(" ").length > 12) errs.push(`${m.id} appetite statement over 12 words`);
  return errs;
}

if (process.env.NODE_ENV === "development") {
  const errs = validateBoardStore();
  if (errs.length) {
    console.error(`boardStore validation failed:\n- ${errs.join("\n- ")}`);
    throw new Error(`boardStore validation failed:\n- ${errs.join("\n- ")}`);
  }
}
