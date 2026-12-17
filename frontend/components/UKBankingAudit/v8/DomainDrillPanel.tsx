"use client";

import { useMemo, useState, type ReactNode } from "react";
import { formatDate } from "@/lib/ukbankingaudit/v8/boardView";
import { buildCategoryDrill, buildLevel2Rows, categoryPaths, pathSummaryText } from "@/lib/ukbankingaudit/v8/categoryDrillView";
import { INHERENT_RATINGS, ownerLabel } from "@/lib/ukbankingaudit/v8/firmSetup";
import { getOwnershipState } from "@/lib/ukbankingaudit/v8/ownershipData";
import { matchPrecedents } from "@/lib/ukbankingaudit/v8/precedentCorpus";
import {
  CRSA_DATA,
  CRSA_MECHANISM_TAGS,
  DOMAIN_ACCOUNTABILITY,
} from "@/lib/ukbankingaudit/v8/riskDomainsV8";
import type { ControlResult, IncidentControlLink, Precedent } from "@/lib/ukbankingaudit/v8/types";
import { CrsaTable } from "./CrsaTable";
import { RagBadge } from "./FirmPostureSummary";
import { OwnerChip } from "./OwnerChip";
import { PathToGreenDrawer, type PathTarget } from "./PathToGreenDrawer";
import { PrecedentBanner } from "./PrecedentBanner";
import { RAG_STYLES } from "./ragTokens";
import { RatingTrendChip } from "./RatingTrendChip";
import { RemediationTimeline } from "./RemediationTimeline";
import type { RagStatus, RiskDomainV4 } from "./types";
import { useRiskState, useSeverityNames } from "./useRiskStore";

type Props = {
  domain: RiskDomainV4;
  /** Shows a Back button at the top right of the header. */
  onBack?: () => void;
  backLabel?: string;
};

const RESULT_LABEL: Record<ControlResult, string> = {
  effective: "Effective",
  partially_effective: "Partially effective",
  not_effective: "Not effective",
};

const WORKED_LABEL: Record<IncidentControlLink["controlWorked"], { text: string; className: string }> = {
  worked: { text: "Control worked", className: "text-emerald-700" },
  partial: { text: "Control partially worked", className: "text-amber-700" },
  failed: { text: "Control failed", className: "text-red-700" },
};

const TREND_ARROW = {
  worse: { arrow: "▲", className: "text-red-700", label: "Worse than last period" },
  better: { arrow: "▼", className: "text-emerald-700", label: "Better than last period" },
  flat: { arrow: "▬", className: "text-slate-500", label: "No change from last period" },
};

function DrillSection({ title, children, first = false }: { title: string; children: ReactNode; first?: boolean }) {
  return (
    <section className={first ? "" : "border-t border-slate-200 pt-4"}>
      <h3 className="mb-2.5 text-[13px] font-bold uppercase tracking-wide text-slate-600">{title}</h3>
      {children}
    </section>
  );
}

/** Accountable owner and SMF for the open category. */
function AccountableOwner({ domainId }: { domainId: string }) {
  const own = getOwnershipState(domainId);
  const acc = DOMAIN_ACCOUNTABILITY[domainId];

  if (own.state === "UNALLOCATED") {
    return (
      <p className="text-[11.5px] leading-snug text-slate-600">
        Accountable owner: <span className="font-semibold text-red-600">unallocated</span>
        {" — SYSC 26 requires an allocated holder"}
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11.5px] leading-snug text-slate-600">
      <span>Accountable owner:</span>
      {acc ? <OwnerChip accountability={acc} /> : null}
      {own.trailAgeDays !== null ? (
        <span>
          · last step{" "}
          <span className={own.state === "OWNED_STALE" ? "font-semibold text-amber-600" : undefined}>
            {own.trailAgeDays} days ago
          </span>
        </span>
      ) : null}
    </p>
  );
}

/** For a CRSA area, the precedents matched by any control's mechanism tags (deduped by precedent). */
function crsaPrecedentMatches(area: string, domainId: string): { precedent: Precedent; crsaRef: string }[] {
  const rows = CRSA_DATA[area] ?? [];
  const seen = new Set<string>();
  const matches: { precedent: Precedent; crsaRef: string }[] = [];
  for (const row of rows) {
    const tags = CRSA_MECHANISM_TAGS[row.ref];
    if (!tags) continue;
    for (const precedent of matchPrecedents(tags, "UK", domainId)) {
      if (seen.has(precedent.id)) continue;
      seen.add(precedent.id);
      matches.push({ precedent, crsaRef: row.ref });
    }
  }
  return matches;
}

function ExpandButton({ open, onClick, children }: { open: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
    >
      {open ? "▴" : "▾"} {children}
    </button>
  );
}

/** One category page: Level-2 risks with their metrics on the left; trend, incidents and path to green on the right. */
export function DomainDrillPanel({ domain, onBack, backLabel = "Board View" }: Props) {
  const { data } = useRiskState();
  const [sevOneName, sevTwoName] = useSeverityNames();
  const [expandedSub, setExpandedSub] = useState<number | null>(null);
  const [showCrsa, setShowCrsa] = useState(false);
  const [pathTarget, setPathTarget] = useState<PathTarget | null>(null);

  const drill = useMemo(() => buildCategoryDrill(domain.id, data.config.currentPeriod, data), [domain.id, data]);
  const { tile, tests } = drill;
  const rag = RAG_STYLES[tile.colour];
  const precedentMatches = useMemo(
    () => (domain.crsa ? crsaPrecedentMatches(domain.crsa, domain.id) : []),
    [domain.crsa, domain.id],
  );
  const nextPath = drill.nextPath;
  const level2 = useMemo(() => buildLevel2Rows(domain.id, data.config.currentPeriod, data), [domain.id, data]);
  const paths = useMemo(() => categoryPaths(domain.id, data), [domain.id, data]);
  const inherent = INHERENT_RATINGS[domain.id];
  const RESULT_TEXT = { effective: "effective", partially_effective: "partly effective", not_effective: "not effective" } as const;

  const ramById = new Map(drill.rams.map((ram) => [ram.id, ram]));
  const mappedIds = new Set(level2.flatMap((sub) => sub.rams.map((r) => r.id)));
  const groups = [
    ...level2.map((sub) => ({
      label: sub.label,
      level3: sub.level3,
      colour: sub.colour,
      controls: sub.controls,
      rams: sub.rams.flatMap((r) => (ramById.has(r.id) ? [ramById.get(r.id)!] : [])),
    })),
    ...(drill.rams.some((ram) => !mappedIds.has(ram.id))
      ? [
          {
            label: level2.length ? "Not mapped to a Level-2 risk" : "Risk appetite metrics",
            level3: [] as string[],
            colour: null,
            controls: [] as (typeof level2)[number]["controls"],
            rams: drill.rams.filter((ram) => !mappedIds.has(ram.id)),
          },
        ]
      : []),
  ];

  return (
    <div className={`overflow-hidden rounded-2xl border-[1.5px] bg-white shadow-sm ${rag.border}`}>
      <header className={`space-y-2 border-b border-slate-200 px-4 py-4 sm:px-6 ${rag.bg}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{tile.label}</h1>
          <RagBadge status={tile.colour.toUpperCase() as RagStatus} />
          <RatingTrendChip trend={tile.trend} size="lg" />
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              title="Esc or the browser Back button also return"
              className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
            >
              <span aria-hidden="true">←</span> Back to {backLabel}
            </button>
          ) : null}
        </div>
        <p className="text-[12.5px] text-slate-600">
          RCSA chain: inherent risk <b>{inherent ?? "not set"}</b> → critical controls <b>{drill.effectivePct}% effective</b> →
          residual <b className="uppercase">{tile.colour}</b>
        </p>
        <p className="max-w-4xl text-[13px] leading-snug text-slate-800">{tile.why}</p>
        <div className="flex flex-wrap items-center gap-2">
          {tile.colour !== "green" ? (
            tile.path ? (
              <button
                type="button"
                onClick={() =>
                  tile.path &&
                  setPathTarget({
                    targetType: tile.path.targetType,
                    targetId: tile.path.targetId,
                    label: `${tile.label}: ${tile.path.targetId}`,
                    owner: tile.path.owner,
                  })
                }
                className="rounded border border-slate-200 bg-white px-2 py-1 text-left text-[11.5px] font-semibold text-slate-700 hover:border-slate-400"
              >
                Path to green: {tile.path.targetLabel} · {tile.path.owner}
              </button>
            ) : (
              <span className="inline-block rounded border border-red-300 bg-white px-2 py-1 text-[11.5px] font-bold text-red-700">
                No path to green
              </span>
            )
          ) : null}
          <AccountableOwner domainId={domain.id} />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-x-6 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 p-4 sm:p-[18px] xl:col-span-8">
        <section>
          <h2 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-slate-600">Level-2 risks and risk appetite</h2>
          <p className="mb-2.5 text-[11.5px] text-slate-500">
            Each metric is shown once, under the Level-2 risk it belongs to. Red and amber metric names open their path to green.
          </p>
          <div className="space-y-3">
            {groups.map((group, idx) => {
              const srag = group.colour ? RAG_STYLES[group.colour] : null;
              const showControls = expandedSub === idx;
              const effective = group.controls.filter((c) => c.result === "effective").length;
              return (
                <div key={group.label} className={`rounded-lg border ${srag ? srag.border : "border-slate-200"}`}>
                  <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-t-lg px-3 py-2 ${srag ? srag.bg : "bg-slate-50"}`}>
                    {srag ? <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${srag.dot}`} /> : null}
                    <span className="text-[13.5px] font-bold text-slate-900">{group.label}</span>
                    {group.level3.length > 0 ? (
                      <span className="text-[11px] text-slate-500">Level 3: {group.level3.join(" · ")}</span>
                    ) : null}
                    <span className="ml-auto flex items-center gap-2">
                      {group.controls.length > 0 ? (
                        <span className="text-[11px] text-slate-600">
                          {effective} of {group.controls.length} controls effective
                        </span>
                      ) : null}
                      {group.colour ? <RagBadge status={group.colour.toUpperCase() as RagStatus} /> : null}
                    </span>
                  </div>
                  {group.rams.length === 0 ? (
                    <p className="px-3 py-2 text-[12px] text-slate-500">No metrics mapped.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] table-fixed text-left text-[12.5px]">
                        <colgroup>
                          <col />
                          <col className="w-[15%]" />
                          <col className="w-[11%]" />
                          <col className="w-[13%]" />
                          <col className="w-[12%]" />
                          <col className="w-[8%]" />
                        </colgroup>
                        <thead>
                          <tr className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                            <th scope="col" className="px-3 py-1.5">Metric</th>
                            <th scope="col" className="pr-3 text-right">Value</th>
                            <th scope="col" className="pr-3 text-right">Limit</th>
                            <th scope="col" className="pr-3 text-right">Tolerance</th>
                            <th scope="col" className="pr-3">Status</th>
                            <th scope="col" className="pr-3">Trend</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 border-t border-slate-100">
                          {group.rams.map((ram) => {
                            const chip = RAG_STYLES[ram.status];
                            const trend = TREND_ARROW[ram.trend];
                            return (
                              <tr key={ram.id}>
                                <td className="px-3 py-1.5 font-medium text-slate-900">
                                  {ram.status === "green" ? (
                                    ram.name
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPathTarget({ targetType: "ram", targetId: ram.id, label: ram.name, owner: ram.owner })
                                      }
                                      className="text-left text-indigo-700 underline decoration-indigo-300 underline-offset-2"
                                    >
                                      {ram.name}
                                    </button>
                                  )}
                                </td>
                                <td className="pr-3 text-right font-semibold text-slate-900">{ram.valueText}</td>
                                <td className="pr-3 text-right text-slate-600">{ram.limitText}</td>
                                <td className="pr-3 text-right text-slate-600">{ram.toleranceText}</td>
                                <td className="pr-3">
                                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${chip.badge} ${chip.badgeText}`}>
                                    {ram.status}
                                  </span>
                                </td>
                                <td className="pr-3">
                                  <span title={trend.label} aria-label={trend.label} className={`font-bold ${trend.className}`}>
                                    {trend.arrow}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {group.controls.length > 0 ? (
                    <div className="border-t border-slate-100 px-3 py-1.5">
                      <button
                        type="button"
                        aria-expanded={showControls}
                        onClick={() => setExpandedSub(showControls ? null : idx)}
                        className="text-[11.5px] font-semibold text-slate-600 hover:text-slate-900"
                      >
                        {showControls ? "▴ Hide" : "▾ Show"} {group.controls.length} controls
                      </button>
                      {showControls ? (
                        <ul className="mt-1 space-y-0.5 pb-1 text-[11.5px]">
                          {group.controls.map((c) => (
                            <li key={c.id} className="flex justify-between gap-2">
                              <span className="text-slate-700">
                                <span className="font-mono text-[10.5px] text-slate-500">{c.id}</span> {c.name}
                                {c.tier === "secondary" ? <span className="text-slate-400"> (secondary)</span> : null}
                              </span>
                              <span
                                className={`shrink-0 font-semibold ${
                                  c.result === "not_effective" ? "text-red-700" : c.result === "partially_effective" ? "text-amber-700" : c.result ? "text-emerald-700" : "text-slate-500"
                                }`}
                              >
                                {c.result ? RESULT_TEXT[c.result] : "not tested"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <DrillSection title="Control effectiveness">
          <p className="text-[13px] font-semibold text-slate-800">
            Critical controls effective: {drill.effectivePct}%
            {drill.previousEffectivePct !== null ? (
              <span className="font-normal text-slate-600">
                {" "}
                ({drill.previousLabel}: {drill.previousEffectivePct}%)
              </span>
            ) : null}
          </p>
          {drill.weakControls.length > 0 ? (
            <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {drill.weakControls.map((control) => (
                <li key={control.id} className="px-3 py-2 text-[12px] text-slate-700">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className="font-mono text-[11px] text-slate-500">{control.id}</span>
                    <span className="font-semibold text-slate-900">{control.name}</span>
                    <span className="font-semibold text-red-700">{RESULT_LABEL[control.result]}</span>
                    <span className="text-slate-500">Last tested {formatDate(control.lastTested)}</span>
                  </div>
                  <p className="mt-0.5">{control.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-slate-600">All critical controls tested effective.</p>
          )}
        </DrillSection>

        <DrillSection title="Testing & evidence">
          <dl className="grid grid-cols-2 gap-3 text-[12px] md:grid-cols-4">
            <div>
              <dt className="text-slate-500">Critical controls</dt>
              <dd className="font-semibold text-slate-900">{tests.criticalCount}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Tests due in 30 days</dt>
              <dd className="font-semibold text-slate-900">{tests.dueNext30Days}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Tests overdue</dt>
              <dd className={`font-semibold ${tests.overdue.length ? "text-red-700" : "text-slate-900"}`}>
                {tests.overdue.length}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Latest evidence</dt>
              <dd className="font-semibold text-slate-900">
                {tests.latestEvidenceDate ? formatDate(tests.latestEvidenceDate) : "None on record"}
              </dd>
            </div>
          </dl>
          {tests.overdue.map((row) => (
            <p key={row.id} className="mt-2 text-[12px] text-red-700">
              Overdue: {row.id} {row.name}, due {formatDate(row.dueDate)}
            </p>
          ))}
          {tile.colour === "green" && tests.withoutEvidence.length > 0 ? (
            <p className="mt-2 rounded border border-amber-300 bg-amber-50 px-2 py-1.5 text-[12px] font-medium text-amber-900">
              ⚠ Green without evidence: {tests.withoutEvidence.map((c) => c.name).join(", ")} have no evidence artefact
              this cycle.
            </p>
          ) : null}
          {tile.colour !== "green" && tests.withoutEvidence.length > 0 ? (
            <p className="mt-2 text-[12px] text-amber-800">
              No evidence artefact this cycle: {tests.withoutEvidence.map((c) => c.name).join(", ")}.
            </p>
          ) : null}
          {domain.crsa ? (
            <div className="mt-3">
              <ExpandButton open={showCrsa} onClick={() => setShowCrsa((v) => !v)}>
                CRSA controls
              </ExpandButton>
              {showCrsa ? (
                <div className="mt-3">
                  {precedentMatches.map((m) => (
                    <PrecedentBanner key={m.precedent.id} precedent={m.precedent} crsaRef={m.crsaRef} />
                  ))}
                  <CrsaTable area={domain.crsa} domainName={tile.label} />
                </div>
              ) : null}
            </div>
          ) : null}
        </DrillSection>

        {domain.remediation ? (
          <DrillSection title="Remediation">
            <RemediationTimeline domainName={tile.label} plan={domain.remediation} embedded />
          </DrillSection>
        ) : null}
        </div>
        <aside className="min-w-0 space-y-4 border-t border-slate-200 p-4 sm:p-[18px] xl:col-span-4 xl:border-l xl:border-t-0">
        <DrillSection title="Trend" first>
          <ol className="flex flex-wrap items-center gap-1.5">
            {drill.history.map((point, i) => (
              <li key={point.period} className="flex items-center gap-1.5">
                {i > 0 ? <span className="text-slate-400" aria-hidden="true">→</span> : null}
                <span className="text-[11px] text-slate-600">{point.label}</span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${RAG_STYLES[point.colour].badge} ${RAG_STYLES[point.colour].badgeText}`}>
                  {point.colour}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12.5px] text-slate-700">{drill.trendCause}</p>
          {drill.earlyWarning ? (
            <p className={`mt-1 text-[12px] ${drill.earlyWarning.flagged ? "font-medium text-amber-800" : "text-slate-600"}`}>
              {drill.earlyWarning.text}
            </p>
          ) : null}
        </DrillSection>

        <DrillSection title="Incidents">
          {drill.incidents.length === 0 ? (
            <p className="text-xs text-slate-600">No open or new {sevOneName} or {sevTwoName} incidents.</p>
          ) : (
            <ul className="space-y-2">
              {drill.incidents.map((incident) => (
                <li key={incident.id} className="rounded-lg border border-slate-200 px-3 py-2 text-[12px] text-slate-700">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className="font-bold text-slate-900">{incident.severity}</span>
                    <span className="font-semibold text-slate-900">{incident.title}</span>
                    <span className="text-slate-500">
                      {formatDate(incident.date)} · {incident.status}
                    </span>
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {incident.links.map((link) => (
                      <li key={link.controlId}>
                        {link.controlId} {link.controlName}:{" "}
                        <span className={`font-semibold ${WORKED_LABEL[link.worked].className}`}>
                          {WORKED_LABEL[link.worked].text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </DrillSection>

        <DrillSection title="Path to green">
          {tile.colour === "green" && paths.length === 0 ? (
            <p className="text-[12.5px] text-slate-700">Within appetite. No path to green is needed this month.</p>
          ) : paths.length === 0 ? (
            <p className="text-[12.5px] font-semibold text-red-700">No path to green</p>
          ) : (
            <ul className="space-y-1.5">
              {paths.map((p) => (
                <li key={p.id} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[12px] text-slate-700">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">{p.targetId}</span>
                    <span>
                      {p.amberDate ? `Amber by ${formatDate(p.amberDate)} · ` : ""}Green by <b>{formatDate(p.targetDate)}</b>
                      {p.originalTargetDate ? ` (was ${formatDate(p.originalTargetDate)})` : ""}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-slate-600">{pathSummaryText(p)}</div>
                  <div className="text-[11px] text-slate-500">Owner: {ownerLabel(p.owner)}</div>
                </li>
              ))}
            </ul>
          )}
        </DrillSection>
        </aside>
      </div>

      {pathTarget ? <PathToGreenDrawer target={pathTarget} onClose={() => setPathTarget(null)} /> : null}
    </div>
  );
}
