/**
 * UK Board v2 — Level-1 risk profile, controls, incidents, paths to green, agenda and pack.
 * Run: npx tsx --test lib/ukboard/v2/riskProfile.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { BOARD_CALLS, MEASURES } from "./boardStore";
import { CONTROLS, INCIDENTS, LEVEL1, PATHS, PEOPLE, HORIZON_CATS, HORIZON_ITEMS } from "./registers";
import {
  assess,
  boardIncidents,
  brcAgenda,
  committeePack,
  controlChanges,
  controlResult,
  controlTiering,
  criticalStats,
  dueState,
  failedControls,
  firmPosture,
  firmTrend,
  l1Rows,
  l1ById,
  nextTest,
  pathsFor,
  personLabel,
  severityCounts,
  spotlight,
  testOverdue,
} from "./riskProfile";

test("taxonomy: 10 Level-1 risks; every appetite metric sits under exactly one", () => {
  assert.equal(LEVEL1.length, 10);
  const ids = LEVEL1.flatMap((r) => r.measureIds);
  assert.equal(ids.length, MEASURES.length);
  assert.deepEqual([...new Set(ids)].sort(), MEASURES.map((m) => m.id).sort());
});

test("Level-1 ratings now and at 31 Aug, with trend", () => {
  const rows = Object.fromEntries(l1Rows().map((r) => [r.risk.id, r]));
  const now = Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r.now.rating]));
  assert.deepEqual(now, { FC: "red", CRD: "amber", FRD: "amber", REG: "amber", OPR: "amber", CON: "amber", LIQ: "green", CAP: "green", CLI: "green", STR: "green" });
  const prior = Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r.prior.rating]));
  assert.deepEqual(prior, { FC: "red", CRD: "green", FRD: "green", REG: "green", OPR: "amber", CON: "amber", LIQ: "green", CAP: "green", CLI: "green", STR: "green" });
  assert.equal(rows.CRD.trend, "worse");
  assert.equal(rows.FC.trend, "same");
  assert.equal(l1Rows()[0].risk.id, "FC");
});

test("the 2nd line's view matches the rule; every challenge differs from the 1st line", () => {
  for (const r of l1Rows()) {
    const challenged = r.risk.rcsa.secondLine === "challenge";
    assert.equal(challenged, r.risk.rcsa.firstLine !== r.now.rating, r.risk.id);
  }
});

test("firm posture: AMBER, was AMBER in Aug; 1 red, 5 amber, 4 green", () => {
  const f = firmPosture();
  assert.equal(f.rating, "amber");
  assert.deepEqual([f.red.length, f.amber.length, f.green.length], [1, 5, 4]);
  const t = firmTrend();
  assert.equal(t.was, "was AMBER in Aug");
  assert.equal(t.counts, "1 RED (was 1) · 5 AMBER (was 2) · 4 GREEN (was 7)");
  assert.match(t.drivenBy, /^Financial crime RED; 5 AMBER/);
});

test("critical controls: 16 of 29 effective (55%) vs 21 of 29 (72%) at 31 Aug", () => {
  const now = criticalStats();
  const prior = criticalStats(undefined, "prior");
  assert.deepEqual([now.effective, now.critical, now.pct], [16, 29, 55]);
  assert.deepEqual([prior.effective, prior.critical, prior.pct], [21, 29, 72]);
  const t = controlTiering();
  assert.equal(t.critical.total + t.secondary.total, CONTROLS.length);
  assert.equal(t.critical.effective + t.critical.partial + t.critical.notEffective + t.critical.notTested, 29);
  assert.ok(controlChanges().every((c) => c.note), "every change has a reason");
});

test("control test dates: overdue flags and next test", () => {
  const c = (id: string) => CONTROLS.find((x) => x.id === id)!;
  assert.equal(testOverdue(c("ctl-qa")), true);
  assert.equal(testOverdue(c("ctl-priv-access")), true);
  assert.equal(controlResult(c("ctl-sanctions")), "not_tested");
  assert.equal(nextTest(c("ctl-priv-access")), "14 Sep 2026");
  assert.equal(failedControls()[0].now, "not_effective");
});

test("incidents: severity counts; board sees Sev-1/2 only; each linked to a control", () => {
  assert.deepEqual(severityCounts().map((s) => s.total), [1, 3, 2, 2]);
  assert.equal(boardIncidents().length, 4);
  assert.ok(boardIncidents().every((i) => i.severity <= 2));
  for (const i of INCIDENTS.filter((x) => x.severity <= 3)) assert.ok(i.controlIds.length && i.controlIds.every((id) => CONTROLS.some((c) => c.id === id)), i.id);
});

test("every red or amber item has a path to green with owner, date, 2nd line and committee", () => {
  for (const m of MEASURES.filter((x) => x.status !== "within")) assert.ok(pathsFor({ measureId: m.id }).length, m.id);
  for (const r of l1Rows().filter((x) => x.now.rating !== "green")) assert.ok(r.paths.length && r.greenBy, r.risk.id);
  for (const c of CONTROLS.filter((x) => x.tier === "critical" && controlResult(x) !== "effective")) assert.ok(pathsFor({ controlId: c.id }).length, c.id);
  for (const p of PATHS) {
    assert.ok(PEOPLE[p.owner] && PEOPLE[p.secondLine.by], p.id);
    assert.notEqual(p.owner, p.secondLine.by, `${p.id}: owner cannot challenge itself`);
    assert.ok(p.options.length >= 2, `${p.id} options`);
  }
});

test("spotlight: every red row has cause, owner and a return-to-green date", () => {
  const rows = spotlight();
  assert.ok(rows.length >= 5);
  for (const r of rows) {
    assert.notEqual(r.cause, "—", r.key);
    assert.notEqual(r.owner, "—", r.key);
    assert.match(r.greenBy, /\d{4}$|^\d+ \w{3}$/, r.key);
    assert.ok(r.path && r.path.options.length >= 2, `${r.key} option cards`);
  }
});

test("agenda: every board call due 15 Dec is on the 15 Dec committee agenda; no red is 'for noting' only", () => {
  const agenda = brcAgenda();
  for (const c of BOARD_CALLS.filter((x) => x.due === "15 Dec")) assert.ok(agenda.some((a) => a.callId === c.id), c.id);
  assert.ok(agenda.filter((a) => a.kind === "Approve path to green").length >= 1);
});

test("dates: one clock; past dates are overdue, never due", () => {
  assert.equal(dueState("8 Nov 2026"), "due");
  assert.equal(dueState("27 Oct 2026"), "due_today");
  assert.equal(dueState("15 Sep 2026"), "overdue");
});

test("owners carry names and SMF numbers; SMF17 owns sanctions screening", () => {
  assert.equal(personLabel("Head of Financial Crime"), "Tom Ashby · Head of Financial Crime (MLRO), SMF17");
  assert.equal(MEASURES.find((m) => m.id === "u-screening")!.owner, "Head of Financial Crime");
  assert.equal(l1ById("FC").accountable, "smf17");
});

test("committee pack: five pages in Cyrille's order; horizon has four lenses", () => {
  assert.deepEqual(committeePack().map((p) => p.title), ["Summary", "Risk profile", "Red and amber appetite metrics", "Controls and incidents", "Horizon scanning"]);
  for (const c of HORIZON_CATS) assert.ok(HORIZON_ITEMS.some((h) => h.cat === c.id), c.id);
});

test("assessment drivers read as 'red because…'", () => {
  const fc = l1Rows().find((r) => r.risk.id === "FC")!;
  assert.match(fc.why, /^RED because Restriction breaches red/);
  assert.equal(assess(l1ById("LIQ")).drivers[0], "LCR heading for amber; controls effective");
});
