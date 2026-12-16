/**
 * v8 alignment guard: every figure the aligned overlays write onto the shared
 * graph must agree with the v8 risk appetite metrics (data/rams.ts), the single
 * source of truth for November 2026.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RAMS, RAM_VALUES } from "./data/rams";
import mockDataV8 from "../mockDataV8";
import { RISK_DOMAINS_V4, RISK_DOMAINS_V8_BASE, DOMAIN_ACCOUNTABILITY } from "./riskDomainsV8";
import {
  ALIGNED_AML_ALERT_BACKLOG,
  ALIGNED_EDD_ON_TIME,
  ALIGNED_HIGH_RISK_OVERDUE,
  ALIGNED_KYC_BACKLOG,
  ALIGNED_LCR,
  ALIGNED_NSFR,
  ALIGNED_SAR_ON_TIME,
  ALIGNED_SCREENING_COVERAGE,
  ALIGNED_TM_SLA,
} from "./alignedRiskDomains";
import { KRI_HISTORY } from "./momentumData";
import { buildEnforcementNotices } from "./enforcementCoverage";
import { getPathToGreen } from "./pathToGreen";
import { buildMajorGaps } from "./rcsaCoverageView";
import { displayDate } from "./alignedFormat";

const NOV = 5;
const ram = (id: string) => {
  const r = RAMS.find((x) => x.id === id);
  assert.ok(r, id);
  return r;
};
/** RAM value for a month index (0 = Jun … 5 = Nov). */
function ramValue(id: string, month = NOV): number {
  const values = RAM_VALUES.filter((v) => v.ramId === id).map((v) => v.value);
  assert.equal(values.length, 6, `${id} has six monthly values`);
  return values[month];
}

type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const data = mockDataV8 as unknown as D;

describe("aligned overlays match data/rams.ts", () => {
  it("fincrime constants equal the November RAM values, limits and tolerances", () => {
    const pairs: [string, { value: number; limit: number; tolerance: number }][] = [
      ["RAM-FC-02", ALIGNED_KYC_BACKLOG],
      ["RAM-FC-03", ALIGNED_AML_ALERT_BACKLOG],
      ["RAM-FC-04", ALIGNED_TM_SLA],
      ["RAM-FC-05", ALIGNED_EDD_ON_TIME],
      ["RAM-FC-06", ALIGNED_HIGH_RISK_OVERDUE],
      ["RAM-FC-07", ALIGNED_SCREENING_COVERAGE],
      ["RAM-FC-08", ALIGNED_SAR_ON_TIME],
      ["RAM-LQ-01", ALIGNED_LCR],
      ["RAM-LQ-02", ALIGNED_NSFR],
    ];
    for (const [id, c] of pairs) {
      assert.equal(c.value, ramValue(id), `${id} value`);
      assert.equal(c.limit, ram(id).limit, `${id} limit`);
      assert.equal(c.tolerance, ram(id).tolerance, `${id} tolerance`);
    }
    assert.equal(ALIGNED_LCR.junValue, ramValue("RAM-LQ-01", 0));
    assert.equal(ALIGNED_KYC_BACKLOG.junValue, ramValue("RAM-FC-02", 0));
  });

  it("five Fraud & Financial Crime measures are outside appetite, none beyond tolerance", () => {
    const fc = RISK_DOMAINS_V4.find((d) => d.id === "fincrime");
    assert.ok(fc);
    assert.equal(fc.kris.filter((k) => k.status !== "GREEN").length, 5);
    assert.equal(fc.kris.filter((k) => k.status === "RED").length, 0);
    assert.equal(fc.status, "AMBER");
  });

  it("momentum histories end on the RAM series for the last six months", () => {
    const map: Record<string, string> = {
      "KYC Periodic Review Backlog": "RAM-FC-02",
      "AML Alert Backlog above SLA": "RAM-FC-03",
      "TM Alerts Closed in SLA": "RAM-FC-04",
      "EDD Completed on Time": "RAM-FC-05",
      "High-Risk Reviews Overdue": "RAM-FC-06",
      LCR: "RAM-LQ-01",
      NSFR: "RAM-LQ-02",
    };
    for (const [label, id] of Object.entries(map)) {
      const h = KRI_HISTORY.find((x) => x.kriLabel === label);
      assert.ok(h, label);
      const last6 = h.values.slice(-6);
      for (let m = 0; m < 6; m += 1) assert.equal(last6[m], ramValue(id, m), `${label} month ${m}`);
    }
    const base = RISK_DOMAINS_V8_BASE.find((d) => d.id === "liquidity");
    assert.equal(base?.kris.find((k) => k.label === "LCR")?.value, 148);
  });

  it("financial crime KRIs, appetite metric and SAR weeks agree with the RAMs", () => {
    const k16 = data.kris.find((k: D) => k.id === "KRI-FC-016");
    assert.equal(k16.current, 6.4);
    assert.equal(k16.currentBand, "amber");
    assert.deepEqual(k16.greenBand, [0, 5]);
    assert.deepEqual(k16.amberBand, [5, 8]);
    const k17 = data.kris.find((k: D) => k.id === "KRI-FC-017");
    const pastDue = data.eddPipelineItems.filter((i: D) => i.status === "past_due").length;
    assert.equal(k17.current, pastDue);
    assert.equal(k17.current, 5);
    assert.equal(k17.currentBand, "green");
    const app = data.riskAppetiteMetrics.find((a: D) => a.id === "APP-FC-002");
    assert.equal(app.current, 6.4);
    assert.equal(app.currentBand, "amber");
    assert.deepEqual(app.series.map((p: D) => p.value), [0, 1, 2, 3, 4, 5].map((m) => ramValue("RAM-FC-03", m)));
    const lastSar = data.sarFilingsByWeek.at(-1);
    assert.equal(lastSar.rolling4WeekFiled, 117);
    assert.equal(lastSar.rolling4WeekWithin, 116);
    assert.equal(lastSar.rolling4WeekPct, ramValue("RAM-FC-08"));
    assert.equal(lastSar.band, "green");
    assert.equal(data.amlAlertTiersByWeek.at(-1).worstBand, "amber");
  });

  it("sanctions posture is green with zero OFSI reporting breaches", () => {
    const s = data.sanctionsScreeningMetrics;
    assert.equal(ramValue("RAM-FC-01"), 0);
    assert.equal(s.reportingStatus.ofsiFreezeReports.breachCount, 0);
    assert.equal(s.reportingStatus.ofsiBlockReports.breachCount, 0);
    assert.equal(s.postureBand, "green");
    for (const u of s.listUpdates) assert.ok(u.lagHours <= u.appetiteHours, u.id);
    assert.ok(s.payments.holdTime.averageHoldHours <= s.payments.holdTime.appetiteHours);
  });

  it("one name per SMF role", () => {
    const holders = new Map(data.smfHolders.map((h: D) => [h.smfFunction, h.name]));
    for (const acc of Object.values(DOMAIN_ACCOUNTABILITY)) {
      if (!("smf" in acc) || !acc.smf || !holders.has(acc.smf)) continue;
      assert.equal(acc.holder, holders.get(acc.smf), acc.smf);
    }
    assert.equal(getPathToGreen("KYC Periodic Review Backlog")?.owner, "SMF17 · Priya Patel");
    assert.equal(getPathToGreen("EDD Completed on Time")?.riskAccept?.acceptedBy, "Priya Patel (SMF17)");
  });

  it("SMF17 quarterly attestation is one date on the record and the trail", () => {
    const smf17 = data.smfHolders.find((h: D) => h.id === "SMF17-PRIYA-PATEL");
    const att = smf17.reasonableStepsTrail.find((t: D) => t.eventType === "attestation");
    assert.equal(smf17.lastAttestationDate, "2026-10-06");
    assert.equal(att.timestamp.slice(0, 10), "2026-10-06");
  });

  it("RCSA coverage buckets and the major gaps list use one rule", () => {
    const uncovered = data.obligations.filter((o: D) => o.ocs.coverageStatus === "uncovered");
    const gaps = buildMajorGaps(data.obligations, data.smfHolders).filter((g) => g.coverage === "Uncovered");
    assert.equal(uncovered.length, gaps.length);
    assert.equal(uncovered.length, 3);
    assert.equal(data.obligations.filter((o: D) => o.ocs.coverageStatus === "fully_covered").length, 1);
    assert.equal(data.obligations.filter((o: D) => o.ocs.coverageStatus === "thinly_covered").length, 5);
  });

  it("enforcement queue: FCA notices since 5 May 2025 reaching our controls", () => {
    const notices = buildEnforcementNotices({ groupSetRequirements: data.groupSetRequirements });
    assert.deepEqual(notices.map((n) => n.id).sort(), ["uk-barclays-2025", "uk-monzo-2025", "uk-nationwide-2025"]);
  });

  it("paths to green start from the panel's current state", () => {
    for (const d of RISK_DOMAINS_V4) {
      for (const k of d.kris) {
        if (k.status === "GREEN") continue;
        const path = getPathToGreen(k.label);
        if (path) assert.equal(path.currentRag, k.status.toLowerCase(), `${d.id}/${k.label}`);
      }
    }
    assert.equal(getPathToGreen("sar-timeliness"), null);
  });

  it("formats display dates one way", () => {
    assert.equal(displayDate("2025-12-11"), "11 Dec 2025");
    assert.equal(displayDate("—"), "—");
  });
});
