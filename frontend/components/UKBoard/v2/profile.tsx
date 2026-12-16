"use client";

/**
 * UK Board v2 — the board risk profile, built bottom-up (pattern copied from the v8 Board View, built
 * on v2's own registers): firm posture banner with trend, drivers and the aggregation rule → Level-1
 * risk profile (rating, prior month, trend, G/A/R metrics, critical-control effectiveness, Sev-1/2
 * incidents, "red because…", back-to-green date) → red spotlight → key controls → incidents → horizon
 * scanning → committee pack. Every figure comes from lib/ukboard/v2/riskProfile.ts.
 */
import { useState } from "react";
import { AS_AT_LINE, HORIZON_CATS, PRIOR_AS_AT, TAXONOMY, type HorizonCat, type Rag } from "@/lib/ukboard/v2/registers";
import {
  boardIncidents,
  committeePack,
  controlChanges,
  controlTiering,
  criticalStats,
  failedControls,
  firmTrend,
  horizonBy,
  l1ById,
  l1Rows,
  personShort,
  RAG_WORD,
  RESULT_RAG,
  RESULT_WORD,
  severityCounts,
  shortDate,
  spotlight,
  TREND_MARK,
  TREND_WORD,
  type Trend,
} from "@/lib/ukboard/v2/riskProfile";
import { CONTROLS, INCIDENTS } from "@/lib/ukboard/v2/registers";
import { useDrawer } from "./drawerContext";
import { Card, Chip, LinkMore, Table, useFigures } from "./present";
import { useStore } from "./store";
import { btn, btnPrimary, focus, Pill, type Tone } from "./ui";

/* ── Small parts ─────────────────────────────────────────────────────── */

export const RAG_TONE: Record<Rag | "grey", Tone> = { red: "red", amber: "amber", green: "green", grey: "grey" };
export const RagPill = ({ r, outline }: { r: Rag; outline?: boolean }) => <Pill tone={RAG_TONE[r]} outline={outline} label={RAG_WORD[r]} />;

const TREND_CLS: Record<Trend, string> = { worse: "text-red-700", better: "text-emerald-700", same: "text-slate-500" };
export function TrendMark({ t, prior }: { t: Trend; prior?: Rag }) {
  return (
    <span className={`whitespace-nowrap text-xs font-semibold ${TREND_CLS[t]}`} title={prior ? `${TREND_WORD[t]} than ${PRIOR_AS_AT}: was ${RAG_WORD[prior]}` : TREND_WORD[t]}>
      {TREND_MARK[t]} {TREND_WORD[t]}
    </span>
  );
}

/** Green · amber · red counts as three small numbers with dots. */
function GarCount({ g, a, r }: { g: number; a: number; r: number }) {
  const dot = (cls: string, n: number) => (
    <span className={`inline-flex items-center gap-1 ${n ? "text-slate-900" : "text-slate-300"}`}>
      <span className={`h-2 w-2 rounded-full ${cls}`} />
      <b className="font-semibold tabular-nums">{n}</b>
    </span>
  );
  return (
    <span className="inline-flex gap-2 text-xs" aria-label={`${g} green, ${a} amber, ${r} red`}>
      {dot("bg-emerald-500", g)}
      {dot("bg-amber-500", a)}
      {dot("bg-red-500", r)}
    </span>
  );
}

const BANNER: Record<Rag, string> = { red: "border-red-300 bg-red-50 border-l-[#B91C1C]", amber: "border-amber-300 bg-amber-50 border-l-[#B45309]", green: "border-emerald-300 bg-emerald-50 border-l-[#15803D]" };
const WORD_CLS: Record<Rag, string> = { red: "text-[#B91C1C]", amber: "text-[#B45309]", green: "text-[#15803D]" };

/* ── Firm posture banner ─────────────────────────────────────────────── */

function FirmBanner() {
  const { open } = useDrawer();
  const f = firmTrend();
  useFigures(["f:firm-posture"]);
  return (
    <section data-tinted="posture" className={`rounded-lg border border-l-4 px-4 py-3 ${BANNER[f.now.rating]}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-600">Firm risk posture</span>
        <span className={`text-2xl font-extrabold tracking-tight ${WORD_CLS[f.now.rating]}`}>{RAG_WORD[f.now.rating]}</span>
        <TrendMark t={f.trend} prior={f.prior.rating} />
        <span className="text-[13px] text-slate-700">{f.was}</span>
        <span className="ml-auto text-xs tabular-nums text-slate-700">{f.counts}</span>
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-800">
        <b className="font-semibold">Driven by:</b>
        {[...f.now.red, ...f.now.amber].map((r) => (
          <button key={r.risk.id} type="button" onClick={(e) => open(`l1:${r.risk.id}`, e.currentTarget)} className={`inline-flex items-center gap-1 rounded border bg-white px-1.5 py-0.5 text-xs hover:bg-slate-50 ${r.now.rating === "red" ? "border-red-300" : "border-amber-300"} ${focus}`}>
            <span className={`h-2 w-2 rounded-full ${r.now.rating === "red" ? "bg-red-500" : "bg-amber-500"}`} />
            {r.risk.name}
          </button>
        ))}
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
        <span>
          <b className="font-semibold text-slate-700">Aggregation rule:</b> {f.now.rule}. {f.turnsRed}.
        </span>
        <LinkMore onClick={() => open("config")} label="Rules and taxonomy" />
      </p>
    </section>
  );
}

/* ── Level-1 risk profile ────────────────────────────────────────────── */

function RiskProfile() {
  const { open } = useDrawer();
  const rows = l1Rows();
  useFigures(["f:l1-profile"]);
  return (
    <Table
      title="Level-1 risk profile"
      max={12}
      right={
        <span className="flex items-center gap-3 text-xs text-slate-500">
          <span>{`${rows.length} Level-1 risks · ${TAXONOMY.version}, set by the firm`}</span>
          <LinkMore onClick={() => open("metrics")} label="All 12 appetite metrics" />
          <LinkMore onClick={() => open("config")} label="Configure" />
        </span>
      }
      cols="grid-cols-[minmax(170px,1.3fr)_64px_72px_76px_92px_96px_48px_minmax(200px,2.2fr)_76px]"
      head={["Level-1 risk · owner", PRIOR_AS_AT.replace(" 2026", ""), "30 Sep", "Trend", "Metrics G/A/R", "Critical controls", "Sev-1/2", "Why", "Green by"]}
      rightCols={[6, 8]}
      rows={rows.map((r) => ({
        key: r.risk.id,
        rail: r.now.rating === "red" ? "red" : r.now.rating === "amber" ? "amber" : undefined,
        onClick: (el) => open(`l1:${r.risk.id}`, el),
        cells: [
          <span key="n" className="min-w-0">
            <b className="block truncate font-semibold text-slate-900">{r.risk.name}</b>
            <span className="block truncate text-[11px] text-slate-500">{personShort(r.risk.owner)}</span>
          </span>,
          <RagPill key="p" r={r.prior.rating} outline />,
          <RagPill key="c" r={r.now.rating} />,
          <TrendMark key="t" t={r.trend} prior={r.prior.rating} />,
          <GarCount key="g" g={r.now.counts.green} a={r.now.counts.amber} r={r.now.counts.red} />,
          <span key="k" className="text-xs tabular-nums" title={`${r.now.controls.effective} of ${r.now.controls.critical} critical controls effective; ${PRIOR_AS_AT}: ${r.prior.controls.effective} of ${r.prior.controls.critical}`}>
            <b className="font-semibold text-slate-900">{`${r.now.controls.effective}/${r.now.controls.critical}`}</b>
            <span className="text-slate-500">{` · Aug ${r.prior.controls.effective}/${r.prior.controls.critical}`}</span>
          </span>,
          <b key="i" className={`font-semibold tabular-nums ${r.now.sev12Open ? "text-slate-900" : "text-slate-300"}`}>
            {r.now.sev12Open || "—"}
          </b>,
          <span key="w" className="line-clamp-2 text-xs leading-snug text-slate-700" title={r.now.drivers.join("; ")}>
            {r.why}
          </span>,
          <span key="d" className="text-xs tabular-nums text-slate-700">
            {r.greenBy ? shortDate(r.greenBy) : "—"}
          </span>,
        ],
      }))}
    />
  );
}

/* ── Red spotlight ───────────────────────────────────────────────────── */

function Spotlight() {
  const { open } = useDrawer();
  const rows = spotlight();
  useFigures(["f:spotlight"]);
  return (
    <Table
      title="Red spotlight"
      max={6}
      right={<span className="text-xs text-slate-500">{`${rows.length} red items · each with cause, owner and a date back to green`}</span>}
      cols="grid-cols-[minmax(180px,1.4fr)_minmax(130px,1fr)_minmax(220px,2fr)_104px_72px_minmax(170px,1.3fr)]"
      head={["Item", "Position", "Cause", "Owner", "Green by", "2nd line · committee"]}
      rows={rows.map((r) => ({
        key: r.key,
        rail: "red" as const,
        onClick: (el) => open(r.drawer, el),
        cells: [
          <span key="i" className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{r.kind}</span>
            <b className="block truncate font-semibold text-slate-900">{r.item}</b>
          </span>,
          <span key="p" className="text-xs text-slate-700">
            {r.position}
          </span>,
          <span key="c" className="line-clamp-2 text-xs leading-snug text-slate-700" title={r.cause}>
            {r.cause}
          </span>,
          <span key="o" className="text-xs text-slate-700">
            {r.owner}
          </span>,
          <b key="g" className="text-xs font-semibold tabular-nums text-slate-900">
            {r.greenBy}
          </b>,
          <span key="s" className="text-xs leading-snug text-slate-600">
            {r.secondLine}
            <span className="block text-slate-500">{r.committee}</span>
          </span>,
        ],
      }))}
    />
  );
}

/* ── Key controls ────────────────────────────────────────────────────── */

const COUNT_COLS = "grid grid-cols-[96px_repeat(5,minmax(0,1fr))] items-center gap-2";

function ControlsPanel() {
  const { open } = useDrawer();
  const t = controlTiering();
  const now = criticalStats();
  const prior = criticalStats(undefined, "prior");
  const changes = controlChanges();
  useFigures(["f:controls"]);
  const row = (label: string, c: typeof t.critical) => (
    <div className={`${COUNT_COLS} min-h-8 border-t border-slate-100 text-[13px]`}>
      <span className="font-semibold text-slate-800">{label}</span>
      <b className="text-right font-semibold tabular-nums text-[#15803D]">{c.effective}</b>
      <b className={`text-right font-semibold tabular-nums ${c.partial ? "text-[#B45309]" : "text-slate-300"}`}>{c.partial}</b>
      <b className={`text-right font-semibold tabular-nums ${c.notEffective ? "text-[#B91C1C]" : "text-slate-300"}`}>{c.notEffective}</b>
      <b className={`text-right font-semibold tabular-nums ${c.notTested ? "text-slate-700" : "text-slate-300"}`}>{c.notTested}</b>
      <b className="text-right font-semibold tabular-nums text-slate-900">{c.total}</b>
    </div>
  );
  return (
    <Card title="Key controls" right={<LinkMore onClick={() => open("controls")} label="All controls not effective" />}>
      <p className="border-t border-slate-100 py-2 text-[13px] text-slate-800">
        Critical controls effective <b className="font-semibold tabular-nums text-slate-900">{`${now.effective} of ${now.critical} (${now.pct}%)`}</b>
        <span className="text-slate-500">{` · ${PRIOR_AS_AT}: ${prior.effective} of ${prior.critical} (${prior.pct}%)`}</span>
        <span className={`ml-2 text-xs font-semibold ${now.pct < prior.pct ? "text-red-700" : "text-emerald-700"}`}>{`${now.pct < prior.pct ? "▼" : "▲"} ${Math.abs(now.pct - prior.pct)} pts vs 31 Aug`}</span>
      </p>
      <div className={`${COUNT_COLS} min-h-7 border-t border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500`}>
        <span>Tier</span>
        <span className="text-right">Effective</span>
        <span className="text-right">Partially</span>
        <span className="text-right">Not effective</span>
        <span className="text-right">Not tested</span>
        <span className="text-right">Total</span>
      </div>
      {row("Critical", t.critical)}
      {row("Secondary", t.secondary)}
      <p className="pt-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Changed since 31 Aug, with reasons</p>
      {changes.map((c) => (
        <button key={c.id} type="button" onClick={(e) => open(`control:${c.id}`, e.currentTarget)} className={`grid min-h-9 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
          <span className="min-w-0">
            <span className="text-slate-900">{c.name}</span>
            <span className="block truncate text-xs text-slate-500" title={c.note}>
              {`${l1ById(c.l1).name} · ${c.note ?? ""}`}
            </span>
          </span>
          <span className="whitespace-nowrap text-xs">
            <span className="text-slate-400">{RESULT_WORD[c.prior]} → </span>
            <Pill tone={RAG_TONE[RESULT_RAG[c.now]]} label={RESULT_WORD[c.now]} />
          </span>
        </button>
      ))}
    </Card>
  );
}

/* ── Incidents ───────────────────────────────────────────────────────── */

function IncidentsPanel() {
  const { open } = useDrawer();
  const rows = boardIncidents();
  const sev = severityCounts();
  useFigures(["f:incidents"]);
  return (
    <Card title="Incidents · Sev-1 and Sev-2" right={<span className="text-xs text-slate-500">Sev-3 and Sev-4 stay in the register</span>}>
      <div className="grid grid-cols-4 gap-2 border-t border-slate-100 py-2">
        {sev.map((s) => (
          <span key={s.severity} className={`rounded border px-2 py-1 text-xs ${s.severity <= 2 ? "border-slate-300" : "border-slate-200 text-slate-400"}`}>
            <b className={`block text-base font-semibold tabular-nums ${s.severity === 1 && s.open ? "text-[#B91C1C]" : s.severity <= 2 ? "text-slate-900" : "text-slate-400"}`}>{s.total}</b>
            {`Sev-${s.severity} · ${s.open} open`}
          </span>
        ))}
      </div>
      {rows.map((i) => {
        const c = CONTROLS.find((x) => x.id === i.controlIds[0]);
        const cr = c ? failedControls().find((x) => x.id === c.id)?.now ?? "effective" : undefined;
        return (
          <button key={i.id} type="button" onClick={(e) => open(`incident:${i.id}`, e.currentTarget)} className={`grid min-h-11 w-full grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 border-l-[3px] border-t border-t-slate-100 py-1 pl-2.5 text-left text-[13px] hover:bg-slate-50 ${i.severity === 1 ? "border-l-red-500" : "border-l-amber-500"} ${focus}`}>
            <b className="shrink-0 whitespace-nowrap text-xs font-semibold text-slate-900">{`Sev-${i.severity}`}</b>
            <span className="min-w-0">
              <span className="block truncate text-slate-900">{i.title}</span>
              <span className="block truncate text-xs text-slate-500">{`${l1ById(i.l1).name} · logged ${shortDate(i.logged)} · ${personShort(i.owner)}${c ? ` · control: ${c.name}` : ""}`}</span>
            </span>
            {cr ? <Pill tone={RAG_TONE[RESULT_RAG[cr]]} label={`Control ${RESULT_WORD[cr].toLowerCase()}`} /> : <span />}
          </button>
        );
      })}
    </Card>
  );
}

/* ── Horizon scanning ────────────────────────────────────────────────── */

function HorizonPanel() {
  const [cat, setCat] = useState<HorizonCat>("regulatory");
  const { open } = useDrawer();
  const items = horizonBy(cat);
  useFigures(["f:horizon-scan"]);
  return (
    <Card title="Horizon scanning">
      <div role="tablist" aria-label="Horizon lens" className="flex gap-1 border-t border-slate-100 pt-2">
        {HORIZON_CATS.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)} className={`rounded-md px-2.5 py-1 text-xs font-medium ${cat === c.id ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200" : "text-slate-600 hover:bg-slate-50"} ${focus}`}>
            {c.label} <span className="tabular-nums text-slate-400">{horizonBy(c.id).length}</span>
          </button>
        ))}
      </div>
      <div className="mt-2">
        {items.map((h) => (
          <button key={h.title} type="button" onClick={(e) => open(`l1:${h.l1}`, e.currentTarget)} className={`grid min-h-11 w-full grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
            <b className="text-xs font-semibold tabular-nums text-slate-900">{h.when}</b>
            <span className="min-w-0">
              <span className="block text-slate-900">{h.title}</span>
              <span className="block truncate text-xs text-slate-500">{`${h.impact} · ${personShort(h.owner)}`}</span>
            </span>
            <span className="flex flex-col items-end gap-0.5">
              <Chip>{l1ById(h.l1).name}</Chip>
              {h.impactLevel === "high" ? <span className="text-[10px] font-semibold uppercase tracking-wide text-[#B45309]">High impact</span> : null}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ── Controls and incident registers (tab sections) ──────────────────── */

export function FailedControlsTable({ title = "Controls not effective" }: { title?: string }) {
  const { open } = useDrawer();
  const rows = failedControls();
  useFigures(["f:failed-controls"]);
  return (
    <Table
      title={title}
      max={20}
      right={<span className="text-xs text-slate-500">{`${rows.length} of ${CONTROLS.length} key controls · tested as at 30 Sep`}</span>}
      cols="grid-cols-[minmax(200px,1.6fr)_minmax(120px,1fr)_76px_84px_80px_minmax(110px,0.9fr)_128px_96px]"
      head={["Control", "Level-1 risk", "Tier", "Frequency", "Last test", "Next test", "Result", "Owner"]}
      rows={rows.map((c) => ({
        key: c.id,
        rail: c.now === "not_effective" && c.tier === "critical" ? "red" : c.tier === "critical" ? "amber" : undefined,
        onClick: (el) => open(`control:${c.id}`, el),
        cells: [
          <span key="n" className="min-w-0">
            <b className="block font-semibold text-slate-900">{c.name}</b>
            {c.note ? <span className="block truncate text-xs text-slate-500" title={c.note}>{c.note}</span> : null}
          </span>,
          <span key="l" className="text-xs">{l1ById(c.l1).name}</span>,
          <span key="t" className={`text-xs ${c.tier === "critical" ? "font-semibold text-slate-900" : "text-slate-500"}`}>{c.tier === "critical" ? "Critical" : "Secondary"}</span>,
          <span key="f" className="text-xs">{c.frequency}</span>,
          <span key="d" className="text-xs tabular-nums">{shortDate(c.lastTest)}</span>,
          <span key="x" className={`text-xs tabular-nums ${c.overdue ? "font-semibold text-[#B91C1C]" : ""}`}>{c.overdue ? `Overdue · ${shortDate(c.next)}` : shortDate(c.next)}</span>,
          <Pill key="r" tone={RAG_TONE[RESULT_RAG[c.now]]} label={RESULT_WORD[c.now]} />,
          <span key="o" className="text-xs">{personShort(c.owner)}</span>,
        ],
      }))}
    />
  );
}

export function IncidentRegister() {
  const { state } = useStore();
  const { open } = useDrawer();
  const board = state.persona !== "cro";
  const rows = board ? boardIncidents() : [...INCIDENTS].sort((a, b) => a.severity - b.severity);
  useFigures(["f:incident-register"]);
  return (
    <Table
      title={board ? "Incident register · Sev-1 and Sev-2" : "Incident register"}
      max={12}
      right={<span className="text-xs text-slate-500">{board ? `${INCIDENTS.length - rows.length} Sev-3/4 incidents held by the CRO` : `${INCIDENTS.length} incidents logged to 27 Oct`}</span>}
      cols="grid-cols-[56px_minmax(220px,1.8fr)_minmax(120px,1fr)_88px_minmax(140px,1.1fr)_minmax(170px,1.3fr)_72px]"
      head={["Sev", "Incident", "Level-1 risk", "Logged", "Impact", "Linked control", "Status"]}
      rows={rows.map((i) => {
        const cs = i.controlIds.map((id) => CONTROLS.find((c) => c.id === id)!);
        return {
          key: i.id,
          rail: i.severity === 1 ? "red" : i.severity === 2 ? "amber" : undefined,
          onClick: (el) => open(`incident:${i.id}`, el),
          cells: [
            <b key="s" className="font-semibold">{`Sev-${i.severity}`}</b>,
            <span key="t" className="min-w-0">
              <b className="block font-semibold text-slate-900">{i.title}</b>
              <span className="block text-xs text-slate-500">{`${i.id} · occurred ${shortDate(i.occurred)} · ${personShort(i.owner)}`}</span>
            </span>,
            <span key="l" className="text-xs">{l1ById(i.l1).name}</span>,
            <span key="d" className="text-xs tabular-nums">{shortDate(i.logged)}</span>,
            <span key="i" className="text-xs">{i.impact}</span>,
            <span key="c" className="text-xs">{cs.length ? cs.map((c) => c.name).join("; ") : "None linked"}</span>,
            <span key="st" className="text-xs">{i.status === "open" ? "Open" : "Closed"}</span>,
          ],
        };
      })}
    />
  );
}

/* ── Committee pack ──────────────────────────────────────────────────── */

function CommitteePackCard() {
  const { open } = useDrawer();
  const pages = committeePack();
  return (
    <Card
      title="Committee pack · 15 Dec"
      right={
        <span className="flex gap-2">
          <button type="button" onClick={(e) => open("pack", e.currentTarget)} className={btn}>
            Open pack
          </button>
          <button type="button" onClick={(e) => open("pack:print", e.currentTarget)} className={btnPrimary}>
            Export pack (PDF)
          </button>
        </span>
      }
    >
      {pages.map((p) => (
        <div key={p.n} className="grid min-h-9 grid-cols-[28px_minmax(140px,0.8fr)_minmax(0,1.6fr)] items-center gap-3 border-t border-slate-100 text-[13px]">
          <b className="tabular-nums text-slate-400">{p.n}</b>
          <b className="font-semibold text-slate-900">{p.title}</b>
          <span className="text-xs text-slate-600">{p.line}</span>
        </div>
      ))}
      <p className="border-t border-slate-100 pt-1.5 text-[11px] text-slate-400">{AS_AT_LINE}</p>
    </Card>
  );
}

export const PROFILE_SECTIONS = {
  O_FIRM: FirmBanner,
  O_PROFILE: RiskProfile,
  O_SPOTLIGHT: Spotlight,
  O_CONTROLS: ControlsPanel,
  O_INCIDENTS: IncidentsPanel,
  O_HORIZON: HorizonPanel,
  CI_FAILED: () => <FailedControlsTable />,
  CI_INCIDENTS: IncidentRegister,
  C_PACK5: CommitteePackCard,
};

