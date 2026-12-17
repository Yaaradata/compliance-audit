"use client";

import { useEffect, useState } from "react";
import {
  categoryRuleText,
  severityLabel,
  taxonomyCounts,
  type FirmAggregationRule,
} from "@/lib/ukbankingaudit/v8/config";
import { computeFirmPosture } from "@/lib/ukbankingaudit/v8/engine";
import { INHERENT_RATINGS, level2Of } from "@/lib/ukbankingaudit/v8/firmSetup";
import { APPROVED_FIRM_SETTINGS, resetFirmSettings, setFirmSettings } from "@/lib/ukbankingaudit/v8/riskStore";
import { useRiskState } from "./useRiskStore";

const RULES: FirmAggregationRule[] = ["anyRed", "twoReds", "threeAmbersOrOneRed"];
const LEVELS = [1, 2, 3] as const;
const LEVEL_MEANING: Record<1 | 2 | 3, string> = { 1: "Most serious", 2: "Serious", 3: "Minor" };
const MAX_NAME = 20;

/** Why a set of severity names cannot be applied, or null if they can. */
function severityNamesProblem(names: string[]): string | null {
  const clean = names.map((n) => n.trim());
  if (clean.some((n) => !n)) return "Every level needs a name.";
  if (clean.some((n) => n.length > MAX_NAME)) return `Keep each name to ${MAX_NAME} characters.`;
  if (new Set(clean.map((n) => n.toLowerCase())).size !== clean.length) return "Each level needs a different name.";
  return null;
}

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
  const appliedNames = LEVELS.map((l) => severityLabel(l, config));
  const [names, setNames] = useState<string[]>(appliedNames);
  const [notice, setNotice] = useState<{ section: "rule" | "severity" | "reset"; text: string } | null>(null);
  const [openL1, setOpenL1] = useState<string | null>(null);

  const ruleDirty =
    amber !== config.categoryRatingRule.amberThreshold || red !== config.categoryRatingRule.redThreshold;
  const ruleProblem =
    !Number.isFinite(amber) || !Number.isFinite(red) || amber < 1 || amber > 100 || red < 1 || red > 100
      ? "Use a whole percentage from 1 to 100."
      : red > amber
        ? "Red must be at or below amber."
        : null;
  const namesDirty = names.some((n, i) => n.trim() !== appliedNames[i]);
  const namesProblem = severityNamesProblem(names);

  const applyRule = () => {
    if (ruleProblem || !ruleDirty) return;
    setFirmSettings({ amberThreshold: amber, redThreshold: red });
    setNotice({ section: "rule", text: `Applied: amber below ${amber}%, red below ${red}%. Every screen is re-rated.` });
  };
  const applyNames = () => {
    if (namesProblem || !namesDirty) return;
    const clean = names.map((n) => n.trim());
    setFirmSettings({ severityLabels: Object.fromEntries(clean.map((n, i) => [n, LEVELS[i]])) as Record<string, 1 | 2 | 3> });
    setNames(clean);
    setNotice({ section: "severity", text: `Applied: ${clean.join(", ")}. Every screen and the CRO Report now use these names.` });
  };
  const resetAll = () => {
    resetFirmSettings();
    setAmber(APPROVED_FIRM_SETTINGS.amberThreshold);
    setRed(APPROVED_FIRM_SETTINGS.redThreshold);
    setNames(LEVELS.map((l) => severityLabel(l, APPROVED_FIRM_SETTINGS)));
    setNotice({ section: "reset", text: "Restored the approved settings on every screen." });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
                    onChange={() => {
                      setFirmSettings({ firmAggregationRule: rule });
                      setNotice(null);
                    }}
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
                  min={1}
                  max={100}
                  value={Number.isFinite(amber) ? amber : ""}
                  onChange={(e) => setAmber(e.target.valueAsNumber)}
                  onKeyDown={(e) => e.key === "Enter" && applyRule()}
                  className="w-24 rounded border border-slate-300 px-2 py-1"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="text-[11px] font-semibold text-slate-600">Red below</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={Number.isFinite(red) ? red : ""}
                  onChange={(e) => setRed(e.target.valueAsNumber)}
                  onKeyDown={(e) => e.key === "Enter" && applyRule()}
                  className="w-24 rounded border border-slate-300 px-2 py-1"
                />
              </label>
              <ApplyButton disabled={!ruleDirty || !!ruleProblem} onClick={applyRule} label="Apply thresholds" />
            </div>
            <StatusLine
              problem={ruleDirty ? ruleProblem : null}
              pending={ruleDirty && !ruleProblem}
              notice={notice?.section === "rule" ? notice.text : null}
            />
          </section>

          <section>
            <h3 className="text-[13px] font-bold text-slate-900">Incident severity scale</h3>
            <p className="text-slate-600">
              The firm&apos;s own names for how serious an incident is. Most serious and Serious incidents reach the board
              and count in the category rule; Minor ones stay in the register.
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-3">
              {LEVELS.map((level, i) => (
                <label key={level} className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-slate-600">{LEVEL_MEANING[level]}</span>
                  <input
                    value={names[i]}
                    maxLength={MAX_NAME + 5}
                    onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                    onKeyDown={(e) => e.key === "Enter" && applyNames()}
                    aria-label={`Name for ${LEVEL_MEANING[level].toLowerCase()} incidents`}
                    className="w-28 rounded border border-slate-300 px-2 py-1"
                  />
                </label>
              ))}
              <ApplyButton disabled={!namesDirty || !!namesProblem} onClick={applyNames} label="Apply names" />
            </div>
            <StatusLine
              problem={namesDirty ? namesProblem : null}
              pending={namesDirty && !namesProblem}
              notice={notice?.section === "severity" ? notice.text : null}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              In use now: {appliedNames.map((n, i) => `${n} = ${LEVEL_MEANING[LEVELS[i]].toLowerCase()}`).join(" · ")}.
            </p>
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
          <span className="text-[11px] text-slate-500" role="status">
            {notice?.section === "reset" ? (
              <span className="font-semibold text-emerald-700">✓ {notice.text}</span>
            ) : (
              "Changes are logged on the CRO's Reasonable Steps trail. Reset restores the approved settings."
            )}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Reset to approved
          </button>
        </footer>
      </aside>
    </div>
  );
}

function ApplyButton({ disabled, onClick, label }: { disabled: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-md bg-slate-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
    >
      {label}
    </button>
  );
}

function StatusLine({ problem, pending, notice }: { problem: string | null; pending: boolean; notice: string | null }) {
  if (problem) return <p className="mt-1 text-[11px] font-semibold text-red-700" role="alert">{problem}</p>;
  if (pending) return <p className="mt-1 text-[11px] font-semibold text-amber-700">Not applied yet. Press Apply to use it on every screen.</p>;
  if (notice) return <p className="mt-1 text-[11px] font-semibold text-emerald-700" role="status">✓ {notice}</p>;
  return null;
}
