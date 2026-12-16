/**
 * UK Board v2 — board risk profile view-models. Every rating, count, trend, date state and
 * "red because…" line on the Overview, the drawers and the committee pack is computed here from the
 * registers (registers.ts) and the metric store (boardStore.ts), so no two tabs can disagree.
 * Run the checks: npx tsx --test lib/ukboard/v2/riskProfile.test.ts
 */
import { BOARD_CALLS, FIG, MEASURES, measure, type Measure, type MeasureStatus } from "./boardStore";
import {
  AS_AT,
  CONTROLS,
  DATA_TO,
  HORIZON_ITEMS,
  INCIDENTS,
  LEVEL1,
  PATHS,
  PEOPLE,
  PRIOR_AS_AT,
  PRIOR_MONTH,
  ROLE_TO_PERSON,
  RULES,
  type Control,
  type ControlResult,
  type HorizonCat,
  type Incident,
  type L1Id,
  type Level1Risk,
  type PathToGreen,
  type Rag,
} from "./registers";

/* ── Dates ───────────────────────────────────────────────────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "30 Sep 2026", "8 Nov" (2026), "Jul 2027", "Jul–Sep 2026" (last month) → UTC ms. */
export function parseDate(s: string): number {
  const parts = s.replace(/^.*–/, "").trim().split(/\s+/);
  const year = /^\d{4}$/.test(parts[parts.length - 1]) ? Number(parts[parts.length - 1]) : 2026;
  const mi = MONTHS.indexOf((parts.find((p) => MONTHS.includes(p.slice(0, 3))) ?? "Jan").slice(0, 3));
  const day = /^\d+$/.test(parts[0]) ? Number(parts[0]) : 1;
  return Date.UTC(year, mi, day);
}
export const shortDate = (s: string) => s.replace(/ 2026$/, "");
const DAY = 86_400_000;
export const daysBetween = (from: string, to: string) => Math.round((parseDate(to) - parseDate(from)) / DAY);

export type DueState = "overdue" | "due_today" | "due" | "done";
/** Due state against the data cut-off (27 Oct 2026). Past dates are never shown as "due". */
export function dueState(date: string, done = false): DueState {
  if (done) return "done";
  const d = parseDate(date) - parseDate(DATA_TO);
  return d < 0 ? "overdue" : d === 0 ? "due_today" : "due";
}
export const DUE_WORD: Record<DueState, string> = { overdue: "Overdue", due_today: "Due today", due: "Due", done: "Done" };

/* ── People ──────────────────────────────────────────────────────────── */

export const person = (id: string) => PEOPLE[id] ?? PEOPLE[ROLE_TO_PERSON[id] ?? ""];
/** "Tom Ashby · Head of Financial Crime (MLRO), SMF17". */
export function personLabel(idOrRole: string): string {
  const p = person(idOrRole);
  if (!p) return idOrRole;
  return `${p.name} · ${p.role}${p.smf ? `, ${p.smf}` : ""}`;
}
/** "T. Ashby, SMF17" for tables. */
export function personShort(idOrRole: string): string {
  const p = person(idOrRole);
  if (!p) return idOrRole;
  const [first, ...rest] = p.name.split(" ");
  return `${first[0]}. ${rest.join(" ")}${p.smf ? `, ${p.smf}` : ""}`;
}
export const lineOf = (idOrRole: string) => person(idOrRole)?.line ?? "";

/* ── Controls ────────────────────────────────────────────────────────── */

const FREQ_DAYS: Record<Control["frequency"], number> = { Daily: 1, Weekly: 7, Monthly: 30, Quarterly: 91, Annual: 365 };
export function nextTest(c: Control): string {
  const t = new Date(parseDate(c.lastTest) + FREQ_DAYS[c.frequency] * DAY);
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
}
/** Test overdue at the month end (30 Sep 2026). */
export const testOverdue = (c: Control) => parseDate(nextTest(c)) < parseDate(AS_AT);
/** Current result: a not-effective result stands; an effective or partial result with an overdue test is unconfirmed. */
export const controlResult = (c: Control): ControlResult => (c.result === "not_effective" ? c.result : testOverdue(c) ? "not_tested" : c.result);
export const RESULT_WORD: Record<ControlResult, string> = { effective: "Effective", partial: "Partially effective", not_effective: "Not effective", not_tested: "Not tested" };
export const RESULT_RAG: Record<ControlResult, Rag | "grey"> = { effective: "green", partial: "amber", not_effective: "red", not_tested: "grey" };

export interface ControlStats {
  critical: number;
  effective: number;
  partial: number;
  notEffective: number;
  notTested: number;
  pct: number;
}
function statsOf(cs: Control[], period: "now" | "prior"): ControlStats {
  const crit = cs.filter((c) => c.tier === "critical");
  const r = crit.map((c) => (period === "now" ? controlResult(c) : c.prior));
  const n = (k: ControlResult) => r.filter((x) => x === k).length;
  return { critical: crit.length, effective: n("effective"), partial: n("partial"), notEffective: n("not_effective"), notTested: n("not_tested"), pct: crit.length ? Math.round((n("effective") / crit.length) * 100) : 100 };
}
export const controlsOf = (l1: L1Id) => CONTROLS.filter((c) => c.l1 === l1);
export const criticalStats = (l1?: L1Id, period: "now" | "prior" = "now") => statsOf(l1 ? controlsOf(l1) : CONTROLS, period);

/** Counts by tier × result (Effective · Partially · Not effective · Not tested). */
export function controlTiering() {
  const of = (tier: Control["tier"]) => {
    const cs = CONTROLS.filter((c) => c.tier === tier).map(controlResult);
    const n = (k: ControlResult) => cs.filter((x) => x === k).length;
    return { total: cs.length, effective: n("effective"), partial: n("partial"), notEffective: n("not_effective"), notTested: n("not_tested") };
  };
  return { critical: of("critical"), secondary: of("secondary") };
}

/** Every control not fully effective (one list), worst first, with frequency and overdue flag. */
export function failedControls() {
  const rank: Record<ControlResult, number> = { not_effective: 0, not_tested: 1, partial: 2, effective: 3 };
  return CONTROLS.filter((c) => controlResult(c) !== "effective")
    .map((c) => ({ ...c, now: controlResult(c), overdue: testOverdue(c), next: nextTest(c), path: pathsFor({ controlId: c.id })[0] }))
    .sort((a, b) => rank[a.now] - rank[b.now] || Number(b.tier === "critical") - Number(a.tier === "critical"));
}

/** Controls whose result changed since 31 Aug, with the reason. */
export function controlChanges() {
  return CONTROLS.filter((c) => controlResult(c) !== c.prior).map((c) => ({ ...c, now: controlResult(c), worse: rankOf(controlResult(c)) > rankOf(c.prior) }));
}
const rankOf = (r: ControlResult) => ({ effective: 0, partial: 1, not_tested: 2, not_effective: 3 })[r];

/* ── Incidents ───────────────────────────────────────────────────────── */

export const incidentsOf = (l1: L1Id) => INCIDENTS.filter((i) => i.l1 === l1);
/** Board view shows Sev-1 and Sev-2 only. */
export const boardIncidents = () => INCIDENTS.filter((i) => i.severity <= 2).sort((a, b) => a.severity - b.severity || parseDate(b.logged) - parseDate(a.logged));
export function severityCounts() {
  return ([1, 2, 3, 4] as const).map((s) => ({ severity: s, total: INCIDENTS.filter((i) => i.severity === s).length, open: INCIDENTS.filter((i) => i.severity === s && i.status === "open").length }));
}
const openAt = (i: Incident, period: "now" | "prior") => (period === "now" ? i.status === "open" : parseDate(i.logged) <= parseDate(PRIOR_AS_AT));

/* ── Level-1 rating (the configured rule) ────────────────────────────── */

export const RAG_WORD: Record<Rag, string> = { red: "RED", amber: "AMBER", green: "GREEN" };
const RAG_RANK: Record<Rag, number> = { green: 0, amber: 1, red: 2 };
const worst = (xs: Rag[]): Rag => xs.reduce<Rag>((w, x) => (RAG_RANK[x] > RAG_RANK[w] ? x : w), "green");

export function metricRag(s: MeasureStatus | "new"): Rag {
  return s === "red" ? "red" : s === "amber" || s === "unconfirmed" ? "amber" : "green";
}

/** Short metric names (at most four words) for tables and driver lines. */
export const METRIC_SHORT: Record<string, string> = {
  "u-growth": "Lending vs plan",
  "u-hltv": "High-LTV share",
  "u-lcr": "LCR",
  "u-cet1": "CET1",
  "u-capacity": "Alert queue age",
  "u-secfind": "Critical security findings",
  "u-detect": "Attack detection time",
  "u-climate": "EPC F–G lending",
  "u-restriction": "Restriction breaches",
  "u-screening": "Screening coverage",
  "u-cd": "Consumer Duty outcomes",
  "u-notify": "Notifications on time",
};
export const metricShort = (id: string) => METRIC_SHORT[id] ?? measure(id).name;

export interface L1Assessment {
  rating: Rag;
  metric: Rag;
  control: Rag;
  incident: Rag;
  /** Appetite metrics by G/A/R (heading for amber counts green and is flagged). */
  counts: { green: number; amber: number; red: number };
  controls: ControlStats;
  sev12Open: number;
  drivers: string[];
}

export function assess(r: Level1Risk, period: "now" | "prior" = "now"): L1Assessment {
  const ms = r.measureIds.map(measure);
  const st = (m: Measure) => (period === "now" ? m.status : m.prior.status);
  const live = ms.filter((m) => st(m) !== "new");
  const rags = live.map((m) => metricRag(st(m)));
  const counts = { green: rags.filter((x) => x === "green").length, amber: rags.filter((x) => x === "amber").length, red: rags.filter((x) => x === "red").length };
  const metric = worst(rags);
  const cs = statsOf(controlsOf(r.id), period);
  const control: Rag = cs.notEffective >= RULES.controlRedAt ? "red" : cs.effective < cs.critical ? "amber" : "green";
  const inc = incidentsOf(r.id).filter((i) => openAt(i, period));
  const incident: Rag = inc.some((i) => i.severity === 1) ? "red" : inc.some((i) => i.severity === 2) ? "amber" : "green";
  const rating = worst([metric, control, incident]);
  const drivers: string[] = [];
  for (const m of live) {
    const s = st(m);
    if (s === "red") drivers.push(`${metricShort(m.id)} red: ${period === "now" ? m.short ?? m.value : m.prior.value}, ${m.comparator}`);
    else if (s === "amber") drivers.push(`${metricShort(m.id)} amber: ${period === "now" ? m.short ?? m.value : m.prior.value}, ${m.comparator}`);
    else if (s === "unconfirmed") drivers.push(`${metricShort(m.id)} unconfirmed by its owner`);
  }
  if (cs.notEffective) drivers.push(`${cs.notEffective} of ${cs.critical} critical controls not effective`);
  if (cs.partial || cs.notTested) drivers.push([cs.partial ? `${cs.partial} partially effective` : "", cs.notTested ? `${cs.notTested} not tested` : ""].filter(Boolean).join(", ") + ` (critical, of ${cs.critical})`);
  for (const i of inc.filter((x) => x.severity <= 2)) drivers.push(`Sev-${i.severity} incident open: ${i.title.split(":")[0]}`);
  if (!drivers.length) {
    const heading = live.filter((m) => st(m) === "projected");
    drivers.push(heading.length ? `${heading.map((m) => metricShort(m.id)).join(", ")} heading for amber; controls effective` : "Metrics within appetite; critical controls effective");
  }
  return { rating, metric, control, incident, counts, controls: cs, sev12Open: inc.filter((i) => i.severity <= 2).length, drivers };
}

export type Trend = "worse" | "better" | "same";
export const TREND_MARK: Record<Trend, string> = { worse: "▼", better: "▲", same: "▬" };
export const TREND_WORD: Record<Trend, string> = { worse: "Worse", better: "Better", same: "Same" };
const trendOf = (now: Rag, prior: Rag): Trend => (RAG_RANK[now] > RAG_RANK[prior] ? "worse" : RAG_RANK[now] < RAG_RANK[prior] ? "better" : "same");

export interface L1Row {
  risk: Level1Risk;
  now: L1Assessment;
  prior: L1Assessment;
  trend: Trend;
  /** One line: "RED because …". */
  why: string;
  paths: PathToGreen[];
  /** Latest return-to-green date across the risk's paths, if not green. */
  greenBy?: string;
}

export function l1Row(r: Level1Risk): L1Row {
  const now = assess(r, "now");
  const prior = assess(r, "prior");
  const paths = pathsFor({ l1: r.id });
  const greenBy = now.rating === "green" ? undefined : paths.map((p) => p.greenBy).sort((a, b) => parseDate(b) - parseDate(a))[0];
  return { risk: r, now, prior, trend: trendOf(now.rating, prior.rating), why: `${RAG_WORD[now.rating]} because ${now.drivers.slice(0, 2).join("; ")}`, paths, greenBy };
}

/** Level-1 rows, worst first, then those that got worse. */
export function l1Rows(): L1Row[] {
  const order: Record<Trend, number> = { worse: 0, same: 1, better: 2 };
  return LEVEL1.map(l1Row).sort((a, b) => RAG_RANK[b.now.rating] - RAG_RANK[a.now.rating] || order[a.trend] - order[b.trend]);
}
export const l1ById = (id: L1Id) => LEVEL1.find((r) => r.id === id)!;
export const l1OfMeasure = (measureId: string) => LEVEL1.find((r) => r.measureIds.includes(measureId))!;

/* ── Firm posture (the configured aggregation rule) ──────────────────── */

export interface FirmPosture {
  rating: Rag;
  red: L1Row[];
  amber: L1Row[];
  green: L1Row[];
  /** The rule line that produced the rating. */
  rule: string;
}
function firmFrom(rows: L1Row[], pick: (r: L1Row) => Rag): FirmPosture {
  const red = rows.filter((r) => pick(r) === "red");
  const amber = rows.filter((r) => pick(r) === "amber");
  const green = rows.filter((r) => pick(r) === "green");
  const rating: Rag = red.length >= RULES.firmRedAt ? "red" : red.length >= 1 || amber.length >= RULES.firmAmberAt ? "amber" : "green";
  const rule = rating === "red" ? RULES.firmText[0] : rating === "amber" ? RULES.firmText[1] : RULES.firmText[2];
  return { rating, red, amber, green, rule };
}
export const firmPosture = () => firmFrom(l1Rows(), (r) => r.now.rating);
export const firmPostureAt = (period: "now" | "prior") => firmFrom(l1Rows(), (r) => (period === "now" ? r.now.rating : r.prior.rating));

/** "AMBER · was AMBER in Aug", plus the driver line and what would turn it red. */
export function firmTrend() {
  const now = firmPostureAt("now");
  const prior = firmPostureAt("prior");
  const trend = trendOf(now.rating, prior.rating);
  const drivenBy = [...now.red.map((r) => `${r.risk.name} RED`), ...now.amber.map((r) => `${r.risk.name}`)];
  const redNeeded = RULES.firmRedAt - now.red.length;
  const nearest = now.amber.filter((r) => r.now.controls.notEffective >= 1).map((r) => r.risk.name);
  return {
    now,
    prior,
    trend,
    was: `was ${RAG_WORD[prior.rating]} in ${PRIOR_MONTH}`,
    counts: `${now.red.length} RED (was ${prior.red.length}) · ${now.amber.length} AMBER (was ${prior.amber.length}) · ${now.green.length} GREEN (was ${prior.green.length})`,
    drivenBy: `${now.red.map((r) => `${r.risk.name} RED`).join(", ")}${now.amber.length ? `; ${now.amber.length} AMBER: ${now.amber.map((r) => r.risk.name).join(", ")}` : ""}`,
    drivenList: drivenBy,
    turnsRed: redNeeded > 0 ? `Turns RED if ${redNeeded === 1 ? "one more Level-1 risk goes" : `${redNeeded} more Level-1 risks go`} RED${nearest.length ? ` (closest: ${nearest.slice(0, 2).join(", ")}, each with a failed critical control)` : ""}` : "RED now",
  };
}

/* ── Paths to green ──────────────────────────────────────────────────── */

export function pathsFor(q: { l1?: L1Id; measureId?: string; controlId?: string; incidentId?: string }): PathToGreen[] {
  return PATHS.filter(
    (p) => (q.l1 && p.l1 === q.l1) || (q.measureId && p.measureIds.includes(q.measureId)) || (q.controlId && p.controlIds.includes(q.controlId)) || (q.incidentId && p.incidentIds.includes(q.incidentId)),
  );
}
export const OUTCOME_WORD = { accepted: "Accepted", rejected: "Rejected", pending: "Pending" } as const;
/** Committee outcome as of the data cut-off: a "pending" date already passed reads as overdue. */
export const committeeState = (p: PathToGreen) => (p.committee.outcome !== "pending" ? OUTCOME_WORD[p.committee.outcome] : dueState(p.committee.date) === "overdue" ? "Overdue" : `Due ${shortDate(p.committee.date)}`);

/* ── Red spotlight ───────────────────────────────────────────────────── */

export type SpotKind = "Level-1 risk" | "Appetite metric" | "Critical control" | "Incident";
export interface SpotRow {
  key: string;
  kind: SpotKind;
  item: string;
  position: string;
  cause: string;
  owner: string;
  greenBy: string;
  secondLine: string;
  committee: string;
  drawer: string;
  path?: PathToGreen;
}

/** Everything red this period: Level-1 risks, appetite metrics, critical controls and Sev-1 incidents. */
export function spotlight(): SpotRow[] {
  const rows: SpotRow[] = [];
  const fromPath = (p?: PathToGreen) => ({
    cause: p?.cause ?? "—",
    owner: p ? personShort(p.owner) : "—",
    greenBy: p ? shortDate(p.greenBy) : "Not set",
    secondLine: p ? `${p.secondLine.view === "agree" ? "Agrees" : "Challenges"} · ${personShort(p.secondLine.by)}` : "—",
    committee: p ? `${p.committee.forum} · ${committeeState(p)}` : "—",
    path: p,
  });
  for (const r of l1Rows().filter((x) => x.now.rating === "red")) {
    const p = r.paths[0];
    rows.push({ key: `l1:${r.risk.id}`, kind: "Level-1 risk", item: r.risk.name, position: `RED · ${r.trend === "same" ? `was ${RAG_WORD[r.prior.rating]}` : `${TREND_MARK[r.trend]} from ${RAG_WORD[r.prior.rating]}`}`, drawer: `l1:${r.risk.id}`, ...fromPath(p), cause: r.now.drivers.slice(0, 2).join("; "), greenBy: r.greenBy ? shortDate(r.greenBy) : "Not set" });
  }
  for (const m of MEASURES.filter((x) => x.status === "red")) rows.push({ key: `m:${m.id}`, kind: "Appetite metric", item: metricShort(m.id), position: `${m.short ?? m.value} · ${m.comparator}`, drawer: `metric:${m.id}`, ...fromPath(pathsFor({ measureId: m.id })[0]) });
  for (const i of INCIDENTS.filter((x) => x.severity === 1 && x.status === "open")) rows.push({ key: `i:${i.id}`, kind: "Incident", item: `${i.id} · ${i.title.split(":")[0]}`, position: `Sev-1 · logged ${shortDate(i.logged)}`, drawer: `incident:${i.id}`, ...fromPath(pathsFor({ incidentId: i.id })[0]) });
  for (const c of CONTROLS.filter((x) => x.tier === "critical" && controlResult(x) === "not_effective"))
    rows.push({ key: `c:${c.id}`, kind: "Critical control", item: c.name, position: `Not effective · tested ${shortDate(c.lastTest)}${testOverdue(c) ? " · test overdue" : ""}`, drawer: `control:${c.id}`, ...fromPath(pathsFor({ controlId: c.id })[0]), cause: c.note ?? "—" });
  return rows;
}

/* ── Committee agenda and pack ───────────────────────────────────────── */

export const BRC_DATE = "15 Dec 2026";

/** The 15 Dec Board Risk Committee agenda: every call due 15 Dec, then each red item with its action. */
export function brcAgenda() {
  const calls = BOARD_CALLS.map((c) => ({
    key: `call:${c.id}`,
    kind: c.due === "15 Dec" ? (c.decider === "Board" ? "Recommend to Board" : "Decide") : "Note the Board's decision",
    title: c.question,
    who: c.decider === "Board" ? (c.due === "15 Dec" ? "Committee recommends; Board approves" : `Board, ${c.due}`) : `${c.decider}, ${c.due}`,
    callId: c.id,
  }));
  const reds = spotlight()
    .filter((r) => r.kind === "Appetite metric")
    .map((r) => ({ key: r.key, kind: "Approve path to green", title: `${r.item}: ${r.path?.action ?? "path to be set"}`, who: `${r.owner} · back to green ${r.greenBy}`, callId: undefined as string | undefined }));
  return [...calls.filter((c) => c.kind !== "Note the Board's decision"), ...reds, ...calls.filter((c) => c.kind === "Note the Board's decision")];
}

/** Cyrille's five-page committee pack, in his order, with what each page holds. */
export function committeePack() {
  const f = firmTrend();
  const rows = l1Rows();
  const offMetrics = MEASURES.filter((m) => m.status === "red" || m.status === "amber" || m.status === "unconfirmed");
  const t = controlTiering();
  const inc = boardIncidents();
  return [
    { n: 1, title: "Summary", line: `Firm ${RAG_WORD[f.now.rating]}, ${f.was} · ${BOARD_CALLS.length} board calls` },
    { n: 2, title: "Risk profile", line: `${rows.length} Level-1 risks: ${f.counts}` },
    { n: 3, title: "Red and amber appetite metrics", line: `${offMetrics.length} metrics, each with a path to green` },
    { n: 4, title: "Controls and incidents", line: `${t.critical.effective} of ${t.critical.total} critical controls effective · ${inc.length} Sev-1/2 incidents` },
    { n: 5, title: "Horizon scanning", line: `${HORIZON_ITEMS.length} items: regulatory, industry, competition, emerging` },
  ];
}

/** Appetite metrics grouped by Level-1 risk, in profile order (worst risk first). */
export function measuresByL1(filter: (m: Measure) => boolean = () => true) {
  return l1Rows()
    .map((r) => ({ risk: r.risk, rating: r.now.rating, rows: r.risk.measureIds.map(measure).filter(filter) }))
    .filter((g) => g.rows.length);
}

/* ── Horizon ─────────────────────────────────────────────────────────── */

export const horizonBy = (cat: HorizonCat) => HORIZON_ITEMS.filter((h) => h.cat === cat);

/* ── Re-exports for components ───────────────────────────────────────── */

export { AS_AT, DATA_TO, PRIOR_AS_AT, PRIOR_MONTH, FIG };
