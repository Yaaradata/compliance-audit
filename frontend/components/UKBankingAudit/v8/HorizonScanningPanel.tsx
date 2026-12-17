"use client";

import { useState } from "react";
import { formatDate } from "@/lib/ukbankingaudit/v8/boardView";
import { categoryLabel } from "@/lib/ukbankingaudit/v8/config";
import { ASSESSMENT_WINDOW_DAYS, HORIZON_ITEMS } from "@/lib/ukbankingaudit/v8/data/horizon";
import type { DispositionKind } from "@/lib/ukbankingaudit/v8/dispositions";
import { horizonItemToSignal } from "@/lib/ukbankingaudit/v8/horizonSignals";
import { ownerLabel } from "@/lib/ukbankingaudit/v8/firmSetup";
import { addDisposition, setHorizonRelevance } from "@/lib/ukbankingaudit/v8/riskStore";
import type { BoardSignal, HorizonItem } from "@/lib/ukbankingaudit/v8/types";
import { HorizonCard } from "./HorizonCard";
import { SignalInvestigationDrawer } from "./SignalInvestigationDrawer";
import { useRiskState } from "./useRiskStore";

type Props = {
  /** Kept for the board's call signature; internal detections are not shown here. */
  signals?: BoardSignal[];
  /** Domain open on the left categories panel. Null means firm-wide. */
  expandedId: string | null;
  onClearDomain: () => void;
};

type TabId = "all" | HorizonItem["type"];

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "regulatory", label: "Regulatory change" },
  { id: "industry", label: "Industry events" },
  { id: "competition", label: "Competition" },
  { id: "emerging", label: "Emerging risks" },
];

const KICKER: Record<HorizonItem["type"], string> = {
  regulatory: "Regulatory change",
  industry: "Industry event",
  competition: "Competition",
  emerging: "Emerging risk",
};

const RELEVANCE: { value: HorizonItem["relevance"]; label: string }[] = [
  { value: "not_assessed", label: "Not assessed" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

/** Newest first, so the board sees the latest external change at the top. */
const ITEMS = [...HORIZON_ITEMS].sort((a, b) => b.date.localeCompare(a.date));

/**
 * The external environment only: regulatory change, industry events, competition
 * and emerging risks, each sourced and dated. Internal detections and the
 * enforcement applicability queue live on RCSA Coverage and AI Insights.
 */
export function HorizonScanningPanel({ expandedId, onClearDomain }: Props) {
  const [tab, setTab] = useState<TabId>("all");
  const [open, setOpen] = useState<{ signal: BoardSignal; action: DispositionKind | null } | null>(null);
  const { relevance, dispositions } = useRiskState();

  const inScope = ITEMS.filter((item) => !expandedId || item.categoryId === expandedId);
  const shown = inScope.filter((item) => tab === "all" || item.type === tab);
  const count = (id: TabId) => (id === "all" ? inScope.length : inScope.filter((item) => item.type === id).length);
  const assessed = inScope.filter((item) => (relevance[item.id] ?? item.relevance) !== "not_assessed").length;

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-2 flex shrink-0 items-baseline justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900">Horizon Scanning</h2>
        <span className="text-[11px] text-slate-500" title={`Items are assessed within ${ASSESSMENT_WINDOW_DAYS} days of publication`}>
          {assessed} of {inScope.length} assessed · {inScope.length - assessed} within the {ASSESSMENT_WINDOW_DAYS}-day window
        </span>
      </div>

      <div role="tablist" aria-label="Horizon scanning filter" className="mb-3 flex shrink-0 flex-wrap gap-1">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
              tab === id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {label} <span className={tab === id ? "text-slate-300" : "text-slate-400"}>{count(id)}</span>
          </button>
        ))}
      </div>

      {expandedId ? (
        <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2 text-[12px] text-slate-600">
          <span>
            Showing: <span className="font-semibold text-slate-800">{categoryLabel(expandedId)}</span>
          </span>
          <button
            type="button"
            onClick={onClearDomain}
            className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            clear
          </button>
        </div>
      ) : null}

      {tab === "regulatory" || tab === "all" ? (
        <p className="mb-2 shrink-0 text-[11px] leading-snug text-slate-500">
          Enforcement actions shown are those published in the 18 months to 5 Nov 2026. Those that reach controls we
          own are assessed on RCSA Coverage.
        </p>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1">
        <div className="flex flex-col gap-2.5 pb-1">
          {shown.length === 0 ? (
            <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-4 text-[13px] font-medium text-slate-600">
              Nothing in this view for the current selection.
            </div>
          ) : null}

          {shown.map((item) => {
            const signal = horizonItemToSignal(item);
            const selectId = `relevance-${item.id}`;
            return (
              <HorizonCard
                key={item.id}
                kicker={KICKER[item.type]}
                title={item.title}
                source={item.source}
                sourceUrl={item.sourceUrl || undefined}
                date={formatDate(item.date)}
                summary={item.summary}
                categoryLabel={categoryLabel(item.categoryId)}
                owner={item.owner ? ownerLabel(item.owner) : undefined}
                onInvestigate={() => setOpen({ signal, action: null })}
                onAccept={() => setOpen({ signal, action: "accept" })}
              >
                <div className="mt-2 flex items-center gap-2">
                  <label htmlFor={selectId} className="text-[11px] font-semibold text-slate-700">
                    Likely to affect us?
                  </label>
                  <select
                    id={selectId}
                    value={relevance[item.id] ?? item.relevance}
                    onChange={(e) => setHorizonRelevance(item.id, e.target.value as HorizonItem["relevance"])}
                    className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] text-slate-700"
                  >
                    {RELEVANCE.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </HorizonCard>
            );
          })}
        </div>
      </div>

      {open ? (
        <SignalInvestigationDrawer
          signal={open.signal}
          precedent={undefined}
          auditEntries={dispositions[open.signal.id] ?? []}
          initialAction={open.action}
          onRecord={addDisposition}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}
