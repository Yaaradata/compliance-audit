"use client";

/**
 * UK Board v2 — drawer bodies for the risk profile: Level-1 risk, key control, incident, the path to
 * green block (cause · 1st-line owner · dates · 2nd-line view · committee · option cards), the list
 * of controls not effective, the rules and taxonomy, and the five-page committee pack (printable).
 */
import { useEffect, type ReactNode } from "react";
import { BOARD_CALLS, measure, MEASURES, NOTIFY_TEXT, type Measure } from "@/lib/ukboard/v2/boardStore";
import { AS_AT_LINE, CONTROLS, HORIZON_CATS, INCIDENTS, LEVEL1, PEOPLE, PRIOR_AS_AT, RULES, SEVERITY_TEXT, TAXONOMY, type PathToGreen } from "@/lib/ukboard/v2/registers";
import {
  assess,
  boardIncidents,
  brcAgenda,
  committeeState,
  controlResult,
  controlsOf,
  controlTiering,
  criticalStats,
  dueState,
  DUE_WORD,
  failedControls,
  firmTrend,
  horizonBy,
  incidentsOf,
  l1ById,
  l1OfMeasure,
  l1Row,
  l1Rows,
  metricShort,
  nextTest,
  pathsFor,
  personLabel,
  personShort,
  RAG_WORD,
  RESULT_RAG,
  RESULT_WORD,
  shortDate,
  spotlight,
  testOverdue,
} from "@/lib/ukboard/v2/riskProfile";
import { useDrawer } from "./drawerContext";
import { FailedControlsTable, RAG_TONE, RagPill, TrendMark } from "./profile";
import { StatRow, StatusPill } from "./present";
import { btnPrimary, focus, Pill } from "./ui";

const SUB = "text-[11px] font-semibold uppercase tracking-wide text-slate-500";

function Block({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="border-b border-slate-100 py-3">
      <p className={`flex items-center justify-between pb-1.5 ${SUB}`}>
        {title}
        {right}
      </p>
      {children}
    </section>
  );
}

/* ── Path to green ───────────────────────────────────────────────────── */

const DUE_CLS = { overdue: "text-[#B91C1C] font-semibold", due_today: "text-[#B45309] font-semibold", due: "text-slate-700", done: "text-slate-500" } as const;

/** Remediation block: cause, owner, dates, 2nd-line view, committee and option cards. */
export function PathBlock({ p, options = true }: { p: PathToGreen; options?: boolean }) {
  const ds = dueState(p.due);
  return (
    <div className="mb-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-[13px]">
      <div className="flex items-center justify-between gap-2">
        <b className="font-semibold text-slate-900">{`Path to green · ${p.title}`}</b>
        <span className="text-xs text-slate-500">{`Back to green by ${shortDate(p.greenBy)}`}</span>
      </div>
      <dl className="mt-1.5 grid grid-cols-[112px_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
        <dt className="text-slate-500">Cause</dt>
        <dd className="text-slate-800">{p.cause}</dd>
        <dt className="text-slate-500">Action</dt>
        <dd className="text-slate-800">{p.action}</dd>
        <dt className="text-slate-500">1st-line owner</dt>
        <dd className="text-slate-800">{`${personLabel(p.owner)} · ${PEOPLE[p.owner].line}`}</dd>
        <dt className="text-slate-500">Action due</dt>
        <dd className={DUE_CLS[ds]}>{`${shortDate(p.due)} · ${DUE_WORD[ds]}`}</dd>
        <dt className="text-slate-500">2nd-line view</dt>
        <dd className="text-slate-800">
          <Pill tone={p.secondLine.view === "agree" ? "green" : "amber"} outline label={p.secondLine.view === "agree" ? "Agrees" : "Challenges"} />{" "}
          {`${personShort(p.secondLine.by)}: ${p.secondLine.note}`}
        </dd>
        <dt className="text-slate-500">Committee</dt>
        <dd className="text-slate-800">{`${p.committee.forum}, ${shortDate(p.committee.date)} · ${committeeState(p)}`}</dd>
      </dl>
      {options ? (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {p.options.map((o) => (
            <div key={o.name} className={`rounded-md border bg-white px-2.5 py-2 text-xs ${o.recommended ? "border-2 border-indigo-500" : "border-slate-200"}`}>
              <b className="block font-semibold leading-snug text-slate-900">{o.name}</b>
              {o.recommended ? <span className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">Recommended by the owner</span> : null}
              <span className="mt-1 block text-slate-700">{o.effect}</span>
              <span className="block text-slate-500">{`${o.cost} · ${o.time}`}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PathsSection({ paths, title = "Path to green" }: { paths: PathToGreen[]; title?: string }) {
  if (!paths.length) return null;
  return (
    <Block title={title}>
      {paths.map((p) => (
        <PathBlock key={p.id} p={p} />
      ))}
    </Block>
  );
}

/* ── Linked controls and incidents (used in metric drawers too) ──────── */

export function ControlRows({ ids, onOpen }: { ids: string[]; onOpen: (key: string, el: HTMLElement) => void }) {
  const cs = CONTROLS.filter((c) => ids.includes(c.id));
  return (
    <>
      {cs.map((c) => {
        const r = controlResult(c);
        return (
          <button key={c.id} type="button" onClick={(e) => onOpen(`control:${c.id}`, e.currentTarget)} className={`grid min-h-9 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
            <span className="min-w-0">
              <span className="text-slate-900">{c.name}</span>
              <span className="block text-xs text-slate-500">{`${c.tier === "critical" ? "Critical" : "Secondary"} · ${c.frequency.toLowerCase()} · last test ${shortDate(c.lastTest)}${testOverdue(c) ? " · test overdue" : ""} · ${personShort(c.owner)}`}</span>
            </span>
            <Pill tone={RAG_TONE[RESULT_RAG[r]]} label={RESULT_WORD[r]} />
          </button>
        );
      })}
    </>
  );
}

export function IncidentRows({ ids, onOpen }: { ids: string[]; onOpen: (key: string, el: HTMLElement) => void }) {
  const is = INCIDENTS.filter((i) => ids.includes(i.id));
  return (
    <>
      {is.map((i) => (
        <button key={i.id} type="button" onClick={(e) => onOpen(`incident:${i.id}`, e.currentTarget)} className={`grid min-h-9 w-full grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
          <b className="text-xs font-semibold">{`Sev-${i.severity}`}</b>
          <span className="min-w-0">
            <span className="block text-slate-900">{i.title}</span>
            <span className="block text-xs text-slate-500">{`${i.id} · logged ${shortDate(i.logged)} · ${i.impact}`}</span>
          </span>
          <span className="text-xs text-slate-500">{i.status === "open" ? "Open" : "Closed"}</span>
        </button>
      ))}
    </>
  );
}

/** Everything linked to one appetite metric: its Level-1 risk, controls, incidents and path to green. */
export function MetricLinks({ m }: { m: Measure }) {
  const { open } = useDrawer();
  const r = l1Row(l1OfMeasure(m.id));
  const controls = CONTROLS.filter((c) => c.measureId === m.id);
  const incidents = INCIDENTS.filter((i) => i.measureId === m.id);
  const paths = m.status === "within" ? [] : pathsFor({ measureId: m.id });
  return (
    <>
      <Block title="Level-1 risk">
        <button type="button" onClick={(e) => open(`l1:${r.risk.id}`, e.currentTarget)} className={`flex min-h-9 w-full items-center justify-between gap-3 border-t border-slate-100 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
          <span className="text-slate-900">{r.risk.name}</span>
          <span className="flex items-center gap-2">
            <TrendMark t={r.trend} prior={r.prior.rating} />
            <RagPill r={r.now.rating} />
          </span>
        </button>
        <StatRow label={PRIOR_AS_AT} value={m.prior.value} comparator={m.prior.status === "new" ? "new metric this month" : `status ${m.prior.status === "projected" ? "heading for amber" : m.prior.status}`} />
      </Block>
      <PathsSection paths={paths} />
      <Block title="Key controls" right={<span className="normal-case tracking-normal">{`${controls.filter((c) => controlResult(c) === "effective").length} of ${controls.length} effective`}</span>}>
        <ControlRows ids={controls.map((c) => c.id)} onOpen={open} />
      </Block>
      {incidents.length ? (
        <Block title="Linked incidents">
          <IncidentRows ids={incidents.map((i) => i.id)} onOpen={open} />
        </Block>
      ) : null}
    </>
  );
}

/* ── Level-1 risk drawer ─────────────────────────────────────────────── */

export function L1Body({ id }: { id: string }) {
  const { open } = useDrawer();
  const r = l1Row(l1ById(id as never));
  const ms = r.risk.measureIds.map(measure);
  const crit = criticalStats(r.risk.id);
  const critPrior = criticalStats(r.risk.id, "prior");
  const cs = controlsOf(r.risk.id);
  const sec = cs.filter((c) => c.tier === "secondary");
  return (
    <>
      <Block title="Rating">
        <p className="flex flex-wrap items-center gap-2 text-[13px] text-slate-800">
          <RagPill r={r.now.rating} /> <TrendMark t={r.trend} prior={r.prior.rating} /> {`was ${RAG_WORD[r.prior.rating]} at ${PRIOR_AS_AT}`}
        </p>
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13px] text-slate-800">
          {r.now.drivers.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <div className="mt-2">
          <StatRow label="Appetite metrics" value={RAG_WORD[r.now.metric]} comparator={`${r.now.counts.green} green · ${r.now.counts.amber} amber · ${r.now.counts.red} red`} />
          <StatRow label="Critical controls effective" value={`${crit.effective} of ${crit.critical}`} comparator={`${PRIOR_AS_AT}: ${critPrior.effective} of ${critPrior.critical} · ${RAG_WORD[r.now.control]}`} />
          <StatRow label="Sev-1/2 incidents open" value={String(r.now.sev12Open)} comparator={RAG_WORD[r.now.incident]} />
          <StatRow label="1st line (RCSA)" value={RAG_WORD[r.risk.rcsa.firstLine]} comparator={personLabel(r.risk.owner)} />
          <StatRow label="2nd line" value={r.risk.rcsa.secondLine === "agree" ? "Agrees" : "Challenges"} comparator={`${personShort(r.risk.challenger)}: ${r.risk.rcsa.note}`} />
        </div>
      </Block>
      <Block title="Appetite metrics">
        {ms.map((m) => (
          <button key={m.id} type="button" onClick={(e) => open(`metric:${m.id}`, e.currentTarget)} className={`grid min-h-9 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
            <span className="min-w-0">
              <span className="text-slate-900">{m.name}</span>
              <span className="block text-xs text-slate-500">{`${m.comparator} · ${PRIOR_AS_AT.replace(" 2026", "")}: ${m.prior.value}`}</span>
            </span>
            <b className="font-semibold tabular-nums text-slate-900">{m.short ?? m.value}</b>
            <StatusPill status={m.status} />
          </button>
        ))}
        <p className={`pt-2 ${SUB}`}>Supporting metrics</p>
        {ms.flatMap((m) => m.l2).map((x) => (
          <StatRow key={x.name} label={x.name} value={x.value} comparator={x.threshold} rail={x.status === "red" ? "red" : x.status === "amber" ? "amber" : undefined} />
        ))}
      </Block>
      <Block title="Key controls" right={<span className="normal-case tracking-normal">{`Critical ${crit.effective}/${crit.critical} effective · secondary ${sec.filter((c) => controlResult(c) === "effective").length}/${sec.length}`}</span>}>
        <ControlRows ids={cs.filter((c) => controlResult(c) !== "effective").map((c) => c.id)} onOpen={open} />
        {cs.every((c) => controlResult(c) === "effective") ? <p className="border-t border-slate-100 py-1.5 text-xs text-slate-500">All key controls effective at the last test.</p> : null}
      </Block>
      {incidentsOf(r.risk.id).length ? (
        <Block title="Incidents">
          <IncidentRows ids={incidentsOf(r.risk.id).map((i) => i.id)} onOpen={open} />
        </Block>
      ) : null}
      <PathsSection paths={r.paths} />
    </>
  );
}

/* ── Control and incident drawers ────────────────────────────────────── */

export function ControlBody({ id }: { id: string }) {
  const { open } = useDrawer();
  const c = CONTROLS.find((x) => x.id === id)!;
  const r = controlResult(c);
  const incidents = INCIDENTS.filter((i) => i.controlIds.includes(c.id));
  return (
    <>
      <Block title="Test">
        <StatRow label="Result" value={RESULT_WORD[r]} comparator={`${PRIOR_AS_AT}: ${RESULT_WORD[c.prior]}`} rail={r === "not_effective" ? "red" : r === "effective" ? undefined : "amber"} />
        <StatRow label="Tier" value={c.tier === "critical" ? "Critical" : "Secondary"} comparator={`${c.frequency} test`} />
        <StatRow label="Last test" value={shortDate(c.lastTest)} comparator={`next ${shortDate(nextTest(c))}${testOverdue(c) ? " · overdue at 30 Sep" : ""}`} rail={testOverdue(c) ? "red" : undefined} />
        <StatRow label="Control owner" value={personShort(c.owner)} comparator={PEOPLE[c.owner].role} />
        {c.note ? <StatRow label="Finding" value="" comparator={c.note} /> : null}
      </Block>
      <Block title="Protects">
        <button type="button" onClick={(e) => open(`metric:${c.measureId}`, e.currentTarget)} className={`flex min-h-9 w-full items-center justify-between border-t border-slate-100 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
          <span className="text-slate-900">{`${metricShort(c.measureId)} · ${l1ById(c.l1).name}`}</span>
          <StatusPill status={measure(c.measureId).status} />
        </button>
      </Block>
      {incidents.length ? (
        <Block title="Linked incidents">
          <IncidentRows ids={incidents.map((i) => i.id)} onOpen={open} />
        </Block>
      ) : null}
      <PathsSection paths={pathsFor({ controlId: c.id })} />
    </>
  );
}

export function IncidentBody({ id }: { id: string }) {
  const { open } = useDrawer();
  const i = INCIDENTS.find((x) => x.id === id)!;
  return (
    <>
      <Block title="Incident">
        <StatRow label="Severity" value={`Sev-${i.severity}`} comparator={SEVERITY_TEXT[i.severity]} rail={i.severity === 1 ? "red" : i.severity === 2 ? "amber" : undefined} />
        <StatRow label="Occurred" value={shortDate(i.occurred)} comparator={`logged ${shortDate(i.logged)}`} />
        <StatRow label="Impact" value="" comparator={i.impact} />
        <StatRow label="Owner" value={personShort(i.owner)} comparator={PEOPLE[i.owner].role} />
        <StatRow label="Status" value={i.status === "open" ? "Open" : "Closed"} comparator={l1ById(i.l1).name} />
      </Block>
      <Block title="Linked controls">
        <ControlRows ids={i.controlIds} onOpen={open} />
        {!i.controlIds.length ? <p className="border-t border-slate-100 py-1.5 text-xs text-slate-500">No key control linked.</p> : null}
      </Block>
      <PathsSection paths={pathsFor({ incidentId: i.id })} />
    </>
  );
}

/* ── Rules and taxonomy ──────────────────────────────────────────────── */

export function ConfigBody() {
  return (
    <>
      <Block title={`${TAXONOMY.name} · ${TAXONOMY.version}`}>
        <p className="pb-1.5 text-xs text-slate-600">{`${TAXONOMY.note} Approved: ${TAXONOMY.approved}.`}</p>
        {LEVEL1.map((r) => (
          <StatRow key={r.id} label={r.name} value={`${r.measureIds.length} ${r.measureIds.length === 1 ? "metric" : "metrics"}`} comparator={`${r.definition} · ${personShort(r.owner)}`} />
        ))}
      </Block>
      <Block title="Level-1 rating rule">
        <ul className="list-disc space-y-0.5 pl-5 text-[13px] text-slate-800">
          {RULES.level1Text.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Block>
      <Block title="Firm aggregation rule">
        <ul className="list-disc space-y-0.5 pl-5 text-[13px] text-slate-800">
          {RULES.firmText.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Block>
      <Block title="Incident severity">
        {([1, 2, 3, 4] as const).map((s) => (
          <p key={s} className="border-t border-slate-100 py-1 text-xs text-slate-700">
            {SEVERITY_TEXT[s]}
          </p>
        ))}
      </Block>
      <p className="py-3 text-xs text-slate-500">{`${RULES.version}. ${RULES.changedBy}`}</p>
    </>
  );
}

export function ControlsListBody() {
  return (
    <div className="py-3">
      <FailedControlsTable title="Every key control not fully effective" />
    </div>
  );
}

/* ── Committee pack (five pages, printable) ──────────────────────────── */

function Page({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="break-after-page border-b-2 border-slate-200 py-4 print:border-0">
      <p className={SUB}>{`Page ${n} of 5`}</p>
      <h3 className="pb-2 text-base font-bold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

const cell = "border-t border-slate-100 py-1 pr-2 align-top text-xs";

export function PackBody({ print }: { print?: boolean }) {
  useEffect(() => {
    if (!print) return;
    const t = window.setTimeout(() => window.print(), 300);
    return () => window.clearTimeout(t);
  }, [print]);
  const f = firmTrend();
  const rows = l1Rows();
  const off = MEASURES.filter((m) => m.status !== "within" && m.status !== "projected");
  const t = controlTiering();
  const now = criticalStats();
  const prior = criticalStats(undefined, "prior");
  return (
    <div>
      <div className="flex items-center justify-between gap-3 py-3 print:hidden">
        <span className="text-xs text-slate-500">{AS_AT_LINE}</span>
        <button type="button" onClick={() => window.print()} className={btnPrimary}>
          Print or save as PDF
        </button>
      </div>
      <Page n={1} title="Summary">
        <p className="text-[13px] text-slate-800">
          <b>{`Firm ${RAG_WORD[f.now.rating]}`}</b>
          {`, ${f.was}. ${f.counts}. Driven by: ${f.drivenBy}. ${f.now.rule}. ${f.turnsRed}.`}
        </p>
        <p className={`pt-2 ${SUB}`}>For decision at the 15 Dec committee</p>
        <ul className="list-disc pl-5 text-xs text-slate-800">
          {brcAgenda().map((a) => (
            <li key={a.key}>{`${a.kind}: ${a.title} (${a.who})`}</li>
          ))}
        </ul>
        <p className="pt-1 text-xs text-slate-600">{`${BOARD_CALLS.length} board calls in total; notifications ${NOTIFY_TEXT}.`}</p>
      </Page>
      <Page n={2} title="Risk profile">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`text-left ${SUB}`}>
              <th className="pb-1">Level-1 risk</th>
              <th>Aug</th>
              <th>Sep</th>
              <th>Metrics G/A/R</th>
              <th>Critical controls</th>
              <th>Why</th>
              <th>Green by</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.risk.id}>
                <td className={cell}>{`${r.risk.name} · ${personShort(r.risk.owner)}`}</td>
                <td className={cell}>{RAG_WORD[r.prior.rating]}</td>
                <td className={`${cell} font-semibold`}>{RAG_WORD[r.now.rating]}</td>
                <td className={cell}>{`${r.now.counts.green}/${r.now.counts.amber}/${r.now.counts.red}`}</td>
                <td className={cell}>{`${r.now.controls.effective}/${r.now.controls.critical}`}</td>
                <td className={cell}>{r.why}</td>
                <td className={cell}>{r.greenBy ? shortDate(r.greenBy) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Page>
      <Page n={3} title="Red and amber appetite metrics">
        {off.map((m) => (
          <div key={m.id} className="pb-2">
            <p className="text-[13px] text-slate-900">
              <b>{m.name}</b>
              {` · ${m.short ?? m.value} · ${m.comparator} · ${m.status.toUpperCase()} · Aug ${m.prior.value}`}
            </p>
            {pathsFor({ measureId: m.id }).map((p) => (
              <PathBlock key={p.id} p={p} options={false} />
            ))}
          </div>
        ))}
      </Page>
      <Page n={4} title="Controls and incidents">
        <p className="text-[13px] text-slate-800">{`Critical controls effective ${now.effective} of ${now.critical} (${now.pct}%), ${PRIOR_AS_AT} ${prior.effective} of ${prior.critical} (${prior.pct}%). Critical: ${t.critical.effective} effective, ${t.critical.partial} partially, ${t.critical.notEffective} not effective, ${t.critical.notTested} not tested. Secondary: ${t.secondary.effective} effective, ${t.secondary.partial} partially, ${t.secondary.notEffective} not effective, ${t.secondary.notTested} not tested.`}</p>
        <ul className="list-disc pl-5 pt-1 text-xs text-slate-800">
          {failedControls()
            .filter((c) => c.tier === "critical")
            .map((c) => (
              <li key={c.id}>{`${c.name} (${l1ById(c.l1).name}): ${RESULT_WORD[c.now]}, ${c.frequency.toLowerCase()}, last test ${shortDate(c.lastTest)}${c.overdue ? ", test overdue" : ""}`}</li>
            ))}
        </ul>
        <p className={`pt-2 ${SUB}`}>Sev-1 and Sev-2 incidents</p>
        <ul className="list-disc pl-5 text-xs text-slate-800">
          {boardIncidents().map((i) => (
            <li key={i.id}>{`Sev-${i.severity} ${i.id}: ${i.title} · ${i.impact} · control: ${i.controlIds.map((id) => CONTROLS.find((c) => c.id === id)!.name).join(", ")}`}</li>
          ))}
        </ul>
      </Page>
      <Page n={5} title="Horizon scanning">
        {HORIZON_CATS.map((c) => (
          <div key={c.id} className="pb-1.5">
            <p className={SUB}>{c.label}</p>
            <ul className="list-disc pl-5 text-xs text-slate-800">
              {horizonBy(c.id).map((h) => (
                <li key={h.title}>{`${h.when}: ${h.title} · ${h.impact} (${l1ById(h.l1).name})`}</li>
              ))}
            </ul>
          </div>
        ))}
      </Page>
      <p className="py-2 text-[11px] text-slate-400">{`Red items: ${spotlight().length} · every one has a path to green`}</p>
    </div>
  );
}

/** All 12 appetite metrics by Level-1 risk: value, 31 Aug value, limit, status. */
export function MetricsListBody() {
  const { open } = useDrawer();
  return (
    <div className="py-2">
      {l1Rows().map((r) => (
        <div key={r.risk.id}>
          <p className={`flex items-center justify-between border-t border-slate-200 pt-2 ${SUB}`}>
            {r.risk.name}
            <RagPill r={r.now.rating} />
          </p>
          {r.risk.measureIds.map(measure).map((m) => (
            <button key={m.id} type="button" onClick={(e) => open(`metric:${m.id}`, e.currentTarget)} className={`grid min-h-9 w-full grid-cols-[minmax(0,1.4fr)_minmax(90px,0.8fr)_minmax(90px,0.8fr)_minmax(120px,1fr)_auto] items-center gap-3 border-t border-slate-100 py-1 text-left text-[13px] hover:bg-slate-50 ${focus}`}>
              <span className="text-slate-900">{m.name}</span>
              <b className="font-semibold tabular-nums text-slate-900">{m.short ?? m.value}</b>
              <span className="text-xs tabular-nums text-slate-500">{`31 Aug: ${m.prior.value}`}</span>
              <span className="text-xs text-slate-500">{m.comparator}</span>
              <StatusPill status={m.status} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Title, subtitle, pill and body for the risk-profile drawer keys, or null. */
export function profileDrawer(key: string): { title: string; sub?: string; pill?: ReactNode; body: ReactNode; wide?: boolean } | null {
  if (key.startsWith("l1:")) {
    const r = l1ById(key.slice(3) as never);
    if (!r) return null;
    const a = assess(r);
    return { title: `${r.name} · Level-1 risk`, sub: `Risk owner: ${personLabel(r.owner)} · ${PEOPLE[r.owner].line}${r.accountable ? ` · accountable: ${personLabel(r.accountable)}` : ""}`, pill: <RagPill r={a.rating} />, body: <L1Body id={r.id} /> };
  }
  if (key.startsWith("control:")) {
    const c = CONTROLS.find((x) => x.id === key.slice(8));
    if (!c) return null;
    const res = controlResult(c);
    return { title: c.name, sub: `Key control · ${l1ById(c.l1).name} · owner ${personLabel(c.owner)}`, pill: <Pill tone={RAG_TONE[RESULT_RAG[res]]} label={RESULT_WORD[res]} />, body: <ControlBody id={c.id} /> };
  }
  if (key.startsWith("incident:")) {
    const i = INCIDENTS.find((x) => x.id === key.slice(9));
    if (!i) return null;
    return { title: `${i.id} · ${i.title}`, sub: `Incident · ${l1ById(i.l1).name} · owner ${personLabel(i.owner)}`, pill: <Pill tone={i.severity === 1 ? "red" : i.severity === 2 ? "amber" : "grey"} label={`Sev-${i.severity}`} />, body: <IncidentBody id={i.id} /> };
  }
  if (key === "metrics") return { title: "Risk appetite metrics", sub: "All 12, by Level-1 risk, with the 31 Aug value", body: <MetricsListBody />, wide: true };
  if (key === "config") return { title: "Rules and taxonomy", sub: "How Level-1 ratings and the firm posture are worked out", body: <ConfigBody /> };
  if (key === "controls") return { title: "Controls not effective", sub: "Every key control not fully effective, with test frequency and overdue flag", body: <ControlsListBody />, wide: true };
  if (key === "pack" || key === "pack:print") return { title: "Committee pack · Board Risk Committee, 15 Dec 2026", sub: "Summary · risk profile · red and amber metrics · controls and incidents · horizon scanning", body: <PackBody print={key === "pack:print"} />, wide: true };
  return null;
}
