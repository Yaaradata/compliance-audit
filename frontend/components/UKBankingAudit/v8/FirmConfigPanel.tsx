"use client";

import { useEffect, useState } from "react";
import {
  categoryRuleText,
  severityScaleText,
  taxonomyCounts,
  type FirmAggregationRule,
} from "@/lib/ukbankingaudit/v8/config";
import { computeFirmPosture } from "@/lib/ukbankingaudit/v8/engine";
import { INHERENT_RATINGS, level2Of } from "@/lib/ukbankingaudit/v8/firmSetup";
import { resetFirmSettings, setFirmSettings } from "@/lib/ukbankingaudit/v8/riskStore";
import { useRiskState } from "./useRiskStore";

const RULES: FirmAggregationRule[] = ["anyRed", "twoReds", "threeAmbersOrOneRed"];

/** One-line summary for the board header: what this firm has configured. */
export function FirmConfigSummary({ onOpen }: { onOpen: () => void }) {
  const { data } = useRiskState();
  const counts = taxonomyCounts(data.config);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50"
    >
      <span aria-hidden="true">⚙</span>
      Firm configuration · {counts.level1} Level-1 risks
    </button>
  );
}

/**
 * What a bank configures: its risk taxonomy, the firm and category rules, and its
 * severity scale. Rule changes apply on screen at once and re-rate every view.
 */
export function FirmConfigPanel({ onClose }: { onClose: () => void }) {
  const { data } = useRiskState();
  const { config } = data;
  const counts = taxonomyCounts(config);
  const posture = computeFirmPosture(config.currentPeriod, data);
  const [amber, setAmber] = useState(config.categoryRatingRule.amberThreshold);
  const [red, setRed] = useState(config.categoryRatingRule.redThreshold);
  const [openL1, setOpenL1] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const severityEntries = Object.entries(config.severityLabels).sort((a, b) => a[1] - b[1]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30" onClick={onClose}>
      <aside
        role="dialog"
        aria-label="Firm configuration"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col overflow-hidden bg-white shadow-xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Firm configuration</div>
            <h2 className="mt-0.5 text-base font-bold text-slate-900">Set per client, applied to every screen</h2>
            <p className="mt-0.5 text-[12px] text-slate-600">
              Changes here re-rate the Board View, Risk Appetite, Controls &amp; Incidents and the CRO Report for this
              session.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            ✕ Close
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4 text-[12.5px]">
          <section>
            <h3 className="text-[13px] font-bold text-slate-900">Firm rule</h3>
            <p className="text-slate-600">How Level-1 ratings roll up to the firm rating.</p>
            <div className="mt-2 space-y-1.5">
              {RULES.map((rule) => (
                <label key={rule} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    name="firm-rule"
                    checked={config.firmAggregationRule === rule}
                    onChange={() => setFirmSettings({ firmAggregationRule: rule })}
                  />
                  <span>{config.firmAggregationDescriptions[rule]}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-slate-700">
              Firm rating now: <b className="uppercase">{posture.colour}</b>
              {posture.drivingCategories.length > 0
                ? `, driven by ${posture.drivingCategories.map((c) => c.label).join(" and ")}`
                : ""}
              .
            </p>
          </section>

          <section>
            <h3 className="text-[13px] font-bold text-slate-900">Category rule</h3>
            <p className="text-slate-600">{categoryRuleText(config)}</p>
            <div className="mt-2 flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-0.5">
                <span className="text-[11px] font-semibold text-slate-600">Amber below (% critical controls effective)</span>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={amber}
                  onChange={(e) => setAmber(Number(e.target.value))}
                  className="w-24 rounded border border-slate-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="text-[11px] font-semibold text-slate-600">Red below</span>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={red}
                  onChange={(e) => setRed(Number(e.target.value))}
                  className="w-24 rounded border border-slate-300 px-2 py-1"
                />
              </label>
              <button
                type="button"
                onClick={() => setFirmSettings({ amberThreshold: amber, redThreshold: Math.min(red, amber) })}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-slate-800"
              >
                Apply
              </button>
            </div>
          </section>

          <section>
            <h3 className="text-[13px] font-bold text-slate-900">Incident severity scale</h3>
            <p className="text-slate-600">The firm&apos;s own labels, mapped to the three levels the board view uses.</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {severityEntries.map(([label, level]) => (
                <label key={level} className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-slate-600">Level {level}</span>
                  <input
                    defaultValue={label}
                    onBlur={(e) => {
                      const next = e.target.value.trim();
                      if (!next || next === label) return;
                      const labels = Object.fromEntries(
                        severityEntries.map(([l, lv]) => [lv === level ? next : l, lv]),
                      ) as Record<string, 1 | 2 | 3>;
                      setFirmSettings({ severityLabels: labels });
                    }}
                    className="w-24 rounded border border-slate-300 px-2 py-1"
                  />
                </label>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{severityScaleText(config)}. Only levels 1 and 2 reach the board.</p>
          </section>

          <section>
            <h3 className="text-[13px] font-bold text-slate-900">Risk taxonomy</h3>
            <p className="text-slate-600">
              {counts.level1} Level-1 · {counts.level2} Level-2 · {counts.level3} Level-3 risks. Inherent rating from the
              last RCSA; residual rating is calculated each month.
            </p>
            <ul className="mt-2 divide-y divide-slate-100 rounded-md border border-slate-200">
              {config.riskTaxonomy.map((l1) => {
                const isOpen = openL1 === l1.id;
                const ramCount = (l2: string) =>
                  data.rams.filter((r) => r.categoryId === l1.id && level2Of(r, config) === l2).length;
                const controlCount = (l2: string) =>
                  data.controls.filter((c) => c.categoryId === l1.id && level2Of(c, config) === l2).length;
                return (
                  <li key={l1.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenL1(isOpen ? null : l1.id)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50"
                    >
                      <span className="font-semibold text-slate-900">{l1.label}</span>
                      <span className="text-[11px] text-slate-500">
                        Inherent {INHERENT_RATINGS[l1.id] ?? "not set"} · {l1.children?.length ?? 0} Level-2 {isOpen ? "▴" : "▾"}
                      </span>
                    </button>
                    {isOpen ? (
                      <ul className="space-y-1.5 bg-slate-50 px-3 py-2">
                        {(l1.children ?? []).map((l2) => (
                          <li key={l2.id}>
                            <div className="flex justify-between gap-2">
                              <span className="font-medium text-slate-800">{l2.label}</span>
                              <span className="text-[11px] text-slate-500">
                                {ramCount(l2.label)} metrics · {controlCount(l2.label)} controls
                              </span>
                            </div>
                            {l2.children?.length ? (
                              <div className="pl-3 text-[11px] text-slate-500">
                                Level 3: {l2.children.map((l3) => l3.label).join(" · ")}
                              </div>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-slate-200 px-5 py-3">
          <span className="text-[11px] text-slate-500">Approved settings are restored with Reset.</span>
          <button
            type="button"
            onClick={() => {
              resetFirmSettings();
              setAmber(95);
              setRed(85);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset to approved
          </button>
        </footer>
      </aside>
    </div>
  );
}
