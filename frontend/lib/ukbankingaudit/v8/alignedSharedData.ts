/**
 * v8 overlay that brings the shared mock graph (mockDataV6/V2, read on a
 * date-refreshed copy in mockDataV8.ts) into line with the v8 risk appetite
 * metrics in data/rams.ts — the single source of truth for November 2026
 * (as at 5 Nov 2026). Shared files are never edited; every rewrite here is on
 * the v8 copy only. alignedData.test.ts checks these figures against RAMS.
 */
import {
  ALIGNED_AML_ALERT_BACKLOG,
  ALIGNED_SAR_ON_TIME,
} from "./alignedRiskDomains";
import type { buildAmlAlertTiersByWeek } from "./mlroOperationalData";

type Band = "green" | "amber" | "red";
type SeriesPoint = { ts: string; value: number; band: string };
type KriRecord = {
  id: string;
  greenBand?: [number, number];
  amberBand?: [number, number];
  redBand?: [number, number];
  current?: number;
  currentBand?: string;
  series?: SeriesPoint[];
  [key: string]: unknown;
};

/** Band for a higher-is-worse KRI with inclusive green / amber upper bounds. */
export function higherIsWorseBand(value: number, greenMax: number, amberMax: number): Band {
  if (value <= greenMax) return "green";
  if (value <= amberMax) return "amber";
  return "red";
}

/** Band for a lower-is-worse RAM (limit / tolerance), e.g. SARs filed on time. */
export function lowerIsWorseBand(value: number, limit: number, tolerance: number): Band {
  if (value >= limit) return "green";
  if (value >= tolerance) return "amber";
  return "red";
}

// ─── AML alert backlog above SLA (RAM-FC-03) ───────────────────────────────────

/**
 * Weekly KRI-FC-016 values for the 13 weeks to 5 Nov 2026. They track the
 * RAM-FC-03 monthly series (Aug 5.1, Sep 5.4, Oct 5.9, Nov 6.4) week by week.
 */
export const KRI_FC_016_WEEKLY = [5.0, 5.1, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.8, 5.9, 6.0, 6.2, 6.4] as const;

/** RAM-FC-03 monthly series Jun–Nov 2026, dated at each month's reporting point. */
export const APP_FC_002_MONTHLY: ReadonlyArray<{ ts: string; value: number }> = [
  { ts: "2026-06-30T18:00:00.000Z", value: 4.6 },
  { ts: "2026-07-31T18:00:00.000Z", value: 4.8 },
  { ts: "2026-08-31T18:00:00.000Z", value: 5.1 },
  { ts: "2026-09-30T18:00:00.000Z", value: 5.4 },
  { ts: "2026-10-31T18:00:00.000Z", value: 5.9 },
  { ts: "2026-11-05T18:00:00.000Z", value: 6.4 },
];

function alignKriFc016(kri: KriRecord): KriRecord {
  const { limit, tolerance, value } = ALIGNED_AML_ALERT_BACKLOG;
  const series = (kri.series ?? []).map((point, i) => {
    const v = KRI_FC_016_WEEKLY[i] ?? point.value;
    return { ...point, value: v, band: higherIsWorseBand(v, limit, tolerance) };
  });
  return {
    ...kri,
    name: "AML Alert Backlog above SLA %",
    greenBand: [0, limit],
    amberBand: [limit, tolerance],
    redBand: [tolerance, 100],
    current: value,
    currentBand: higherIsWorseBand(value, limit, tolerance),
    series,
  };
}

// ─── EDD past-due (KRI-FC-017) ──────────────────────────────────────────────────

/** Weekly EDD past-due counts; the last value equals the past_due items in eddPipelineItems (5). */
export const KRI_FC_017_WEEKLY = [4, 5, 6, 7, 6, 6, 5, 5] as const;

function alignKriFc017(kri: KriRecord, pastDueCount: number): KriRecord {
  const greenMax = kri.greenBand?.[1] ?? 5;
  const amberMax = kri.amberBand?.[1] ?? 15;
  const weekly: number[] = [...KRI_FC_017_WEEKLY];
  weekly[weekly.length - 1] = pastDueCount;
  const series = (kri.series ?? []).map((point, i) => {
    const v = weekly[i] ?? point.value;
    return { ...point, value: v, band: higherIsWorseBand(v, greenMax, amberMax) };
  });
  return {
    ...kri,
    current: pastDueCount,
    currentBand: higherIsWorseBand(pastDueCount, greenMax, amberMax),
    series,
  };
}

function alignAppFc002(metric: Record<string, unknown>): Record<string, unknown> {
  const { limit, tolerance, value } = ALIGNED_AML_ALERT_BACKLOG;
  const series = APP_FC_002_MONTHLY.map((p) => ({ ...p, band: higherIsWorseBand(p.value, limit, tolerance) }));
  return {
    ...metric,
    metric: "AML Alert Backlog % above SLA",
    greenThreshold: limit,
    amberThreshold: tolerance,
    redThreshold: tolerance,
    limit,
    tolerance,
    current: value,
    currentBand: higherIsWorseBand(value, limit, tolerance),
    series,
    // Crossed the 5% limit in August (5.1%); never beyond the 8% tolerance.
    breachEvents: [{ ts: "2026-08-31T18:00:00.000Z", fromBand: "green", toBand: "amber" }],
  };
}

// ─── SAR timeliness (RAM-FC-08) ─────────────────────────────────────────────────

type SarWeek = {
  weekIndex: number;
  weekLabel: string;
  filed: number;
  withinWindow: number;
  pctOnTime: number;
  rolling4WeekFiled: number;
  rolling4WeekWithin: number;
  rolling4WeekPct: number;
  band: Band;
};

/** [filed, within window] per week, oldest first. Last 4 weeks: 116 of 117 = 99.1%. */
const SAR_WEEKS: ReadonlyArray<readonly [number, number]> = [
  [27, 27], [26, 26], [28, 28], [27, 26], [29, 29], [28, 28], [27, 27],
  [29, 28], [28, 28], [29, 29], [30, 29], [28, 28], [30, 30],
];

/**
 * v8 SAR filings by week. `band` is the rolling four-week on-time rate against
 * the RAM-FC-08 limit (98%) and tolerance (95%), the measure the widget shows.
 */
export function buildSarFilingsByWeekV8(): SarWeek[] {
  const n = SAR_WEEKS.length;
  return SAR_WEEKS.map(([filed, within], i) => {
    const window = SAR_WEEKS.slice(Math.max(0, i - 3), i + 1);
    const rFiled = window.reduce((s, w) => s + w[0], 0);
    const rWithin = window.reduce((s, w) => s + w[1], 0);
    const rPct = Math.round((rWithin / rFiled) * 1000) / 10;
    const weekIndex = n - 1 - i;
    return {
      weekIndex,
      weekLabel: weekIndex === 0 ? "This week" : `W-${weekIndex}`,
      filed,
      withinWindow: within,
      pctOnTime: Math.round((within / filed) * 1000) / 10,
      rolling4WeekFiled: rFiled,
      rolling4WeekWithin: rWithin,
      rolling4WeekPct: rPct,
      band: lowerIsWorseBand(rPct, ALIGNED_SAR_ON_TIME.limit, ALIGNED_SAR_ON_TIME.tolerance),
    };
  });
}

// ─── SM&CR holders ──────────────────────────────────────────────────────────────

type TrailEvent = { timestamp: string; eventType: string; label: string; evidenceId: string | null };
type SmfHolder = { id: string; reasonableStepsTrail?: TrailEvent[]; lastAttestationDate?: string; [k: string]: unknown };

/**
 * One quarterly attestation date per SMF: the trail's attestation event must be
 * the SoR panel's "last quarterly attestation". SMF17: 6 Oct 2026.
 */
function alignSmfHolder(holder: SmfHolder): SmfHolder {
  if (holder.id !== "SMF17-PRIYA-PATEL" || !holder.lastAttestationDate) return holder;
  const attestationTs = `${holder.lastAttestationDate}T18:00:00.000Z`;
  const trail = (holder.reasonableStepsTrail ?? [])
    .map((event) =>
      event.eventType === "attestation" && event.label.startsWith("Quarterly attestation")
        ? { ...event, timestamp: attestationTs }
        : event,
    )
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return { ...holder, reasonableStepsTrail: trail };
}

// ─── AI insights / issues / obligations ─────────────────────────────────────────

type Insight = { id: string; title?: string; summary?: string; [k: string]: unknown };

const INSIGHT_REWRITES: Record<string, Partial<Insight>> = {
  "AI-INS-001": {
    summary:
      "Backlog growth over the last 3 weeks is 2.4× the 3-year seasonal envelope for this period. AML alerts above SLA are 6.4% in November, above the 5% limit and within the 8% tolerance, up every month since June (4.6%). Rule-based projection, not a prediction: at the recent pace of about 0.5 points a month the measure would reach the 8% tolerance in early 2027.",
  },
  "AI-INS-003": {
    title: "Week of 1 Nov 2026: Risk exposure rose 6 points",
    summary:
      "Enterprise RES rose from 58 to 64 (amber). Concentrated in Financial Crime (▲9, driven by AML alerts above SLA rising to 6.4% against a 5% limit) and Model Risk (▲8, driven by 5 re-validations now past due). Wire and Credit domains stable. No changes in Cyber or Compliance & Conduct.",
  },
};

const ISSUE_REWRITES: Record<string, string> = {
  "11 EDD cases past due >10 BD; pattern aligned with AML capacity stress. Workflow re-prioritisation underway but capacity remains the constraint.":
    "EDD cases past due >10 BD peaked at 7 in early October; 5 past due at 5 Nov 2026, within the appetite of 5, after workflow re-prioritisation. Capacity remains the constraint.",
};

type Obligation = { linkedControlIds?: string[]; ocs?: { coverageStatus?: string; [k: string]: unknown }; [k: string]: unknown };

/** One rule for coverage: no mapped control = Uncovered (matches the RCSA major gaps tracker). */
export function coverageStatusFor(obligation: Obligation): string | undefined {
  const count = (obligation.linkedControlIds ?? []).length;
  if (count === 0) return "uncovered";
  return obligation.ocs?.coverageStatus;
}

// ─── Entry point ───────────────────────────────────────────────────────────────

type SharedGraph = Record<string, unknown> & {
  kris?: KriRecord[];
  riskAppetiteMetrics?: Record<string, unknown>[];
  amlAlertsByWeek?: Parameters<typeof buildAmlAlertTiersByWeek>[0];
  eddPipelineItems?: { status?: string }[];
  smfHolders?: SmfHolder[];
  aiInsights?: Insight[];
  issues?: { description?: string }[];
  obligations?: Obligation[];
};

/** Rewrite the v8 copy of the shared graph so it agrees with the v8 RAMs. Pure. */
export function alignSharedGraph<T>(input: T): T {
  const data = input as unknown as SharedGraph;
  const pastDue = (data.eddPipelineItems ?? []).filter((it) => it.status === "past_due").length;
  return {
    ...data,
    kris: (data.kris ?? []).map((k) => {
      if (k.id === "KRI-FC-016") return alignKriFc016(k);
      if (k.id === "KRI-FC-017") return alignKriFc017(k, pastDue);
      return k;
    }),
    riskAppetiteMetrics: (data.riskAppetiteMetrics ?? []).map((m) =>
      m.id === "APP-FC-002" ? alignAppFc002(m) : m,
    ),
    // Week bands follow the weekly % above SLA (KRI-FC-016 vs the RAM-FC-03 limit / tolerance).
    amlAlertsByWeek: (data.amlAlertsByWeek ?? []).map((w, i, all) => {
      const v = KRI_FC_016_WEEKLY[KRI_FC_016_WEEKLY.length - all.length + i];
      return v == null
        ? w
        : { ...w, band: higherIsWorseBand(v, ALIGNED_AML_ALERT_BACKLOG.limit, ALIGNED_AML_ALERT_BACKLOG.tolerance) };
    }),
    sarFilingsByWeek: buildSarFilingsByWeekV8(),
    smfHolders: (data.smfHolders ?? []).map(alignSmfHolder),
    aiInsights: (data.aiInsights ?? []).map((ins) =>
      INSIGHT_REWRITES[ins.id] ? { ...ins, ...INSIGHT_REWRITES[ins.id] } : ins,
    ),
    issues: (data.issues ?? []).map((iss) =>
      iss.description && ISSUE_REWRITES[iss.description] ? { ...iss, description: ISSUE_REWRITES[iss.description] } : iss,
    ),
    obligations: (data.obligations ?? []).map((o) =>
      o.ocs ? { ...o, ocs: { ...o.ocs, coverageStatus: coverageStatusFor(o) } } : o,
    ),
  } as unknown as T;
}
