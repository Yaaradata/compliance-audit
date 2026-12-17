import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { buildCategoryTile } from "./boardView";
import { categoryRuleText, severityLabel } from "./config";
import { buildCroReport } from "./croReportView";
import { getRiskState, resetFirmSettings, resetRiskStore, setFirmSettings } from "./riskStore";

afterEach(() => resetRiskStore());

const RENAMED = { P1: 1, P2: 2, P3: 3 } as const;

describe("incident severity names in Firm configuration", () => {
  it("starts with the approved names", () => {
    const { data } = getRiskState();
    assert.deepEqual([1, 2, 3].map((l) => severityLabel(l as 1 | 2 | 3, data.config)), ["Sev-1", "Sev-2", "Sev-3"]);
    assert.equal(data.incidents.find((i) => i.level === 1)?.severity, "Sev-1");
  });

  it("renames every incident, the rule text, the tile reason and the CRO Report", () => {
    setFirmSettings({ severityLabels: { ...RENAMED } }, "2026-11-05T10:00:00Z");
    const { data } = getRiskState();
    assert.ok(data.incidents.every((i) => i.severity === `P${i.level}`));
    assert.match(categoryRuleText(data.config), /a P1 incident is open/);
    assert.match(categoryRuleText(data.config), /a P2 incident is open/);
    assert.match(buildCategoryTile("cyber", data.config.currentPeriod, data).why ?? "", /1 open P1 incident/);
    const report = buildCroReport(data.config.currentPeriod, data);
    assert.ok(report.incidents.every((row) => /^P[12]$/.test(row.severity)));
    assert.match(JSON.stringify(report), /1 P1 · 2 P2/);
  });

  it("keeps the ratings: only the names change", () => {
    const before = getRiskState().data;
    const redBefore = buildCategoryTile("cyber", before.config.currentPeriod, before).colour;
    setFirmSettings({ severityLabels: { ...RENAMED } });
    const after = getRiskState().data;
    assert.equal(redBefore, "red");
    assert.equal(buildCategoryTile("cyber", after.config.currentPeriod, after).colour, redBefore);
  });

  it("logs the change on the CRO's Reasonable Steps trail", () => {
    setFirmSettings({ severityLabels: { ...RENAMED } }, "2026-11-05T10:00:00Z");
    const [event] = getRiskState().trail;
    assert.deepEqual([event.smf, event.eventType, event.evidenceId], ["SMF4", "decision", "FIRM-CONFIG"]);
    assert.equal(event.label, "Incident severity names set to P1 (level 1), P2 (level 2), P3 (level 3)");
  });

  it("Reset to approved restores the names everywhere and logs the reset", () => {
    setFirmSettings({ severityLabels: { ...RENAMED }, amberThreshold: 90, redThreshold: 80 });
    resetFirmSettings("2026-11-05T11:00:00Z");
    const { data, trail } = getRiskState();
    assert.equal(severityLabel(1, data.config), "Sev-1");
    assert.ok(data.incidents.every((i) => i.severity === `Sev-${i.level}`));
    assert.equal(data.config.categoryRatingRule.amberThreshold, 95);
    assert.equal(data.config.categoryRatingRule.redThreshold, 85);
    assert.equal(trail[0].label, "Firm configuration reset to the approved settings");
  });

  it("does not log anything when nothing changed", () => {
    resetFirmSettings();
    assert.equal(getRiskState().trail.length, 0);
  });
});
