// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- legacy untyped module; full typing is out of scope for lint cleanup
// @ts-nocheck
'use client';

import React, { useState, useMemo, useCallback, useReducer } from 'react';
import mockDataV2 from '@/lib/ukbankingaudit/mockDataV2';
import mockDataV3 from '@/lib/ukbankingaudit/mockDataV3';
import mockDataV4 from '@/lib/ukbankingaudit/mockDataV4';
import mockDataV5 from '@/lib/ukbankingaudit/mockDataV5';
import mockDataV6 from '@/lib/ukbankingaudit/mockDataV6';
import mockDataV7 from '@/lib/ukbankingaudit/mockDataV7';
import mockDataV8 from '@/lib/ukbankingaudit/mockDataV8';
import {
  getUkAuditUi,
  computeRssScore,
  WhatChangedFromLastReview,
  RssDecomposition,
  GeneratedNarrative,
} from '@/components/UKBankingAudit/v3';
import {
  CROBoardViewV4,
} from '@/components/UKBankingAudit/v4';
import {
  CROBoardViewV5,
} from '@/components/UKBankingAudit/v5';
import {
  CROBoardViewV6,
} from '@/components/UKBankingAudit/v6';
import {
  CROBoardViewV7,
} from '@/components/UKBankingAudit/v7';
import {
  CROBoardViewV8,
} from '@/components/UKBankingAudit/v8';
import { PrecedentDetailContent } from '@/components/UKBankingAudit/v5/drawers/PrecedentDetailContent';
import { DerivationDetailContent } from '@/components/UKBankingAudit/v5/drawers/DerivationDetailContent';
import { StatusEvidenceDetailContent } from '@/components/UKBankingAudit/v5/drawers/StatusEvidenceDetailContent';
import { CrsaRefDetailContent } from '@/components/UKBankingAudit/v5/drawers/CrsaRefDetailContent';
import { PrecedentDetailContent as PrecedentDetailContentV6 } from '@/components/UKBankingAudit/v6/drawers/PrecedentDetailContent';
import { DerivationDetailContent as DerivationDetailContentV6 } from '@/components/UKBankingAudit/v6/drawers/DerivationDetailContent';
import { StatusEvidenceDetailContent as StatusEvidenceDetailContentV6 } from '@/components/UKBankingAudit/v6/drawers/StatusEvidenceDetailContent';
import { CrsaRefDetailContent as CrsaRefDetailContentV6 } from '@/components/UKBankingAudit/v6/drawers/CrsaRefDetailContent';
import { PrecedentDetailContent as PrecedentDetailContentV7 } from '@/components/UKBankingAudit/v7/drawers/PrecedentDetailContent';
import { DerivationDetailContent as DerivationDetailContentV7 } from '@/components/UKBankingAudit/v7/drawers/DerivationDetailContent';
import { StatusEvidenceDetailContent as StatusEvidenceDetailContentV7 } from '@/components/UKBankingAudit/v7/drawers/StatusEvidenceDetailContent';
import { CrsaRefDetailContent as CrsaRefDetailContentV7 } from '@/components/UKBankingAudit/v7/drawers/CrsaRefDetailContent';
import { PrecedentDetailContent as PrecedentDetailContentV8 } from '@/components/UKBankingAudit/v8/drawers/PrecedentDetailContent';
import { DerivationDetailContent as DerivationDetailContentV8 } from '@/components/UKBankingAudit/v8/drawers/DerivationDetailContent';
import { StatusEvidenceDetailContent as StatusEvidenceDetailContentV8 } from '@/components/UKBankingAudit/v8/drawers/StatusEvidenceDetailContent';
import { CrsaRefDetailContent as CrsaRefDetailContentV8 } from '@/components/UKBankingAudit/v8/drawers/CrsaRefDetailContent';
import { resolveV5Entity } from '@/lib/ukbankingaudit/v5/resolveV5Entity';
import { resolveV6Entity } from '@/lib/ukbankingaudit/v6/resolveV6Entity';
import { resolveV7Entity } from '@/lib/ukbankingaudit/v7/resolveV7Entity';
import { resolveV8Entity } from '@/lib/ukbankingaudit/v8/resolveV8Entity';

import {
  bindUkTraceMock,
  personas,
  navigationItems,
  croCategories,
  risks,
  controls,
  obligations,
  processes,
  processSteps,
  smfHolders,
  actors,
  kris,
  riskAppetiteMetrics,
  consumerOutcomes,
  importantBusinessServices,
  coverageGaps,
  controlInstances,
  evidenceRecords,
  exceptions,
  issues,
  remediationActions,
  tests,
  workpapers,
  auditPacks,
  aiInsights,
  auditTrailEvents,
  metrics,
  riskAreas,
  controlObjectives,
  groupSetRequirements,
  crsaAttestationCycles,
  crsaAttestationLines,
  firmLevelRAG,
  whatChangedThisWeek,
  horizonScanItems,
  findingsLedger,
  amlAlertsByWeek,
  sarFilingsByWeek,
  eddPipelineItems,
  sanctionsScreeningMetrics,
  capacityVsDemandSeries,
  activeUkUi,
  findById,
  getRisk,
  getControl,
  getObligation,
  getIssue,
  getEvidence,
  getSMF,
  getActor,
  getProcessStep,
  getProcess,
  getKRI,
  getAppetite,
  getControlInstance,
  getException,
  getRemediation,
  getTest,
  getWorkpaper,
  getAuditPack,
  getInsight,
  getCoverageGap,
  getRiskArea,
  getControlObjective,
  getGSR,
  getCRSACycle,
  getAttestationLine,
  activeVariant,
} from '@/components/UKBankingAudit/ukTraceRuntime';
import {
  bandBg,
  bandDot,
  bandText,
  bandBar,
  Sparkline,
  StatusBadge,
  RACMRefBadge,
  CoverageMetric,
  EntityTypeBadge,
  EmptyState,
  PersonaStubLanding,
  RiskAreaTile,
  HorizonScannerPanel,
  FindingsLedger,
  QuarterlyReportGenerator,
  MLRO_DRILL_TARGETS,
  FinancialCrimeKRIStrip,
  AlertBacklogVsAppetite,
  SARTimelinessBand,
  EDDPipelineStatus,
  SanctionsScreeningPosture,
  CapacityVsDemandGauge,
  COVERAGE_LENSES,
  ForwardCoverageLens,
  CRSACoverageLens,
  ReverseCoverageQuery,
  CoverageGapPanel,
  RegChangeImpactLineage,
} from '@/components/UKBankingAudit/v5/screens/_shared';
import { SMCRReasonableStepsWorkspaceV5 } from '@/components/UKBankingAudit/v5/screens/SMCRReasonableStepsWorkspaceV5';
import { ObligationCoverageMapV5 } from '@/components/UKBankingAudit/v5/screens/ObligationCoverageMapV5';
import { MLROWorkspaceV5 } from '@/components/UKBankingAudit/v5/screens/MLROWorkspaceV5';
import { CRSACycleCockpitV5 } from '@/components/UKBankingAudit/v5/screens/CRSACycleCockpitV5';
import { AIInsightExplorerV5 } from '@/components/UKBankingAudit/v5/screens/AIInsightExplorerV5';
import { AIInsightDetailV5 } from '@/components/UKBankingAudit/v5/screens/AIInsightDetailV5';
import { resolveExplorerInsight } from '@/lib/ukbankingaudit/v5/aiContract';
import { runBoardDetectors } from '@/lib/ukbankingaudit/v5/detectors';
import { HeadOfERMWorkspaceV5 } from '@/components/UKBankingAudit/v5/screens/HeadOfERMWorkspaceV5';
import { SMCRReasonableStepsWorkspaceV6 } from '@/components/UKBankingAudit/v6/screens/SMCRReasonableStepsWorkspaceV6';
import { ObligationCoverageMapV6 } from '@/components/UKBankingAudit/v6/screens/ObligationCoverageMapV6';
import { MLROWorkspaceV6 } from '@/components/UKBankingAudit/v6/screens/MLROWorkspaceV6';
import { CRSACycleCockpitV6 } from '@/components/UKBankingAudit/v6/screens/CRSACycleCockpitV6';
import { AIInsightExplorerV6 } from '@/components/UKBankingAudit/v6/screens/AIInsightExplorerV6';
import { AIInsightDetailV6 } from '@/components/UKBankingAudit/v6/screens/AIInsightDetailV6';
import { resolveExplorerInsight as resolveExplorerInsightV6 } from '@/lib/ukbankingaudit/v6/aiContract';
import { runBoardDetectors as runBoardDetectorsV6 } from '@/lib/ukbankingaudit/v6/detectors';
import { HeadOfERMWorkspaceV6 } from '@/components/UKBankingAudit/v6/screens/HeadOfERMWorkspaceV6';
import { SMCRReasonableStepsWorkspaceV7 } from '@/components/UKBankingAudit/v7/screens/SMCRReasonableStepsWorkspaceV7';
import { ObligationCoverageMapV7 } from '@/components/UKBankingAudit/v7/screens/ObligationCoverageMapV7';
import { MLROWorkspaceV7 } from '@/components/UKBankingAudit/v7/screens/MLROWorkspaceV7';
import { CRSACycleCockpitV7 } from '@/components/UKBankingAudit/v7/screens/CRSACycleCockpitV7';
import { AIInsightExplorerV7 } from '@/components/UKBankingAudit/v7/screens/AIInsightExplorerV7';
import { AIInsightDetailV7 } from '@/components/UKBankingAudit/v7/screens/AIInsightDetailV7';
import { resolveExplorerInsight as resolveExplorerInsightV7 } from '@/lib/ukbankingaudit/v7/aiContract';
import { runBoardDetectors as runBoardDetectorsV7 } from '@/lib/ukbankingaudit/v7/detectors';
import { HeadOfERMWorkspaceV7 } from '@/components/UKBankingAudit/v7/screens/HeadOfERMWorkspaceV7';
import { SMCRReasonableStepsWorkspaceV8 } from '@/components/UKBankingAudit/v8/screens/SMCRReasonableStepsWorkspaceV8';
import { ObligationCoverageMapV8 } from '@/components/UKBankingAudit/v8/screens/ObligationCoverageMapV8';
import { RiskAppetiteTabV8 } from '@/components/UKBankingAudit/v8/screens/RiskAppetiteTabV8';
import { ControlsIncidentsTabV8 } from '@/components/UKBankingAudit/v8/screens/ControlsIncidentsTabV8';
import { ObligationControlTests } from '@/components/UKBankingAudit/v8/coverage/ObligationControlTests';
import { MLROWorkspaceV8 } from '@/components/UKBankingAudit/v8/screens/MLROWorkspaceV8';
import { CRSACycleCockpitV8 } from '@/components/UKBankingAudit/v8/screens/CRSACycleCockpitV8';
import { AIInsightExplorerV8 } from '@/components/UKBankingAudit/v8/screens/AIInsightExplorerV8';
import { AIInsightDetailV8 } from '@/components/UKBankingAudit/v8/screens/AIInsightDetailV8';
import { resolveExplorerInsight as resolveExplorerInsightV8 } from '@/lib/ukbankingaudit/v8/aiContract';
import { runBoardDetectors as runBoardDetectorsV8 } from '@/lib/ukbankingaudit/v8/detectors';
import { HeadOfERMWorkspaceV8 } from '@/components/UKBankingAudit/v8/screens/HeadOfERMWorkspaceV8';

function bindUkMock(mock, variant = 'v2') {
  bindUkTraceMock(mock, variant);
}

bindUkMock(mockDataV2, 'v2');



// ─── Helper: lookups ──────────────────────────────────────────────────────
const getCROCategory = (id) => CRO_CATEGORIES[id] || (croCategories || []).find(c => c.id === id) || null;

// ─── Tone classes ─────────────────────────────────────────────────────────

const trendArrow = (trend) => ({
  improving: "↘",
  stable: "→",
  worsening: "↗",
  rapidly_worsening: "⇗",
}[trend] || "→");

const trendTone = (trend) => ({
  improving: "text-emerald-600",
  stable: "text-slate-500",
  worsening: "text-amber-600",
  rapidly_worsening: "text-rose-600",
}[trend] || "text-slate-500");

const severityBadge = (s) => ({
  critical: "bg-rose-100 text-rose-800 border border-rose-300",
  high: "bg-rose-100 text-rose-800 border border-rose-300",
  medium: "bg-amber-100 text-amber-800 border border-amber-300",
  low: "bg-slate-100 text-slate-700 border border-slate-300",
}[s] || "bg-slate-100 text-slate-700 border border-slate-300");

// ─── Tiny SVG sparkline ───────────────────────────────────────────────────

// ─── Status badge ─────────────────────────────────────────────────────────

// ─── Time-bound RAG badge (Pass 7.2) ──────────────────────────────────────
// Visually distinct from a static red — affordance is "managed-failure-on-plan",
// not "observed failure". Dashed border + clock icon + "[BAND] until DD-MMM" copy.
// Optional milestoneNarrative renders beneath; pass it on the CRO tile, not here.
const TimeBoundRAGBadge = ({ band = "red", untilDate, size = "sm" }) => {
  if (!untilDate) return null;
  const d = new Date(untilDate);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mmm = d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  const formatted = `${dd}-${mmm}`;
  const tone = bandBg(band);
  const dot = bandDot(band);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border-2 border-dashed px-2.5 py-0.5 ${size === "xs" ? "text-[10px]" : "text-[11px]"} font-bold tracking-tight ${tone}`}>
      <svg className="h-3 w-3 flex-shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 4.5v3.5l2.2 1.4" strokeLinecap="round" />
      </svg>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span className="uppercase">{band} until {formatted}</span>
    </span>
  );
};

// ─── Pass 7.3 primitives (CRSA-anchored monitoring) ───────────────────────
// All four are co-located with the rest of the primitive cluster so they
// stay close to Sparkline / StatusBadge / TimeBoundRAGBadge for discoverability.

// RACMRefBadge — small mono-font pill for AREA.RISK.OBJ.REQ (e.g. AML.01.05.02).

// ApplicabilityBadge — applicable / not_applicable / conditional.
const ApplicabilityBadge = ({ value = "applicable" }) => {
  const map = {
    applicable:     { label: "Applicable",     tone: "emerald" },
    not_applicable: { label: "Not Applicable", tone: "slate" },
    conditional:    { label: "Conditional",    tone: "amber" },
  }[value] || { label: value, tone: "slate" };
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-${map.tone}-100 text-${map.tone}-800 border border-${map.tone}-200`}>
      {map.label}
    </span>
  );
};

// OneLTwoLPair — paired-row component mirroring the CRSA per-area sheet
// column layout (1L ← left, 2L → right). Used inside the Per-Requirement
// Attestation View. Frequency / Nature-and-Approach values resolve from the
// FREQUENCY / NATURE_AND_APPROACH enum maps.
const OneLTwoLPair = ({ oneL, twoL, oneLEvidence = [] }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    {/* 1L — left */}
    <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/40 p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-800">{LINE_OF_DEFENCE['1L'].label}</span>
        <span className="text-[10px] text-slate-500">— operates the control</span>
      </div>
      {oneL ? (
        <div className="space-y-2.5 text-xs">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-0.5">Control Activity Undertaken</div>
            <p className="text-slate-800 leading-relaxed">{oneL.controlActivity || "—"}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <KVRow k="Responsibility" v={oneL.responsibilityRole || "—"} />
            <KVRow k="Frequency" v={(FREQUENCY[oneL.frequency] && FREQUENCY[oneL.frequency].label) || "—"} />
            <KVRow k="Nature & Approach" v={(NATURE_AND_APPROACH[oneL.natureAndApproach] && NATURE_AND_APPROACH[oneL.natureAndApproach].label) || "—"} />
            <KVRow k="Coverage Mode" v={oneL.coverageMode || "—"} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-0.5">Execution Evidence</div>
            {oneLEvidence.length ? (
              <ul className="text-slate-700 list-disc list-inside text-[11px] space-y-0.5">
                {oneLEvidence.map(eid => <li key={eid}>{eid}</li>)}
              </ul>
            ) : (
              <p className="text-slate-500 text-[11px]">No evidence references attached at this stage.</p>
            )}
          </div>
        </div>
      ) : <EmptyState message="No 1L block on this line." />}
    </div>

    {/* 2L — right */}
    <div className="rounded-xl border-2 border-violet-200 bg-violet-50/40 p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] uppercase tracking-wider font-bold text-violet-800">{LINE_OF_DEFENCE['2L'].label}</span>
        <span className="text-[10px] text-slate-500">— tests 1L operating it</span>
      </div>
      {twoL ? (
        <div className="space-y-2.5 text-xs">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-0.5">Monitoring &amp; Assurance Activity</div>
            <p className="text-slate-800 leading-relaxed">{twoL.monitoringActivity || "—"}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <KVRow k="Responsibility" v={twoL.responsibilityRole || "—"} />
            <KVRow k="Frequency" v={(FREQUENCY[twoL.frequency] && FREQUENCY[twoL.frequency].label) || "—"} />
          </div>
        </div>
      ) : <EmptyState message="No 2L monitoring activity on this line." />}
    </div>
  </div>
);


// ─── Three-dim signal bars (the AML-C002 visualisation) ───────────────────
const ThreeDimSignalBars = ({ threeDim }) => {
  if (!threeDim) return null;
  const dims = [
    { key: "operating", label: "Operating Rate", desc: "Did the control fire when expected?", data: threeDim.operating },
    { key: "catch", label: "Catch Rate", desc: "Did it catch what it was designed to catch?", data: threeDim.catch },
    { key: "evidence", label: "Evidence Completeness", desc: "Is the evidence captured to standard?", data: threeDim.evidence },
  ];
  return (
    <div className="space-y-3">
      {dims.map(d => (
        <div key={d.key} className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="text-sm font-semibold text-slate-900">{d.label}</div>
              <div className="text-xs text-slate-500">{d.desc}</div>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${bandText(d.data.band)}`}>{d.data.current}</div>
              <div className={`text-xs ${trendTone(d.data.trend)}`}>{trendArrow(d.data.trend)} {d.data.trend.replace("_", " ")}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full ${bandBar(d.data.band)} transition-all`} style={{ width: `${d.data.current}%` }} />
            </div>
            <Sparkline series={d.data.series} band={d.data.band} width={100} height={26} fill />
          </div>
        </div>
      ))}
    </div>
  );
};


// ============================================================================
// Pass 7.0 — Enumerations (verbatim from CRSA Tables sheet)
// ============================================================================

// Frequency — 11 values, exact CRSA Tables-sheet wording preserved as label
const FREQUENCY = {
  daily:            { id: 'daily',            label: 'Daily' },
  weekly:           { id: 'weekly',           label: 'Weekly' },
  every_two_weeks:  { id: 'every_two_weeks',  label: 'Every Two Weeks' },
  monthly:          { id: 'monthly',          label: 'Monthly' },
  every_two_months: { id: 'every_two_months', label: 'Every Two Months' },
  quarterly:        { id: 'quarterly',        label: 'Quarterly' },
  six_monthly:      { id: 'six_monthly',      label: 'Six-Monthly' },
  annually:         { id: 'annually',         label: 'Annually' },
  ad_hoc:           { id: 'ad_hoc',           label: 'Ad-Hoc, As Required' },
  other:            { id: 'other',            label: 'Other (include details)' },
  never:            { id: 'never',            label: 'Never' },
};

// Nature & Approach — 7 values, exact CRSA Tables-sheet wording preserved
const NATURE_AND_APPROACH = {
  manual_preventative:    { id: 'manual_preventative',    label: 'Manual - Preventative' },
  manual_detective:       { id: 'manual_detective',       label: 'Manual - Detective' },
  manual_corrective:      { id: 'manual_corrective',      label: 'Manual - Corrective' },
  automatic_preventative: { id: 'automatic_preventative', label: 'Automatic - Preventative' },
  automatic_detective:    { id: 'automatic_detective',    label: 'Automatic - Detective' },
  automatic_corrective:   { id: 'automatic_corrective',   label: 'Automatic - Corrective' },
  not_applicable:         { id: 'not_applicable',         label: 'Not Applicable' },
};

// Line of Defence
const LINE_OF_DEFENCE = {
  '1L': { id: '1L', label: '1st Line of Defence' },
  '2L': { id: '2L', label: '2nd Line of Defence — Monitoring & Assurance' },
  '3L': { id: '3L', label: '3rd Line of Defence — Internal Audit' },
};

// CRO Categories — 5 fixed, brief-mandated UK CRO taxonomy
const CRO_CATEGORIES = {
  financial:             { id: 'financial',             label: 'Financial Risk',
                           scope: 'Capital adequacy, liquidity, ICAAP / ILAAP / ICARA' },
  regulatory:            { id: 'regulatory',            label: 'Regulatory Risk',
                           scope: 'Compliance with FCA / PRA / PSR mandates in jurisdictions of operation' },
  conduct:               { id: 'conduct',               label: 'Conduct Risk',
                           scope: 'SMCR conduct rules, Consumer Duty (PRIN 12), vulnerable customer treatment' },
  fraud_financial_crime: { id: 'fraud_financial_crime', label: 'Fraud & Financial Crime Risk',
                           scope: 'AML / KYC / Sanctions / internal + external fraud' },
  cyber_op_resilience:   { id: 'cyber_op_resilience',   label: 'Cyber & Operational Resilience Risk',
                           scope: 'DORA-equivalent, third-party concentration, BCP, model risk, cyber' },
};

// ============================================================================
// Pass 7.0 — Single useReducer state shape (per spec §5.4, verbatim)
// ============================================================================

const initialUI = {
  activePersona: 'cro',                  // 'cro'|'head_of_erm'|'smf16'|'smf17' (Pass 7.1 — 4-persona array surfaced)
  activeScreen: 'croBoardView',          // Pass 7.2 — was 'riskPosture' (CRORiskPostureCockpit deleted).
  previousScreen: null,                  // last activeScreen before the most recent SET_ACTIVE_SCREEN
  drawer: { isOpen: false, entityType: null, entityId: null, sourceScreen: null, drillPath: [] },
  timeTravel: { mode: 'live', asOfDate: null },
  filterCROCategoryId: null,             // replaces filterDomain
  selection: {
    smfId: 'SMF17-PRIYA-PATEL',
    packId: 'AP-S165-FCC-001',
    testId: 'TEST-Q2-AML-002',
    cycleId: 'CYC-Q2-2026-AML',          // new
    gsrId: null,                         // new
    attestationLineId: null,             // new
    riskAreaId: null,                    // Pass 7.3 — drives LeadershipControlUniverse area-drill mode
  },
  pendingDecision: { id: null, rationale: '' },
};

// Lazy initializer: seeds smfTrails from smfHolders (preserves Pass 6 mutable pattern).
function initState() {
  const trails = {};
  smfHolders.forEach(s => {
    trails[s.id] = {
      awaiting: [...s.awaitingAcknowledgements],
      trail: [...s.reasonableStepsTrail],
      rss: { ...s.rss, components: { ...s.rss.components } },
    };
  });
  return {
    ui: { ...initialUI },
    domain: { smfTrails: trails },
  };
}

// ─── Reducer (action set per spec §5.4 + 3 minimal companion actions for legacy
//     selectedSMFId / selectedPackId / selectedTestId, flagged in read-out) ────
function reducer(state, action) {
  switch (action.type) {
    case 'SWITCH_PERSONA': {
      const p = (personas || []).find(x => x.id === action.personaId);
      // Pass 7.1 — new persona shape uses `defaultScreenId`.
      const nextScreen = p?.defaultScreenId || p?.defaultScreen || state.ui.activeScreen;
      return {
        ...state,
        ui: {
          ...state.ui,
          activePersona: action.personaId,
          previousScreen: null,
          activeScreen: nextScreen,
          drawer: { isOpen: false, entityType: null, entityId: null, sourceScreen: null, drillPath: [] },
        },
      };
    }
    case 'SET_ACTIVE_SCREEN':
      if (action.screen === state.ui.activeScreen) return state;
      return {
        ...state,
        ui: {
          ...state.ui,
          previousScreen: state.ui.activeScreen,
          activeScreen: action.screen,
        },
      };

    case 'OPEN_DRAWER':
      return {
        ...state,
        ui: {
          ...state.ui,
          drawer: {
            isOpen: true,
            entityType: action.entityType,
            entityId: action.entityId,
            sourceScreen: action.sourceScreen,
            drillPath: [],
          },
        },
      };

    case 'DRILL_FROM_DRAWER': {
      const prev = state.ui.drawer;
      const currentEntity = resolveEntity(prev.entityType, prev.entityId);
      const label = currentEntity?.title || currentEntity?.name || prev.entityId;
      return {
        ...state,
        ui: {
          ...state.ui,
          drawer: {
            ...prev,
            drillPath: [...prev.drillPath, { type: prev.entityType, id: prev.entityId, label }],
            entityType: action.entityType,
            entityId: action.entityId,
          },
        },
      };
    }

    case 'DRILL_BACK': {
      const prev = state.ui.drawer;
      if (!prev.drillPath.length) {
        return { ...state, ui: { ...state.ui, drawer: { ...prev, isOpen: false } } };
      }
      const last = prev.drillPath[prev.drillPath.length - 1];
      return {
        ...state,
        ui: {
          ...state.ui,
          drawer: {
            ...prev,
            entityType: last.type,
            entityId: last.id,
            drillPath: prev.drillPath.slice(0, -1),
          },
        },
      };
    }

    case 'CLOSE_DRAWER':
      return {
        ...state,
        ui: {
          ...state.ui,
          drawer: { isOpen: false, entityType: null, entityId: null, sourceScreen: null, drillPath: [] },
        },
      };

    case 'SET_TIME_TRAVEL':
      return {
        ...state,
        ui: {
          ...state.ui,
          timeTravel: { mode: action.mode, asOfDate: action.asOfDate ?? null },
        },
      };

    case 'SET_FILTER_CRO_CATEGORY':
      return { ...state, ui: { ...state.ui, filterCROCategoryId: action.categoryId } };

    case 'SELECT_CYCLE':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, cycleId: action.cycleId } } };

    case 'SELECT_GSR':
      return {
        ...state,
        ui: {
          ...state.ui,
          selection: {
            ...state.ui.selection,
            gsrId: action.gsrId,
            ...(action.cycleId ? { cycleId: action.cycleId } : {}),
          },
        },
      };

    case 'SELECT_ATTESTATION_LINE':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, attestationLineId: action.lineId } } };

    // Pass 7.3 — drives LeadershipControlUniverse area-drill mode + cockpit area click.
    case 'SELECT_RISK_AREA':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, riskAreaId: action.riskAreaId } } };

    case 'SET_PENDING_DECISION':
      return {
        ...state,
        ui: {
          ...state.ui,
          pendingDecision: { id: action.id, rationale: action.rationale ?? state.ui.pendingDecision.rationale ?? '' },
        },
      };

    case 'CAPTURE_SMF_DECISION': {
      // Mutates domain.smfTrails (existing Pass 6 mutable-trail pattern).
      const { smfId, awaiting } = action;
      const rationale = (state.ui.pendingDecision.rationale || '').trim();
      if (!rationale) return state; // noop without rationale (matches Pass 6 guard)
      const prevTrails = state.domain.smfTrails;
      const cur = { ...prevTrails[smfId] };
      cur.awaiting = cur.awaiting.filter(a => a.targetId !== awaiting.targetId);
      const newEvent = {
        timestamp: new Date().toISOString(),
        eventType: 'acknowledgement',
        label: `Acknowledged ${awaiting.targetType === 'issue' ? awaiting.targetId : awaiting.targetType + ' ' + awaiting.targetId}: ${rationale.slice(0, 80)}`,
        evidenceId: null,
      };
      cur.trail = [newEvent, ...cur.trail];
      cur.rss = {
        ...cur.rss,
        components: { ...cur.rss.components, issueAwareness: Math.min(100, cur.rss.components.issueAwareness + 14) },
      };
      cur.rss.score = computeRssScore(cur.rss.components, activeUkUi.rssComponents);
      cur.rss.band = cur.rss.score >= 80 ? 'green' : cur.rss.score >= 60 ? 'amber' : 'red';
      return {
        ...state,
        ui: { ...state.ui, pendingDecision: { id: null, rationale: '' } },
        domain: { ...state.domain, smfTrails: { ...prevTrails, [smfId]: cur } },
      };
    }

    case 'EXPAND_SAMPLE':
      // Pass 7.0 plumbing only: write-path acknowledged, no state mutation yet
      // (Pass 7.3 owns sample-expansion against attestation lines).
      return state;

    case 'GENERATE_QUARTERLY_REPORT':
      // Pass 7.0 plumbing only: write-path acknowledged, no state mutation yet
      // (Pass 7.3 owns the QuarterlyReportGenerator wiring).
      return state;

    // ─── Companion actions for legacy selection state (flagged in read-out) ──
    // The state shape lists selection.smfId/packId/testId; the spec §5.4 action
    // list does not enumerate setters for them. Pattern-mirroring SELECT_CYCLE
    // / SELECT_GSR / SELECT_ATTESTATION_LINE keeps zero-state-outside-reducer
    // honest. Confirm with founder; revisit in Pass 7.1.
    case 'SELECT_SMF':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, smfId: action.smfId } } };
    case 'SELECT_PACK':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, packId: action.packId } } };
    case 'SELECT_TEST':
      return { ...state, ui: { ...state.ui, selection: { ...state.ui.selection, testId: action.testId } } };

    default:
      return state;
  }
}

// resolveEntity needs to be visible to reducer (DRILL_FROM_DRAWER) — declared
// here since reducer is module-scope. Mirrors the App-body resolver.
function resolveEntity(type, id) {
  if (!type || !id) return null;
  if (
    type === 'precedent' ||
    type === 'derivation' ||
    type === 'statusEvidence' ||
    type === 'crsaRef'
  ) {
    if (type === 'crsaRef') {
      const line = getAttestationLine(id);
      if (line) return line;
      const gsrDirect = getGSR(id);
      if (gsrDirect) return gsrDirect;
      const gsrByRacm = (groupSetRequirements || []).find((g) => g.racmRef === id);
      if (gsrByRacm) return gsrByRacm;
    }
    return activeVariant === 'v8'
      ? resolveV8Entity(type, id, { getEvidence, getKRI, getControl })
      : activeVariant === 'v7'
      ? resolveV7Entity(type, id, { getEvidence, getKRI, getControl })
      : activeVariant === 'v6'
      ? resolveV6Entity(type, id, { getEvidence, getKRI, getControl })
      : resolveV5Entity(type, id, { getEvidence, getKRI, getControl });
  }
  return ({
    risk: getRisk, control: getControl, obligation: getObligation, issue: getIssue,
    evidence: getEvidence, smf: getSMF, auditPack: getAuditPack, aiInsight: getInsight,
    kri: getKRI,
    riskArea: getRiskArea, controlObjective: getControlObjective, gsr: getGSR,
    crsaCycle: getCRSACycle, attestationLine: getAttestationLine,
  }[type] || (() => null))(id);
}

// ─── Selectors (thin pure functions) ────────────────────────────────────────
const selectActivePersona       = (s) => s.ui.activePersona;
const selectActiveScreen        = (s) => s.ui.activeScreen;
const selectPreviousScreen      = (s) => s.ui.previousScreen;
const selectDrawer              = (s) => s.ui.drawer;
const selectTimeTravel          = (s) => s.ui.timeTravel;
const selectFilterCROCategoryId = (s) => s.ui.filterCROCategoryId;
const selectSelection           = (s) => s.ui.selection;
const selectSelectedSMFId       = (s) => s.ui.selection.smfId;
const selectSelectedPackId      = (s) => s.ui.selection.packId;
const selectSelectedTestId      = (s) => s.ui.selection.testId;
const selectSelectedCycleId     = (s) => s.ui.selection.cycleId;
const selectSelectedGSRId       = (s) => s.ui.selection.gsrId;
const selectSelectedLineId      = (s) => s.ui.selection.attestationLineId;
const selectPendingDecision     = (s) => s.ui.pendingDecision;
const selectSMFTrails           = (s) => s.domain.smfTrails;


// ─── App Component ────────────────────────────────────────────────────────
export default function UKBankingControlTrace({ variant = 'v2' } = {}) {
  bindUkMock(
    variant === 'v8' ? mockDataV8 : variant === 'v7' ? mockDataV7 : variant === 'v6' ? mockDataV6 : variant === 'v5' ? mockDataV5 : variant === 'v4' ? mockDataV4 : variant === 'v3' ? mockDataV3 : mockDataV2,
    variant,
  );
  // Pass 7.0 — single useReducer replaces 12 fragmented useState calls.
  const [state, dispatch] = useReducer(reducer, undefined, initState);

  // ── Selectors (read-side; cheap, called per render) ──────────────────────
  const activePersona       = selectActivePersona(state);
  const activeScreen        = selectActiveScreen(state);
  const previousScreen      = selectPreviousScreen(state);
  const drawer              = selectDrawer(state);
  const timeTravel          = selectTimeTravel(state);
  const filterCROCategoryId = selectFilterCROCategoryId(state);
  const selectedSMFId       = selectSelectedSMFId(state);
  const selectedPackId      = selectSelectedPackId(state);
  const selectedTestId      = selectSelectedTestId(state);
  // Pass 7.3 — CRSA selections.
  const selectedCycleId     = selectSelectedCycleId(state);
  const selectedGSRId       = selectSelectedGSRId(state);
  const selectedRiskAreaId  = state.ui.selection.riskAreaId;
  const pendingDecisionId   = selectPendingDecision(state).id;
  const decisionRationale   = selectPendingDecision(state).rationale;
  const smfTrails           = selectSMFTrails(state);

  // ── Adapter setters (preserve Pass 6 prop API for existing screens) ──────
  // These translate legacy setX(value) calls into typed dispatches so the
  // existing screen JSX keeps working unchanged. useCallback stabilises refs
  // so screens that memoise on setter identity don't thrash.
  const switchPersona      = useCallback((id)            => dispatch({ type: 'SWITCH_PERSONA', personaId: id }), []);
  const setActiveScreen    = useCallback((screen)        => dispatch({ type: 'SET_ACTIVE_SCREEN', screen }), []);
  const openDrawer         = useCallback((entityType, entityId, sourceScreen) =>
                                          dispatch({ type: 'OPEN_DRAWER', entityType, entityId, sourceScreen }), []);
  const drillFromDrawer    = useCallback((entityType, entityId) =>
                                          dispatch({ type: 'DRILL_FROM_DRAWER', entityType, entityId }), []);
  const drillBack          = useCallback(()              => dispatch({ type: 'DRILL_BACK' }), []);
  const closeDrawer        = useCallback(()              => dispatch({ type: 'CLOSE_DRAWER' }), []);
  const setSelectedSMFId   = useCallback((id)            => dispatch({ type: 'SELECT_SMF',  smfId:  id }), []);
  const setSelectedPackId  = useCallback((id)            => dispatch({ type: 'SELECT_PACK', packId: id }), []);
  const setSelectedTestId  = useCallback((id)            => dispatch({ type: 'SELECT_TEST', testId: id }), []);
  const setFilterDomain    = useCallback((categoryId)    => dispatch({ type: 'SET_FILTER_CRO_CATEGORY', categoryId }), []);
  // Pass 7.3 adapters for the CRSA cockpit / per-requirement drill chain.
  const setSelectedRiskAreaId = useCallback((id)         => dispatch({ type: 'SELECT_RISK_AREA', riskAreaId: id }), []);
  const setSelectedGSRId   = useCallback((id, cycleId)   => dispatch({ type: 'SELECT_GSR', gsrId: id, cycleId }), []);
  const setSelectedCycleId = useCallback((id)            => dispatch({ type: 'SELECT_CYCLE', cycleId: id }), []);
  const expandSample       = useCallback((lineId)        => dispatch({ type: 'EXPAND_SAMPLE', lineId }), []);
  const setPendingDecisionId = useCallback((id)          => dispatch({ type: 'SET_PENDING_DECISION', id, rationale: decisionRationale }),
                                          [decisionRationale]);
  const setDecisionRationale = useCallback((rationale)   => dispatch({ type: 'SET_PENDING_DECISION', id: pendingDecisionId, rationale }),
                                          [pendingDecisionId]);
  const captureSMFDecision = useCallback((smfId, awaiting) =>
                                          dispatch({ type: 'CAPTURE_SMF_DECISION', smfId, awaiting }), []);
  const toggleTimeTravel   = useCallback(() => {
    if (timeTravel.mode === 'live') dispatch({ type: 'SET_TIME_TRAVEL', mode: 'asOf', asOfDate: '2026-03-31' });
    else                            dispatch({ type: 'SET_TIME_TRAVEL', mode: 'live' });
  }, [timeTravel.mode]);

  const navItems = navigationItems.filter(n => n.visibleForPersonas.includes(activePersona));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className={variant === "v8" ? "px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-6 gap-y-2" : "px-6 py-3 flex items-center gap-6"}>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center text-white font-bold text-sm">RC</div>
            <div>
              <div className="text-sm font-semibold tracking-tight">RiskTrace<span className="text-indigo-600">.uk</span></div>
              <div className="text-[10px] text-slate-500 -mt-0.5">UK Banking Risk · Compliance · Audit</div>
            </div>
          </div>

          {/* Persona switcher */}
          <div className={`flex items-center gap-1 bg-slate-100 rounded-lg p-0.5${variant === "v8" ? " max-w-full overflow-x-auto" : ""}`}>
            {personas.map(p => (
              <button key={p.id} onClick={() => switchPersona(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition ${variant === "v8" ? "shrink-0 whitespace-nowrap " : ""}${activePersona === p.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
                {p.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className={variant === "v8" ? "flex-1 min-w-[180px] max-w-md" : "flex-1 max-w-md"}>
            <input type="text" placeholder="Search risks, controls, obligations, SMFs…" className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300" />
          </div>

          {/* Time travel */}
          <button onClick={toggleTimeTravel}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md">
            <span className={`h-1.5 w-1.5 rounded-full ${variant === "v8" ? "bg-slate-400" : timeTravel.mode === "live" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
            {variant === "v8" ? "Position as at 5 Nov 2026" : timeTravel.mode === "live" ? "Live · now" : `As of ${timeTravel.asOfDate}`}
          </button>

          {/* Independence mode — Pass 7.1: SMF16 (Head of Compliance Monitoring) carries the 2LoD badge. */}
          {activePersona === "smf16" && (
            <span className="px-2 py-1 text-[10px] font-bold tracking-wider bg-violet-100 text-violet-800 rounded border border-violet-200">2LoD COMPLIANCE</span>
          )}
        </div>

        {/* Nav */}
        <nav className={`px-6 flex items-center gap-1 border-t border-slate-100${variant === "v8" ? " overflow-x-auto" : ""}`}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setActiveScreen(n.screen)}
              className={`px-4 py-2 text-xs font-medium border-b-2 transition ${variant === "v8" ? "shrink-0 whitespace-nowrap " : ""}${activeScreen === n.screen ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
              {n.label}
            </button>
          ))}
          {variant === "v8" && (
            <button onClick={() => setActiveScreen("coverageMap")}
              className={`ml-auto shrink-0 whitespace-nowrap px-4 py-2 text-xs font-medium border-b-2 transition ${activeScreen === "coverageMap" ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-900"}`}>
              Reference ▸ RCSA Coverage
            </button>
          )}
        </nav>
      </header>

      {/* ── MAIN ────────────────────────────────────────────────────────── */}
      <main className="px-6 py-6">
        {/* Pass 7.1 — four SMF-aligned persona landings (stubs; Passes 7.2–7.4 fill them in). */}
        {/* Pass 7.2 — CROBoardView is now real (three-zone board view). */}
        {activeScreen === "croBoardView" && variant === "v8" && (
          <CROBoardViewV8 openDrawer={openDrawer} setActiveScreen={setActiveScreen} />
        )}
        {activeScreen === "riskAppetite" && variant === "v8" && <RiskAppetiteTabV8 />}
        {activeScreen === "controlsIncidents" && variant === "v8" && <ControlsIncidentsTabV8 />}
        {activeScreen === "croBoardView" && variant === "v7" && (
          <CROBoardViewV7 openDrawer={openDrawer} />
        )}
        {activeScreen === "croBoardView" && variant === "v6" && (
          <CROBoardViewV6 openDrawer={openDrawer} />
        )}
        {activeScreen === "croBoardView" && variant === "v5" && (
          <CROBoardViewV5 openDrawer={openDrawer} />
        )}
        {activeScreen === "croBoardView" && variant === "v4" && (
          <CROBoardViewV4 openDrawer={openDrawer} />
        )}
        {activeScreen === "croBoardView" && variant !== "v4" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && (
          <CROBoardView openDrawer={openDrawer} variant={variant} />
        )}
        {activeScreen === "headOfERMWorkspace" && variant === "v8" && <HeadOfERMWorkspaceV8 openDrawer={openDrawer} />}
        {activeScreen === "headOfERMWorkspace" && variant === "v7" && <HeadOfERMWorkspaceV7 openDrawer={openDrawer} />}
        {activeScreen === "headOfERMWorkspace" && variant === "v6" && <HeadOfERMWorkspaceV6 openDrawer={openDrawer} />}
        {activeScreen === "headOfERMWorkspace" && variant === "v5" && <HeadOfERMWorkspaceV5 openDrawer={openDrawer} />}
        {activeScreen === "headOfERMWorkspace" && variant !== "v3" && variant !== "v4" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <HeadOfERMWorkspace />}
        {/* Pass 7.3 — CRSACycleCockpit is now real (CRSA-anchored SMF16 landing). */}
        {activeScreen === "crsaCycleCockpit" && variant === "v8" && (
          <CRSACycleCockpitV8
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedRiskAreaId={setSelectedRiskAreaId}
            setSelectedCycleId={setSelectedCycleId}
            setSelectedGSRId={setSelectedGSRId}
            selectedCycleId={selectedCycleId}
          />
        )}
        {activeScreen === "crsaCycleCockpit" && variant === "v7" && (
          <CRSACycleCockpitV7
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedRiskAreaId={setSelectedRiskAreaId}
            setSelectedCycleId={setSelectedCycleId}
            setSelectedGSRId={setSelectedGSRId}
            selectedCycleId={selectedCycleId}
          />
        )}
        {activeScreen === "crsaCycleCockpit" && variant === "v6" && (
          <CRSACycleCockpitV6
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedRiskAreaId={setSelectedRiskAreaId}
            setSelectedCycleId={setSelectedCycleId}
            setSelectedGSRId={setSelectedGSRId}
            selectedCycleId={selectedCycleId}
          />
        )}
        {activeScreen === "crsaCycleCockpit" && variant === "v5" && (
          <CRSACycleCockpitV5
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedRiskAreaId={setSelectedRiskAreaId}
            setSelectedCycleId={setSelectedCycleId}
            setSelectedGSRId={setSelectedGSRId}
            selectedCycleId={selectedCycleId}
          />
        )}
        {activeScreen === "crsaCycleCockpit" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && (
          <CRSACycleCockpit
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedRiskAreaId={setSelectedRiskAreaId}
            setSelectedCycleId={setSelectedCycleId}
            selectedCycleId={selectedCycleId}
          />
        )}
        {activeScreen === "mlroWorkspace" && variant === "v8" && (
          <MLROWorkspaceV8
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "mlroWorkspace" && variant === "v7" && (
          <MLROWorkspaceV7
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "mlroWorkspace" && variant === "v6" && (
          <MLROWorkspaceV6
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "mlroWorkspace" && variant === "v5" && (
          <MLROWorkspaceV5
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "mlroWorkspace" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && (
          <MLROWorkspace
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}

        {/* Drill-only destination (no longer a persona default; reachable from drawer or shared nav). */}
        {/* Pass 7.2 — CRORiskPostureCockpit DELETED entirely; its 'riskPosture' route is removed. */}
        {/* Pass 7.3 — LeadershipControlUniverse repurposed as the CRSA area-drill when riskAreaId set. */}
        {activeScreen === "controlUniverse" && (
          <LeadershipControlUniverse
            openDrawer={openDrawer}
            filterDomain={filterCROCategoryId}
            setFilterDomain={setFilterDomain}
            riskAreaId={selectedRiskAreaId}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
            selectedCycleId={selectedCycleId}
          />
        )}

        {/* Pass 7.3 — Per-Requirement Attestation View, the drill destination from the area view. */}
        {activeScreen === "perRequirementAttestation" && (
          <PerRequirementAttestationView
            gsrId={selectedGSRId}
            cycleId={selectedCycleId}
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            previousScreen={previousScreen}
            expandSample={expandSample}
            variant={variant}
          />
        )}

        {/* Surviving cross-persona screens. */}
        {activeScreen === "smcrWorkspace" && variant === "v8" && <SMCRReasonableStepsWorkspaceV8 variant={variant} selectedSMFId={selectedSMFId} setSelectedSMFId={setSelectedSMFId} smfTrails={smfTrails} pendingDecisionId={pendingDecisionId} setPendingDecisionId={setPendingDecisionId} decisionRationale={decisionRationale} setDecisionRationale={setDecisionRationale} captureSMFDecision={captureSMFDecision} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
        {activeScreen === "smcrWorkspace" && variant === "v7" && <SMCRReasonableStepsWorkspaceV7 variant={variant} selectedSMFId={selectedSMFId} setSelectedSMFId={setSelectedSMFId} smfTrails={smfTrails} pendingDecisionId={pendingDecisionId} setPendingDecisionId={setPendingDecisionId} decisionRationale={decisionRationale} setDecisionRationale={setDecisionRationale} captureSMFDecision={captureSMFDecision} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
        {activeScreen === "smcrWorkspace" && variant === "v6" && <SMCRReasonableStepsWorkspaceV6 variant={variant} selectedSMFId={selectedSMFId} setSelectedSMFId={setSelectedSMFId} smfTrails={smfTrails} pendingDecisionId={pendingDecisionId} setPendingDecisionId={setPendingDecisionId} decisionRationale={decisionRationale} setDecisionRationale={setDecisionRationale} captureSMFDecision={captureSMFDecision} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
        {activeScreen === "smcrWorkspace" && variant === "v5" && <SMCRReasonableStepsWorkspaceV5 variant={variant} selectedSMFId={selectedSMFId} setSelectedSMFId={setSelectedSMFId} smfTrails={smfTrails} pendingDecisionId={pendingDecisionId} setPendingDecisionId={setPendingDecisionId} decisionRationale={decisionRationale} setDecisionRationale={setDecisionRationale} captureSMFDecision={captureSMFDecision} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
        {activeScreen === "smcrWorkspace" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <SMCRReasonableStepsWorkspace variant={variant} selectedSMFId={selectedSMFId} setSelectedSMFId={setSelectedSMFId} smfTrails={smfTrails} pendingDecisionId={pendingDecisionId} setPendingDecisionId={setPendingDecisionId} decisionRationale={decisionRationale} setDecisionRationale={setDecisionRationale} captureSMFDecision={captureSMFDecision} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
        {activeScreen === "monitoringReportBuilder" && <MonitoringReportBuilder variant={variant} selectedPackId={selectedPackId} setSelectedPackId={setSelectedPackId} openDrawer={openDrawer} />}
        {activeScreen === "aiInsights" && variant === "v8" && (
          <AIInsightExplorerV8 openDrawer={openDrawer} activePersona={activePersona} />
        )}
        {activeScreen === "aiInsights" && variant === "v7" && (
          <AIInsightExplorerV7 openDrawer={openDrawer} activePersona={activePersona} />
        )}
        {activeScreen === "aiInsights" && variant === "v6" && (
          <AIInsightExplorerV6 openDrawer={openDrawer} activePersona={activePersona} />
        )}
        {activeScreen === "aiInsights" && variant === "v5" && (
          <AIInsightExplorerV5 openDrawer={openDrawer} activePersona={activePersona} />
        )}
        {activeScreen === "aiInsights" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <AIInsightExplorer openDrawer={openDrawer} />}

        {/* Pass 7.5 — Obligation Coverage Map promoted to top-level cross-persona screen. */}
        {activeScreen === "coverageMap" && variant === "v8" && (
          <ObligationCoverageMapV8
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "coverageMap" && variant === "v7" && (
          <ObligationCoverageMapV7
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "coverageMap" && variant === "v6" && (
          <ObligationCoverageMapV6
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "coverageMap" && variant === "v5" && (
          <ObligationCoverageMapV5
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}
        {activeScreen === "coverageMap" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && (
          <ObligationCoverageMap
            openDrawer={openDrawer}
            setActiveScreen={setActiveScreen}
            setSelectedGSRId={setSelectedGSRId}
          />
        )}

        {/* Pass 7.3 — populationTesting case retained as a no-op route (the old
            ComplianceAuditWorkspace was its only entry; PerRequirementAttestationView
            will absorb the population-testing surface in a future pass). */}
        {activeScreen === "populationTesting" && <PopulationTestWorkspace selectedTestId={selectedTestId} openDrawer={openDrawer} setActiveScreen={setActiveScreen} setSelectedPackId={setSelectedPackId} />}
      </main>

      {/* ── DRAWER ──────────────────────────────────────────────────────── */}
      {drawer.isOpen && (
        <DetailDrawer drawer={drawer} closeDrawer={closeDrawer} drillFromDrawer={drillFromDrawer} drillBack={drillBack} setActiveScreen={setActiveScreen} setSelectedSMFId={setSelectedSMFId} setSelectedPackId={setSelectedPackId} setSelectedTestId={setSelectedTestId} variant={variant} />
      )}
    </div>
  );
}


// ─── Pass 7.1 — Persona Landing Stubs ─────────────────────────────────────
// Each stub is intentional. Passes 7.2–7.4 fill in the real content; this
// pass just proves persona routing lands the user on the right screen with
// the right SMF-aligned framing.


// ─── Pass 7.2 — CRO Board View ────────────────────────────────────────────
// The screen that sells the platform. Three-zone strict layout fitted to a
// ten-minute pre-board read; if the CRO can't tell the firm risk story from
// this screen alone in <=90 seconds, the screen is not done.
//
//   Zone 1: FirmLevelRAGBand   — full-width hero, one-sentence narrative.
//   Zone 2: 5-up CROCategoryTile grid — RAG, one-line "why", w/w delta,
//                                       TimeBoundRAGBadge where applicable.
//                                       Click = drill (amber-first ordering).
//   Zone 3: WhatChangedThisWeek — 3–5 lines of plain English, AI confidence
//                                 beneath each. Written, not charted.
//
// No KRI tiles, no drift charts, no domain cards on landing — those move to
// the Head of ERM screen (Pass 7.X) where they belong.

// Zone 1: firm-level RAG band — large, graphic, one-sentence narrative.
const FirmLevelRAGBand = ({ band = "amber", narrative = "" }) => (
  <div className={`rounded-xl border-2 ${bandBg(band)} p-6 shadow-sm`}>
    <div className="flex items-center gap-3 mb-3">
      <span className={`h-3 w-3 rounded-full ${bandDot(band)}`} />
      <span className="text-[10px] uppercase tracking-widest font-bold opacity-70">Firm Risk Posture</span>
      <span className={`text-2xl font-extrabold tracking-tight ${bandText(band)}`}>{band.toUpperCase()}</span>
    </div>
    <p className="text-base leading-relaxed text-slate-800 max-w-4xl">{narrative}</p>
  </div>
);

// Zone 2: one of five tiles in the category grid.
const CROCategoryTile = ({ category, isDrilled, onClick }) => {
  const band = category.resBand;
  const delta = category.weekOnWeekDelta;
  const isTimeBound = !!category.expectedRecoveryDate;
  return (
    <button onClick={onClick}
      className={`text-left p-4 rounded-xl border-2 hover:shadow-md transition flex flex-col gap-3 ${bandBg(band)} ${isDrilled ? "ring-2 ring-indigo-500 ring-offset-2" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-semibold tracking-tight opacity-90 leading-tight">{category.label}</div>
        <span className={`text-[10px] font-bold uppercase tracking-wider ${bandText(band)}`}>{band}</span>
      </div>
      <p className="text-xs text-slate-700 leading-snug min-h-[2.5rem]">{category.whyOneLiner}</p>
      <div className="flex items-center justify-between gap-2 mt-auto">
        {isTimeBound ? (
          <TimeBoundRAGBadge band={band} untilDate={category.expectedRecoveryDate} size="xs" />
        ) : (
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">w/w</span>
        )}
        <span className={`text-xs font-semibold ${trendTone(category.trend)}`}>
          {trendArrow(category.trend)} {typeof delta === "number" ? (delta > 0 ? `+${delta}` : delta) : "—"}
        </span>
      </div>
    </button>
  );
};

// Zone 3: prose, not a chart. 3–5 lines of plain English with AI confidence.
const WhatChangedThisWeek = ({ items = [] }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-semibold text-slate-900">What changed this week</h3>
      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">AI-summarised · written, not charted</span>
    </div>
    {items.length === 0 ? (
      <EmptyState message="No material changes this week." />
    ) : (
      <ul className="space-y-3.5">
        {items.map(item => (
          <li key={item.id} className="border-l-2 border-slate-200 pl-4">
            <p className="text-sm text-slate-800 leading-relaxed">{item.narrativeText}</p>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 mt-1.5 font-medium">
              AI confidence {Math.round((item.aiConfidence ?? 0) * 100)}%
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const categoryDrillRiskBand = (r) => r.residualRating === "high" ? "red"
                     : r.residualRating === "medium" ? "amber" : "green";

const CategoryDrillRiskRow = ({ r, openDrawer }) => (
  <button onClick={() => openDrawer("risk", r.id, "croBoardView")}
    className="w-full text-left px-5 py-3 hover:bg-slate-50 transition flex items-start gap-3 border-t border-slate-100 first:border-t-0">
    <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${bandDot(categoryDrillRiskBand(r))}`} />
    <div className="flex-1 min-w-0">
      <div className="text-sm font-medium text-slate-900 truncate">{r.title}</div>
      <div className="text-[11px] text-slate-500 mt-0.5">{r.id} · owner {r.ownerRole} · accountable {r.accountableSMFId}</div>
    </div>
    <StatusBadge tone={categoryDrillRiskBand(r)} label={`${r.residualScore}`} size="xs" />
  </button>
);

const CategoryDrillSectionHeader = ({ band, count, label }) => (
  <div className={`px-5 py-2 text-[10px] uppercase tracking-wider font-bold border-y ${bandBg(band)}`}>
    {label} · {count}
  </div>
);

// Inline drill panel — opens below the 5-up grid when a tile is clicked.
// Amber-first; red below; green collapsed by default (per spec §2.5).
function CategoryDrillPanel({ categoryId, openDrawer, onClose }) {
  const cat = (croCategories || []).find(c => c.id === categoryId);
  const [showGreen, setShowGreen] = useState(false);
  if (!cat) return null;

  const riskBand = categoryDrillRiskBand;
  const contributing = (risks || []).filter(r => r.croCategoryId === categoryId);
  const amberRisks = contributing.filter(r => riskBand(r) === "amber");
  const redRisks   = contributing.filter(r => riskBand(r) === "red");
  const greenRisks = contributing.filter(r => riskBand(r) === "green");

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">Drilling into</div>
          <h3 className="text-base font-semibold text-slate-900 mt-0.5">{cat.label}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{cat.scope}</p>
        </div>
        <button onClick={onClose} className="text-xs text-slate-500 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-100">Close ✕</button>
      </div>

      <p className="px-5 py-2 text-[11px] text-slate-500 bg-slate-50/60 border-b border-slate-100">
        Amber-first · red below · green collapsed by default. Click a row to open the risk drawer.
      </p>

      {amberRisks.length > 0 && (
        <>
          <CategoryDrillSectionHeader band="amber" count={amberRisks.length} label="Amber" />
          {amberRisks.map(r => <CategoryDrillRiskRow key={r.id} r={r} openDrawer={openDrawer} />)}
        </>
      )}

      {redRisks.length > 0 && (
        <>
          <CategoryDrillSectionHeader band="red" count={redRisks.length} label="Red" />
          {redRisks.map(r => <CategoryDrillRiskRow key={r.id} r={r} openDrawer={openDrawer} />)}
        </>
      )}

      {greenRisks.length > 0 && (
        <>
          <button onClick={() => setShowGreen(s => !s)}
            className="w-full px-5 py-2 text-left text-[10px] uppercase tracking-wider font-bold border-y border-emerald-100 bg-emerald-50/40 text-emerald-800 hover:bg-emerald-50 flex items-center justify-between">
            <span>Green · {greenRisks.length} {showGreen ? "(showing)" : "(collapsed)"}</span>
            <span>{showGreen ? "▾" : "▸"}</span>
          </button>
          {showGreen && greenRisks.map(r => <CategoryDrillRiskRow key={r.id} r={r} openDrawer={openDrawer} />)}
        </>
      )}

      {contributing.length === 0 && (
        <div className="p-8 text-center text-sm text-slate-500">
          No risks currently contributing to this category. Coverage exists at the framework level — drill is informational only.
        </div>
      )}
    </div>
  );
}

// ─── Pass 7.3 — CRSA Cycle Cockpit (SMF16 landing) ───────────────────────
// Replaces the Pass 7.1 stub. Anchored on Sridhar's Q2 2026 cycle.
// Acts 2/3/4 of the demo run on this screen plus the Per-Requirement view
// and the Quarterly Report Generator below.

// Tile in the 5-up area grid.

// CRSA Cycle Cockpit — the SMF16 landing.
function CRSACycleCockpit({ openDrawer, setActiveScreen, setSelectedRiskAreaId, setSelectedCycleId, selectedCycleId }) {
  const persona = personas.find(p => p.id === "smf16");
  const [reportCycleId, setReportCycleId] = useState(null);

  if (!persona) return <EmptyState message="SMF16 persona not configured." />;

  const cycles = crsaAttestationCycles || [];
  const focalCycle = cycles.find(c => c.id === selectedCycleId) || cycles[0];

  const drillToArea = (cycle) => {
    setSelectedCycleId(cycle.id);
    setSelectedRiskAreaId(cycle.riskAreaId);
    setActiveScreen("controlUniverse"); // repurposed as the area-drill view
  };

  const reportCycle = reportCycleId ? cycles.find(c => c.id === reportCycleId) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-amber-700 font-bold">{persona.smfDesignation}</div>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{persona.label}</h1>
          <p className="text-sm text-slate-600 mt-1">{persona.subhead}</p>
        </div>
        <button onClick={() => setReportCycleId(focalCycle?.id || null)}
          className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 rounded-md shadow-sm">
          Generate Quarterly Report →
        </button>
      </div>

      {/* Cycle summary card — focuses on AML by default (the demo focal cycle). */}
      {focalCycle && (
        <div className="rounded-xl border-2 border-amber-200 bg-amber-50/40 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-amber-800 font-bold">Active Cycle</div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                {focalCycle.id} · {focalCycle.periodLabel}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Owner {focalCycle.ownerSMFId} · due {focalCycle.dueDate} · source template{" "}
                <span className="font-mono">{focalCycle.sourceTemplateRef}</span>
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Completion</div>
                <div className="text-3xl font-bold text-slate-900">{focalCycle.completionPct}%</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Exceptions</div>
                <div className={`text-3xl font-bold ${focalCycle.exceptionsCount > 0 ? "text-amber-700" : "text-emerald-700"}`}>{focalCycle.exceptionsCount}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Status</div>
                <div className="text-sm font-bold text-slate-900 mt-2">{focalCycle.status.replace(/_/g, " ")}</div>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <CoverageMetric mode={focalCycle.coverageMode} populationSize={focalCycle.populationSize} size="lg" />
          </div>
        </div>
      )}

      {/* 5-up area tile grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">CRSA Cycles · Q2 2026</h2>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">click an area to drill (per-requirement view)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {cycles.map(cycle => {
            const area = (riskAreas || []).find(a => a.id === cycle.riskAreaId);
            if (!area) return null;
            return (
              <RiskAreaTile
                key={cycle.id}
                area={area}
                cycle={cycle}
                isActive={focalCycle?.id === cycle.id}
                onClick={() => drillToArea(cycle)}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom: Horizon Scanner + Findings Ledger side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HorizonScannerPanel items={horizonScanItems || []} />
        <FindingsLedger findings={findingsLedger || []} openDrawer={openDrawer} />
      </div>

      {/* Modal */}
      {reportCycle && (
        <QuarterlyReportGenerator cycle={reportCycle} onClose={() => setReportCycleId(null)} />
      )}
    </div>
  );
}

// ─── Pass 7.3 — Per-Requirement Attestation View ──────────────────────────
// Reached from the CRSA Cycle Cockpit → area tile → GSR row.
// The "Coverage: 100% of population (n=…)" headline is mandatory, above the fold.
const ExpandSampleButton = ({ lineId, currentMode, onExpand }) => (
  <button
    onClick={() => onExpand?.(lineId)}
    disabled={currentMode !== "partial"}
    className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
      currentMode === "partial"
        ? "bg-indigo-600 text-white hover:bg-indigo-700"
        : "bg-slate-100 text-slate-400 cursor-not-allowed"
    }`}
    title={currentMode === "partial"
      ? "Expand sample to full population"
      : "Coverage is full — no sample expansion needed."}
  >
    Expand Sample to Full Population →
  </button>
);

function screenBackLabel(screen, variant) {
  switch (screen) {
    case "mlroWorkspace":
      return variant === "v7" || variant === "v8" ? "Financial Crime Workspace" : "MLRO Workspace";
    case "crsaCycleCockpit":
      return "CRSA Cycle Cockpit";
    case "controlUniverse":
      return "Area drill";
    case "coverageMap":
      return "Coverage Map";
    case "croBoardView":
      return "CRO Board";
    default:
      return "previous page";
  }
}

function PerRequirementAttestationView({ gsrId, cycleId, openDrawer, setActiveScreen, previousScreen, expandSample, variant }) {
  const gsr = (groupSetRequirements || []).find(g => g.id === gsrId);
  const cycle = (crsaAttestationCycles || []).find(c => c.id === cycleId);
  const co = gsr ? (controlObjectives || []).find(c => c.id === gsr.controlObjectiveId) : null;
  const area = co ? (riskAreas || []).find(a => a.id === co.riskAreaId) : null;
  const line = (crsaAttestationLines || []).find(l =>
    l.groupSetRequirementId === gsrId && l.cycleId === cycleId);

  const backTarget = previousScreen || "crsaCycleCockpit";
  const goBack = () => setActiveScreen(backTarget);

  if (!gsr || !line) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50"
        >
          ← Back to {screenBackLabel(backTarget, variant)}
        </button>
        <EmptyState message="No attestation line found for this requirement / cycle pair." />
      </div>
    );
  }

  const series = line.evidenceCompletenessSeries || [];
  const start = series[0];
  const end   = series[series.length - 1];
  const delta = (typeof start === "number" && typeof end === "number") ? (end - start) : null;
  const linkedControls = (gsr.controlIds || []).map(cid => getControl(cid)).filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Back + breadcrumb */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50"
          aria-label={`Back to ${screenBackLabel(backTarget, variant)}`}
        >
          ← Back
        </button>
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-[11px] text-slate-500">
          <button type="button" onClick={() => setActiveScreen("crsaCycleCockpit")} className="hover:text-indigo-700 hover:underline">
            CRSA Cycle Cockpit
          </button>
          <span aria-hidden>›</span>
          <button type="button" onClick={() => setActiveScreen("controlUniverse")} className="hover:text-indigo-700 hover:underline">
            {area?.code || "—"} · area drill
          </button>
          <span aria-hidden>›</span>
          <span className="font-mono text-slate-700">{gsr.racmRef}</span>
        </div>
      </div>

      {/* Header card */}
      <div className="rounded-xl border-2 border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3 mb-3">
          <RACMRefBadge racmRef={gsr.racmRef} />
          <ApplicabilityBadge value={line.applicability} />
          <StatusBadge tone={line.evidenceCompletenessBand} label={`EVIDENCE ${line.evidenceCompletenessPct}%`} />
          {line.exceptionFlag && <StatusBadge tone="red" label="EXCEPTION" size="xs" />}
          {gsr.thinCoverageFlag && <StatusBadge tone="amber" label="THIN COVERAGE" size="xs" />}
        </div>
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">Group Set Requirement (verbatim)</div>
        <p className="text-base text-slate-900 leading-relaxed">{gsr.requirementText}</p>
        <div className="text-[11px] text-slate-500 mt-3">
          {area?.name} · Control Objective <span className="font-medium text-slate-700">{co?.name}</span>
        </div>
      </div>

      {/* Coverage metric — MANDATORY above the fold */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <CoverageMetric
          mode={(line.oneL && line.oneL.coverageMode) || "full"}
          populationSize={(line.oneL && line.oneL.populationSize) || cycle?.populationSize || 0}
          size="lg"
        />
        <ExpandSampleButton
          lineId={line.id}
          currentMode={(line.oneL && line.oneL.coverageMode) || "full"}
          onExpand={expandSample}
        />
      </div>

      {/* 1L / 2L paired rows */}
      <OneLTwoLPair
        oneL={line.oneL}
        twoL={line.twoL}
        oneLEvidence={(line.oneL && line.oneL.executionEvidenceIds) || []}
      />

      {/* Right rail-style: 13-week trend + linked controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900">Evidence completeness · 13-week trend</h3>
            <div className="text-xs">
              <span className="text-slate-500">start </span>
              <span className="font-bold text-slate-900">{start ?? "—"}%</span>
              <span className="text-slate-500 mx-2">·</span>
              <span className="text-slate-500">end </span>
              <span className={`font-bold ${bandText(line.evidenceCompletenessBand)}`}>{end ?? "—"}%</span>
              {typeof delta === "number" && (
                <>
                  <span className="text-slate-500 mx-2">·</span>
                  <span className={`font-bold ${delta < 0 ? "text-rose-600" : "text-emerald-600"}`}>{delta > 0 ? `+${delta}` : delta} pp</span>
                </>
              )}
            </div>
          </div>
          <Sparkline series={series} band={line.evidenceCompletenessBand} width={620} height={64} fill />
          <div className="grid grid-cols-13 gap-1 mt-2 text-[9px] text-slate-400 text-center">
            {series.map((_, i) => <div key={i}>w{i + 1}</div>)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Satisfying controls</h3>
          {linkedControls.length === 0 ? (
            <p className="text-xs text-slate-500">No controls mapped at this stage.</p>
          ) : (
            <ul className="space-y-2">
              {linkedControls.map(c => (
                <li key={c.id}>
                  <button onClick={() => openDrawer("control", c.id, "perRequirementAttestation")}
                    className="w-full text-left p-2 rounded border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition">
                    <div className="text-xs font-semibold text-slate-900">{c.id}</div>
                    <div className="text-[11px] text-slate-600 leading-snug line-clamp-2">{c.title}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <StatusBadge tone={c.ces?.band || "neutral"} label={`CES ${c.ces?.current ?? "—"}`} size="xs" />
                      <span className="text-[10px] text-slate-500">{c.lineOfDefence ? LINE_OF_DEFENCE[c.lineOfDefence]?.label : "—"}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-[10px] text-slate-400 text-center pt-2">
        1st Line of Defence operates the control · 2nd Line of Defence tests 1L operating it · evidence trail mirrors the CRSA per-area sheet schema.
      </p>
    </div>
  );
}

// CRO (SMF4) board view — replaces the Pass 7.1 stub.
function CROBoardView({ openDrawer, variant = 'v2' }) {
  const ui = getUkAuditUi(variant === 'v4' || variant === 'v5' || variant === 'v6' || variant === 'v7' || variant === 'v8' ? 'v3' : variant);
  const persona = personas.find(p => p.id === "cro");
  const [drilledCategoryId, setDrilledCategoryId] = useState(null);

  if (!persona) return <EmptyState message="CRO persona not configured." />;

  const toggleCategory = (id) =>
    setDrilledCategoryId((prev) => (prev === id ? null : id));

  return (
    <div className="space-y-6">
      {/* Header strip — minimal, board-view appropriate. */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-indigo-700 font-bold">{persona.smfDesignation || ""}</div>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{persona.label}</h1>
          <p className="text-sm text-slate-600 mt-1">{persona.subhead}</p>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
          Ten-minute board view · five UK CRO categories
        </div>
      </div>

      {/* Zone 1 — firm-level RAG band */}
      <FirmLevelRAGBand
        band={firmLevelRAG?.band || "amber"}
        narrative={firmLevelRAG?.narrative || "Firm-level narrative not yet available."}
      />

      {/* Zone 2 — 5-up category tile grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">Categories</h2>
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">click a tile to drill (amber-first)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {(croCategories || []).map(cat => (
            <CROCategoryTile
              key={cat.id}
              category={cat}
              isDrilled={drilledCategoryId === cat.id}
              onClick={() => toggleCategory(cat.id)}
            />
          ))}
        </div>
      </div>

      {/* Inline drill panel — appears below the grid when a tile is clicked. */}
      {drilledCategoryId && (
        <CategoryDrillPanel
          categoryId={drilledCategoryId}
          openDrawer={openDrawer}
          onClose={() => setDrilledCategoryId(null)}
        />
      )}

      {/* Zone 3 — what changed (prose) */}
      <WhatChangedFromLastReview title={ui.whatChangedTitle} items={whatChangedThisWeek || []} />

      {variant !== "v3" && (
        <p className="text-[10px] text-slate-400 text-center pt-2">
          No KRI tiles, no drift charts, no domain cards on this screen — those live in the Head of ERM workspace.
        </p>
      )}
    </div>
  );
}

// Head of ERM — accent emerald
function HeadOfERMWorkspace() {
  const persona = personas.find(p => p.id === "head_of_erm");
  if (!persona) return <EmptyState message="Head of ERM persona not configured." />;
  return (
    <PersonaStubLanding
      accent={{
        border: "border-emerald-200",
        bg: "bg-emerald-50/40",
        kicker: "text-emerald-700",
        iconBg: "bg-emerald-100",
        icon: "🌐",
      }}
      persona={persona}
      subhead={persona.subhead}
      ownedByPass="Pass 7.X (Head of ERM Workspace — sequencing TBC)"
    />
  );
}

// SMF16 stub deleted in Pass 7.3 — CRSACycleCockpit is now real (see above).

// ─── Pass 7.4 — MLRO Workspace (SMF17 landing) ────────────────────────────
// Replaces the Pass 7.1 stub. Repurposes the existing Pass 6 AML capacity-stress
// narrative onto MLRO-shaped widgets. The natural detail-handoff:
//   CRO landing F&FC tile (amber) → drill → MLROWorkspace → drill →
//   AML.01.05.02 / AML.01.07.01 attestation (Pass 7.3 PerRequirementAttestationView).
//
// Layout (per spec §4.6): KRI ribbon (top), AlertBacklog (full-width primary),
// SAR timeliness + EDD pipeline (mid 2-up), Sanctions + Capacity (bottom 2-up).
//
// Drill helpers — both targets are AML GSRs from Pass 7.3 mock data.

// MLRO Workspace — the SMF17 landing.
function MLROWorkspace({ openDrawer, setActiveScreen, setSelectedGSRId }) {
  const persona = personas.find(p => p.id === "smf17");
  if (!persona) return <EmptyState message="MLRO persona not configured." />;

  const fcKRIs = (kris || []).filter(k => {
    const r = (risks || []).find(rr => rr.id === k.riskId);
    return r && (r.croCategoryId === "fraud_financial_crime" || r.id === "R-FC-AML" || r.id === "R-FC-OFSI" || r.id === "R-FC-KYC");
  });

  const amlAppetite = (riskAppetiteMetrics || []).find(a => a.id === "APP-FC-002");

  const drillTo = (target) => {
    const t = MLRO_DRILL_TARGETS[target];
    if (!t) return;
    setSelectedGSRId && setSelectedGSRId(t.gsrId, t.cycleId);
    setActiveScreen && setActiveScreen("perRequirementAttestation");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-violet-700 font-bold">{persona.smfDesignation}</div>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{persona.label}</h1>
          <p className="text-sm text-slate-600 mt-1">{persona.subhead}</p>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
          AML programme posture · POCA / MLR 2017 / OFSI
        </div>
      </div>

      {/* Header strip — KRI ribbon */}
      <FinancialCrimeKRIStrip kriList={fcKRIs} openDrawer={openDrawer} />

      {/* Top zone — primary widget */}
      <AlertBacklogVsAppetite
        alertSeries={amlAlertsByWeek || []}
        appetiteMetric={amlAppetite}
        onDrill={() => drillTo("alertBacklog")}
      />

      {/* Mid 2-up — SAR timeliness + EDD pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SARTimelinessBand series={sarFilingsByWeek || []} onDrill={() => drillTo("sarTimeliness")} />
        <EDDPipelineStatus items={eddPipelineItems || []} onDrill={() => drillTo("eddPipeline")} />
      </div>

      {/* Bottom 2-up — Sanctions + Capacity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SanctionsScreeningPosture metrics={sanctionsScreeningMetrics} />
        <CapacityVsDemandGauge series={capacityVsDemandSeries || []} />
      </div>

      <p className="text-[10px] text-slate-400 text-center pt-2">
        Walk-through line: alert backlog rising → capacity stress is the why → AML.01.05.02 evidence completeness degrading is the consequence on the CRSA.
      </p>
    </div>
  );
}

// ─── SCREEN: Leadership Control Universe ──────────────────────────────────
function LeadershipControlUniverse({ openDrawer, filterDomain, setFilterDomain,
                                      // Pass 7.3 — area-drill prop set drives a top section that lists
                                      // GSRs in the selected area (CRSA cockpit → area drill); the
                                      // existing controls/obligations universe stays below for context.
                                      riskAreaId, setActiveScreen, setSelectedGSRId, selectedCycleId }) {
  // Pass 7.0 — activeViewMode lifted out of App body into local presentational state
  // (allowable per task constraint: presentational state may stay as useState).
  const [activeViewMode, setActiveViewMode] = useState("controls");

  // Pass 7.3 — area-drill mode resolves the area-scoped GSR list and the active cycle.
  const areaScopedGSRs = useMemo(() => {
    if (!riskAreaId) return null;
    const cosForArea = (controlObjectives || []).filter(c => c.riskAreaId === riskAreaId);
    const coIds = new Set(cosForArea.map(c => c.id));
    return (groupSetRequirements || []).filter(g => coIds.has(g.controlObjectiveId));
  }, [riskAreaId]);
  const areaCycle = useMemo(() => {
    if (!riskAreaId) return null;
    return (crsaAttestationCycles || []).find(c => c.riskAreaId === riskAreaId) || null;
  }, [riskAreaId]);
  const areaRecord = riskAreaId ? (riskAreas || []).find(a => a.id === riskAreaId) : null;
  const lineByGsr = useMemo(() => {
    if (!areaCycle) return {};
    const m = {};
    (crsaAttestationLines || [])
      .filter(l => l.cycleId === areaCycle.id)
      .forEach(l => { m[l.groupSetRequirementId] = l; });
    return m;
  }, [areaCycle]);

  const drillToGSR = (gsr) => {
    setSelectedGSRId(gsr.id, areaCycle ? areaCycle.id : (selectedCycleId || null));
    setActiveScreen("perRequirementAttestation");
  };

  const filtered = useMemo(() => {
    if (!filterDomain) return controls;
    return controls.filter(c => {
      const r = getRisk(c.linkedRiskIds[0]);
      return r?.croCategoryId === filterDomain;
    });
  }, [filterDomain]);

  const obligationsCoverage = useMemo(() => {
    const buckets = { fully_covered: [], thinly_covered: [], uncovered: [] };
    obligations.forEach(o => {
      const k = o.ocs.coverageStatus;
      if (buckets[k]) buckets[k].push(o);
    });
    return buckets;
  }, []);

  return (
    <div className="space-y-6">
      {/* Pass 7.3 — CRSA area-drill section (only when riskAreaId is set) */}
      {riskAreaId && areaCycle && areaRecord && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <button onClick={() => setActiveScreen && setActiveScreen("crsaCycleCockpit")}
              className="hover:text-indigo-700 hover:underline">
              CRSA Cycle Cockpit
            </button>
            <span>›</span>
            <span className="font-mono text-slate-700">{areaRecord.code} · area drill</span>
          </div>

          <div className="rounded-xl border-2 border-amber-200 bg-amber-50/40 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-amber-800 font-bold">{areaRecord.code} · {areaCycle.periodLabel}</div>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{areaRecord.name}</h2>
                <p className="text-xs text-slate-600 mt-1">{areaRecord.crsaRiskStatement}</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Completion</div>
                  <div className="text-2xl font-bold">{areaCycle.completionPct}%</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Exceptions</div>
                  <div className={`text-2xl font-bold ${areaCycle.exceptionsCount > 0 ? "text-amber-700" : "text-emerald-700"}`}>{areaCycle.exceptionsCount}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">GSRs</div>
                  <div className="text-2xl font-bold">{areaScopedGSRs ? areaScopedGSRs.length : 0}</div>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <CoverageMetric mode={areaCycle.coverageMode} populationSize={areaCycle.populationSize} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 grid grid-cols-12 gap-3 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              <div className="col-span-2">RACM Ref</div>
              <div className="col-span-7">Group Set Requirement</div>
              <div className="col-span-2 text-center">Evidence</div>
              <div className="col-span-1 text-right">Flags</div>
            </div>
            <div className="divide-y divide-slate-100">
              {(areaScopedGSRs || []).map(gsr => {
                const line = lineByGsr[gsr.id];
                const band = line?.evidenceCompletenessBand || gsr.currentEvidenceCompletenessBand;
                const pct = line?.evidenceCompletenessPct ?? gsr.currentEvidenceCompletenessPct;
                return (
                  <button key={gsr.id} onClick={() => drillToGSR(gsr)}
                    className="w-full text-left px-5 py-3 grid grid-cols-12 gap-3 items-center hover:bg-slate-50 transition">
                    <div className="col-span-2"><RACMRefBadge racmRef={gsr.racmRef} size="xs" /></div>
                    <div className="col-span-7 text-xs text-slate-800 leading-snug line-clamp-2">{gsr.requirementText}</div>
                    <div className="col-span-2 text-center">
                      <StatusBadge tone={band} label={`${pct ?? "—"}%`} size="xs" />
                    </div>
                    <div className="col-span-1 text-right space-x-1">
                      {line?.exceptionFlag && <span title="Exception" className="text-rose-600 font-bold text-sm">!</span>}
                      {gsr.thinCoverageFlag && <span title="Thin coverage" className="text-amber-600 font-bold text-sm">⚠</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Existing process-lane Control Universe (drill destination since Pass 7.1) */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Control Universe &amp; Obligation Coverage</h2>
          <p className="text-xs text-slate-500">Drill destination · {controls.length} controls · {obligations.length} obligations</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-0.5">
          {["controls", "obligations"].map(m => (
            <button key={m} onClick={() => setActiveViewMode(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${activeViewMode === m ? "bg-white shadow-sm" : "text-slate-600"}`}>
              {m === "controls" ? "Controls" : "Obligation Coverage"}
            </button>
          ))}
        </div>
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-500">Domain:</span>
        <button onClick={() => setFilterDomain(null)} className={`px-2.5 py-1 text-xs rounded ${!filterDomain ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>All</button>
        {croCategories.slice(0, 5).map(d => (
          <button key={d.id} onClick={() => setFilterDomain(d.id)} className={`px-2.5 py-1 text-xs rounded ${filterDomain === d.id ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{d.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-9">
          {activeViewMode === "controls" ? (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 grid grid-cols-12 gap-3 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                <div className="col-span-4">Control</div>
                <div className="col-span-2 text-center">Operating</div>
                <div className="col-span-2 text-center">Catch</div>
                <div className="col-span-2 text-center">Evidence</div>
                <div className="col-span-1 text-center">CES</div>
                <div className="col-span-1 text-right">Trend</div>
              </div>
              <div className="divide-y divide-slate-100">
                {filtered.map(c => (
                  <button key={c.id} onClick={() => openDrawer("control", c.id, "controlUniverse")}
                    className="w-full text-left px-5 py-3 grid grid-cols-12 gap-3 items-center hover:bg-slate-50 transition">
                    <div className="col-span-4">
                      <div className="text-sm font-semibold text-slate-900">{c.id}</div>
                      <div className="text-xs text-slate-600 truncate">{c.title}</div>
                    </div>
                    <DimCell dim={c.threeDim.operating} />
                    <DimCell dim={c.threeDim.catch} />
                    <DimCell dim={c.threeDim.evidence} />
                    <div className="col-span-1 text-center">
                      <div className={`inline-block px-2 py-0.5 rounded font-bold text-sm ${bandBg(c.ces.band)}`}>{c.ces.current}</div>
                    </div>
                    <div className={`col-span-1 text-right text-xs font-medium ${trendTone(c.ces.trend)}`}>{trendArrow(c.ces.trend)} {c.ces.delta13w >= 0 ? "+" : ""}{c.ces.delta13w}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100">
                <h3 className="text-sm font-semibold">Obligation Coverage by Status</h3>
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-100">
                {[
                  { key: "fully_covered", label: "Fully Covered", tone: "green" },
                  { key: "thinly_covered", label: "Thinly Covered", tone: "amber" },
                  { key: "uncovered", label: "Uncovered", tone: "red" },
                ].map(b => (
                  <div key={b.key} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className={`text-2xl font-bold ${bandText(b.tone)}`}>{(obligationsCoverage[b.key] || []).length}</div>
                        <div className="text-xs text-slate-500">{b.label}</div>
                      </div>
                      <span className={`h-3 w-3 rounded-full ${bandDot(b.tone)}`} />
                    </div>
                    <div className="space-y-1">
                      {(obligationsCoverage[b.key] || []).map(o => (
                        <button key={o.id} onClick={() => openDrawer("obligation", o.id, "controlUniverse")}
                          className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-50 rounded">
                          <div className="font-medium text-slate-900 truncate">{o.citationShort}</div>
                          <div className="text-[10px] text-slate-500 truncate">{o.regulator} · OCS {o.ocs.score}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: coverage gaps + AI */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Coverage Gaps</h3>
            <div className="space-y-2">
              {coverageGaps.map(g => (
                <div key={g.id} className={`p-2 rounded border ${bandBg(g.severity === "high" || g.severity === "critical" ? "red" : g.severity === "medium" ? "amber" : "neutral")}`}>
                  <div className="flex items-start justify-between mb-1">
                    <span className="text-[10px] uppercase tracking-wider font-bold">{g.gapType.replace(/_/g, " ")}</span>
                    <span className="text-[10px]">{g.ageDays}d</span>
                  </div>
                  <div className="text-xs font-medium">{g.entityId}</div>
                  <div className="text-[10px] mt-1 line-clamp-2">{g.recommendedRemediation}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Domain AI Insights</h3>
            <div className="space-y-2">
              {aiInsights.filter(i => i.screenRelevance.includes("controlUniverse")).slice(0, 3).map(i => (
                <button key={i.id} onClick={() => openDrawer("aiInsight", i.id, "controlUniverse")}
                  className="w-full text-left p-2 rounded border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30">
                  <div className="text-xs font-medium text-slate-900 line-clamp-1">{i.title}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">conf {Math.round(i.confidence * 100)}% · {i.type.replace("_", " ")}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pass 7.5 — Obligation Coverage Map (top-level cross-persona screen) ──
// Promoted from a drill-only buried view inside LeadershipControlUniverse to a
// top-level shared screen. Default lens is forward coverage (Obligation row →
// satisfying Controls). Four additional lenses surface as tabs:
//   - Reverse        : pick a Control, see every Obligation + GSR it satisfies
//   - Coverage Gaps  : requirements covered by exactly one weak control
//                      (the AML.01.13.01 / AML-C006 thin-coverage anchor)
//   - Reg-change     : pick a horizon-scan item, see lineage downstream
//                      (controls / obligations / processes / vendors / cohorts)
//   - CRSA Coverage  : same forward-coverage rendering keyed on GSR rows
//                      instead of Obligation rows ("what controls satisfy
//                      requirement Y" vs. "what controls satisfy regulation X")
//
// Constraint: extend, don't rebuild. The existing 3-bucket "fully / thinly /
// uncovered" rendering used inside LeadershipControlUniverse is preserved
// unchanged; the Forward lens here mirrors its logic for the top-level
// surface.


// ObligationCoverageMap — top-level cross-persona screen (Pass 7.5).
function ObligationCoverageMap({ openDrawer, setActiveScreen, setSelectedGSRId }) {
  const [activeLens, setActiveLens] = useState('forward');
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Cross-persona shared screen</div>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">Obligation Coverage Map</h1>
          <p className="text-sm text-slate-600 mt-1">Forward and reverse traversal of the regulation → obligation → CRSA requirement → control graph.  Pick a lens.</p>
        </div>
      </div>

      {/* Lens tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
        {COVERAGE_LENSES.map(lens => (
          <button key={lens.id} onClick={() => setActiveLens(lens.id)}
            className={`px-3 py-2 text-xs font-semibold border-b-2 -mb-px whitespace-nowrap ${
              activeLens === lens.id
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
            }`}>
            <div>{lens.label}</div>
            <div className={`text-[10px] font-normal mt-0.5 ${activeLens === lens.id ? "text-indigo-500" : "text-slate-400"}`}>
              {lens.sub}
            </div>
          </button>
        ))}
      </div>

      {/* Active lens body */}
      {activeLens === 'forward'   && <ForwardCoverageLens openDrawer={openDrawer} />}
      {activeLens === 'crsa'      && <CRSACoverageLens openDrawer={openDrawer} setSelectedGSRId={setSelectedGSRId} setActiveScreen={setActiveScreen} />}
      {activeLens === 'reverse'   && <ReverseCoverageQuery openDrawer={openDrawer} setSelectedGSRId={setSelectedGSRId} setActiveScreen={setActiveScreen} />}
      {activeLens === 'gaps'      && <CoverageGapPanel setSelectedGSRId={setSelectedGSRId} setActiveScreen={setActiveScreen} />}
      {activeLens === 'regchange' && <RegChangeImpactLineage openDrawer={openDrawer} />}
    </div>
  );
}

const DimCell = ({ dim }) => (
  <div className="col-span-2 flex items-center gap-2">
    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full ${bandBar(dim.band)}`} style={{ width: `${dim.current}%` }} />
    </div>
    <div className={`text-xs font-bold w-8 text-right ${bandText(dim.band)}`}>{dim.current}</div>
  </div>
);

// ─── SCREEN: Population Test Workspace ────────────────────────────────────
function PopulationTestWorkspace({ selectedTestId, openDrawer, setActiveScreen, setSelectedPackId }) {
  const test = getTest(selectedTestId);
  if (!test) return <EmptyState message="Select a test from the Compliance Workspace." />;
  const control = getControl(test.controlId);
  const workpaper = test.workpaperId ? getWorkpaper(test.workpaperId) : null;
  const tester = getActor(test.testerId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <EntityTypeBadge type="control" />
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs text-slate-500">Test {test.id}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{control?.title}</h2>
            <p className="text-xs text-slate-500 mt-1">Window {test.testWindowStart} → {test.testWindowEnd} · Tester {tester?.name} ({tester?.role}) · {test.testerFunction}</p>
          </div>
          <StatusBadge tone={test.status === "done" ? "green" : "amber"} label={test.status.replace("_", " ").toUpperCase()} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: scoping */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3">Population Scoping</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Stat k="Population" v={test.populationSize.toLocaleString()} />
                <Stat k="Excluded" v={test.excludedCount} sub={test.excludedReason || "—"} />
                <Stat k="Eligible" v={test.eligibleCount.toLocaleString()} tone="emerald" />
                <Stat k="Tested" v={test.testedCount.toLocaleString()} tone={test.testedCount === test.eligibleCount ? "emerald" : "amber"} />
              </div>
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">Population Query</div>
                <div className="text-xs font-mono text-slate-700">{test.populationQueryRef}</div>
                <div className="text-[10px] font-mono text-slate-500 mt-1 break-all">hash {test.populationQueryHash}</div>
              </div>
              {test.samplingRationale && (
                <div className="rounded-md bg-amber-50 border border-amber-200 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-amber-700 font-semibold mb-1">Sampling Rationale</div>
                  <div className="text-xs text-amber-900">{test.samplingRationale}</div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-2">Testability Classification</h3>
            <div className={`p-3 rounded-lg border-2 ${test.method === "population" ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold uppercase">{test.method.replace("_", " ")}</span>
                <span className="text-[10px] font-medium">{control?.judgementDependence} judgement</span>
              </div>
              <div className="text-xs text-slate-700">
                {test.method === "population"
                  ? `100% population reperformance — ${test.populationSize.toLocaleString()} cases tested.`
                  : `Risk-based sample of ${test.testedCount} from ${test.populationSize.toLocaleString()} eligible.`}
              </div>
            </div>
          </div>
        </div>

        {/* Right: results */}
        <div className="col-span-12 lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Results Summary</h3>
              <StatusBadge tone={test.result === "pass" ? "green" : test.result === "qualified" || test.result === "pass_with_observations" ? "amber" : "red"} label={test.result.replace(/_/g, " ").toUpperCase()} />
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                <div className="text-2xl font-bold text-emerald-700">{(test.testedCount - test.exceptionCount).toLocaleString()}</div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold">Passed</div>
              </div>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-center">
                <div className="text-2xl font-bold text-rose-700">{test.exceptionCount}</div>
                <div className="text-[10px] uppercase tracking-wider text-rose-700 font-semibold">Exceptions</div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center">
                <div className="text-2xl font-bold text-slate-700">{((test.exceptionCount / test.testedCount) * 100).toFixed(1)}%</div>
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-semibold">Exception Rate</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 mb-1">Exception breakdown</div>
              {test.exceptionDetails.map((e, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="text-xs text-slate-600 w-44">{e.type.replace(/_/g, " ")}</div>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-400" style={{ width: `${(e.count / test.exceptionCount) * 100}%` }} />
                  </div>
                  <div className="text-xs font-bold w-10 text-right">{e.count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Exceptions list */}
          {test.exceptionInstanceIds.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100">
                <h3 className="text-sm font-semibold">Exception Cases ({test.exceptionInstanceIds.length})</h3>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {test.exceptionInstanceIds.slice(0, 12).map(ciId => {
                  const ci = getControlInstance(ciId);
                  if (!ci) return null;
                  const evMissing = ci.evidenceIds.length === 0;
                  return (
                    <button key={ciId} onClick={() => openDrawer("evidence", evMissing ? ciId : ci.evidenceIds[0], "populationTesting")}
                      className="w-full text-left px-5 py-2 hover:bg-slate-50 grid grid-cols-12 gap-2 items-center text-xs">
                      <div className="col-span-3 font-mono text-slate-700">{ci.id}</div>
                      <div className="col-span-3 text-slate-600">{ci.caseOrTransactionId}</div>
                      <div className="col-span-3">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${evMissing ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                          {evMissing ? "evidence missing" : "evidence incomplete"}
                        </span>
                      </div>
                      <div className="col-span-2 text-slate-500">{getActor(ci.operatorId)?.name || "—"}</div>
                      <div className="col-span-1 text-right text-indigo-600">drill →</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Monitoring Test preview */}
          {workpaper && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold">Monitoring Test · {workpaper.id}</h3>
                  <p className="text-[10px] text-slate-500">{workpaper.aiAssistanceLineage ? `AI-drafted · ${workpaper.aiAssistanceLineage.humanEditsCount} human edits · owned by ${workpaper.aiAssistanceLineage.finalHumanOwner}` : "Manual"}</p>
                </div>
                <StatusBadge tone={workpaper.status === "draft" ? "amber" : "green"} label={workpaper.status.replace("_", " ")} size="xs" />
              </div>
              <div className="text-xs text-slate-700 leading-relaxed mb-3">{workpaper.findings}</div>
              <div className="rounded-md bg-slate-50 border border-slate-200 p-3 mb-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1">Conclusion</div>
                <div className="text-xs text-slate-800">{workpaper.conclusion}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setSelectedPackId("AP-S165-FCC-001"); setActiveScreen("monitoringReportBuilder"); }}
                  className="flex-1 py-2 text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-md">
                  Add to Monitoring Report →
                </button>
                <button className="px-4 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-md">Export PDF</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: SMCR Reasonable Steps Workspace ──────────────────────────────
function SMCRReasonableStepsWorkspace({ variant = 'v2', selectedSMFId, setSelectedSMFId, smfTrails, pendingDecisionId, setPendingDecisionId, decisionRationale, setDecisionRationale, captureSMFDecision, openDrawer, setActiveScreen, setSelectedPackId }) {
  const ui = getUkAuditUi(variant === 'v4' || variant === 'v5' || variant === 'v6' || variant === 'v7' || variant === 'v8' ? 'v3' : variant);
  const smf = getSMF(selectedSMFId);
  if (!smf) return <EmptyState message="Select an SMF." />;
  const live = smfTrails[selectedSMFId];
  const rss = live.rss;

  const rssComponents = ui.rssComponents;

  return (
    <div className="space-y-6">
      {/* SMF identity card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <EntityTypeBadge type="smf" />
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs font-mono text-slate-600">{smf.id}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{smf.name}</h2>
            <div className="text-sm text-slate-700 mt-0.5">{smf.functionLabel}</div>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="text-[10px] font-bold tracking-wider bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">{smf.smfFunction}</span>
              {smf.prescribedResponsibilities.map(pr => (
                <span key={pr} className="text-[10px] font-bold tracking-wider bg-purple-100 text-purple-800 px-2 py-0.5 rounded">{pr}</span>
              ))}
              <span className="text-[10px] text-slate-500">SoR v{smf.sorVersion} · {smf.sorEffectiveFrom}</span>
              <span className="text-[10px] text-slate-500">MRM ref {smf.managementResponsibilitiesMapRef}</span>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-4xl font-bold ${bandText(rss.band)}`}>{rss.score}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">RSS</div>
            <StatusBadge tone={rss.band} label={rss.band.toUpperCase()} size="xs" />
          </div>
        </div>

        {/* SMF picker */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
          <span className="text-[10px] text-slate-500">View SMF:</span>
          {smfHolders.map(s => (
            <button key={s.id} onClick={() => setSelectedSMFId(s.id)}
              className={`px-2.5 py-1 text-xs rounded ${selectedSMFId === s.id ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s.smfFunction}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* RSS decomposition */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <RssDecomposition components={rss.components} defs={rssComponents} bandText={bandText} bandBar={bandBar} />

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-2">Accountability Boundary</h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-slate-50 rounded">
                <div className="text-lg font-bold text-slate-900">{smf.accountableProcessIds.length}</div>
                <div className="text-[10px] text-slate-500">Processes</div>
              </div>
              <div className="p-2 bg-slate-50 rounded">
                <div className="text-lg font-bold text-slate-900">{smf.accountableControlIds.length}</div>
                <div className="text-[10px] text-slate-500">Controls</div>
              </div>
              <div className="p-2 bg-slate-50 rounded">
                <div className="text-lg font-bold text-slate-900">{smf.accountableObligationIds.length}</div>
                <div className="text-[10px] text-slate-500">Obligations</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-2">SoR Reference</h3>
            <div className="text-xs space-y-1 text-slate-700">
              <div>SoR version: <span className="font-mono">v{smf.sorVersion}</span></div>
              <div>Effective: <span className="font-mono">{smf.sorEffectiveFrom}</span></div>
              <div>Last attestation: <span className="font-mono">{smf.lastAttestationDate}</span></div>
              <div>Conduct rule breaches: <span className={`font-bold ${smf.conductRuleBreaches === 0 ? "text-emerald-600" : "text-rose-600"}`}>{smf.conductRuleBreaches}</span></div>
            </div>
          </div>
        </div>

        {/* Centre: Awaiting acks + capture */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Awaiting My Acknowledgement ({live.awaiting.length})</h3>
              {live.awaiting.length === 0 && <StatusBadge tone="green" label="ALL CLEAR" size="xs" />}
            </div>
            <div className="divide-y divide-slate-100">
              {live.awaiting.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">No items awaiting acknowledgement.</div>
              ) : (
                live.awaiting.map((a, idx) => {
                  const target = a.targetType === "issue" ? getIssue(a.targetId) : a.targetType === "appetite_breach" ? getAppetite(a.targetId) : getKRI(a.targetId);
                  const isExpanded = pendingDecisionId === a.targetId;
                  return (
                    <div key={a.targetId + idx} className="px-5 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{a.targetType.replace("_", " ")}</span>
                            <span className="text-xs font-mono text-slate-700">{a.targetId}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${a.daysOpen > 30 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>{a.daysOpen}d open</span>
                          </div>
                          <div className="text-sm text-slate-900">{target?.title || target?.metric || target?.name || "—"}</div>
                          <div className="text-xs text-slate-500 mt-0.5">Raised {a.raisedDate}</div>
                        </div>
                        <button onClick={() => setPendingDecisionId(isExpanded ? null : a.targetId)}
                          className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-md flex-shrink-0">
                          {isExpanded ? "Cancel" : "Capture decision"}
                        </button>
                      </div>
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <textarea value={decisionRationale} onChange={(e) => setDecisionRationale(e.target.value)}
                            placeholder="Capture your reasonable-steps rationale: what you knew, what you did, what evidence supports the decision…"
                            className="w-full text-xs p-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300" rows={3} />
                          <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => { setPendingDecisionId(null); setDecisionRationale(""); }}
                              className="px-3 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                            <button onClick={() => captureSMFDecision(selectedSMFId, a)} disabled={!decisionRationale.trim()}
                              className="px-3 py-1 text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 rounded disabled:bg-slate-300 disabled:cursor-not-allowed">
                              Sign & lodge
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold">Reasonable Steps Trail</h3>
              <p className="text-[10px] text-slate-500">Chronological · click any event to drill to evidence</p>
            </div>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {live.trail.map((t, idx) => (
                <button key={idx} onClick={() => t.evidenceId && openDrawer("evidence", t.evidenceId, "smcrWorkspace")}
                  className="w-full text-left px-5 py-3 hover:bg-slate-50 transition flex items-start gap-3">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-indigo-500 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-700">{t.eventType}</span>
                      <span className="text-[10px] text-slate-500">{new Date(t.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    </div>
                    <div className="text-xs text-slate-800">{t.label}</div>
                    {t.evidenceId && <div className="text-[10px] font-mono text-indigo-600 mt-0.5">→ {t.evidenceId}</div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: actions + accountable obligations */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-2">Accountable Obligations</h3>
            <div className="space-y-1">
              {smf.accountableObligationIds.map(oid => {
                const o = getObligation(oid);
                if (!o) return null;
                return (
                  <button key={oid} onClick={() => openDrawer("obligation", oid, "smcrWorkspace")}
                    className="w-full text-left p-2 rounded hover:bg-slate-50 text-xs">
                    <div className="font-medium text-slate-900">{o.citationShort}</div>
                    <div className="text-[10px] text-slate-500">{o.regulator} · OCS {o.ocs.score}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <button onClick={() => { setSelectedPackId("AP-S165-FCC-001"); setActiveScreen("monitoringReportBuilder"); }}
            className="w-full p-3 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 rounded-md">
            Generate s.166 Reasonable Steps Pack →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Monitoring Report Builder ───────────────────────────────────
function MonitoringReportBuilder({ variant = 'v2', selectedPackId, setSelectedPackId, openDrawer }) {
  const ui = getUkAuditUi(variant === 'v4' || variant === 'v5' || variant === 'v6' || variant === 'v7' || variant === 'v8' ? 'v3' : variant);
  const pack = getAuditPack(selectedPackId);
  if (!pack) return <EmptyState message="Select a monitoring report." />;

  const compositionRows = [
    { key: "controls", label: "Controls", entityType: "control", data: pack.composition.controls },
    { key: "obligations", label: "Obligations", entityType: "obligation", data: pack.composition.obligations },
    { key: "evidence", label: "Evidence", entityType: "evidence", data: pack.composition.evidence },
    { key: "issues", label: "Issues", entityType: "issue", data: pack.composition.issues },
    { key: "workpapers", label: "Monitoring Tests", entityType: null, data: pack.composition.workpapers },
    { key: "smfRecords", label: "SMF Records", entityType: "smf", data: pack.composition.smfRecords },
    { key: "kriObservations", label: "KRI Observations", entityType: null, data: pack.composition.kriObservations },
    { key: "appetiteObservations", label: "Appetite Observations", entityType: null, data: pack.composition.appetiteObservations },
  ];

  const stages = ["drafting", "internal_review", "legal_review", "ready_to_send", "sent"];
  const stageIdx = stages.indexOf(pack.readinessStatus);

  return (
    <div className="space-y-6">
      {/* Pack picker */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-500">Pack:</span>
        {auditPacks.map(p => (
          <button key={p.id} onClick={() => setSelectedPackId(p.id)}
            className={`px-3 py-1.5 text-xs rounded ${selectedPackId === p.id ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {p.id}
          </button>
        ))}
      </div>

      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <EntityTypeBadge type="auditPack" />
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{pack.scopeType.replace(/_/g, " ")}</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">{pack.targetAudience}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{pack.title}</h2>
            <div className="text-xs text-slate-500 mt-1">
              Window {pack.timeWindowStart} → {pack.timeWindowEnd} · As-of {pack.asOfStateDate} · State hash <span className="font-mono">{pack.asOfStateHash.slice(0, 16)}…</span>
            </div>
          </div>
          <StatusBadge tone={pack.readinessStatus === "ready_to_send" || pack.readinessStatus === "sent" ? "green" : "amber"} label={pack.readinessStatus.replace("_", " ").toUpperCase()} />
        </div>

        {/* Readiness pipeline */}
        <div className="mt-5 flex items-center gap-1">
          {stages.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex-1 flex flex-col items-center ${i <= stageIdx ? "" : "opacity-40"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold ${i < stageIdx ? "bg-emerald-500 text-white" : i === stageIdx ? "bg-indigo-600 text-white ring-4 ring-indigo-100" : "bg-slate-200 text-slate-600"}`}>
                  {i < stageIdx ? "✓" : i + 1}
                </div>
                <div className="text-[10px] text-slate-600 mt-1 font-medium">{s.replace("_", " ")}</div>
              </div>
              {i < stages.length - 1 && <div className={`h-0.5 flex-1 ${i < stageIdx ? "bg-emerald-500" : "bg-slate-200"}`} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Composition */}
        <div className="col-span-12 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Pack Composition</h3>
              <span className="text-xs font-bold text-slate-700">{pack.composition.totalEntities.toLocaleString()} entities</span>
            </div>
            <div className="divide-y divide-slate-100">
              {compositionRows.map(row => {
                const sample = row.data.sampleIds || [];
                return (
                  <button key={row.key} onClick={() => row.entityType && sample[0] && openDrawer(row.entityType, sample[0], "monitoringReportBuilder")}
                    disabled={!row.entityType || !sample[0]}
                    className="w-full text-left px-5 py-3 hover:bg-slate-50 disabled:hover:bg-transparent disabled:cursor-default flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{row.label}</div>
                      {sample.length > 0 && (
                        <div className="text-[10px] text-slate-500 mt-0.5">e.g. {sample.slice(0, 2).join(", ")}{sample.length > 2 ? `… +${sample.length - 2}` : ""}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{row.data.count.toLocaleString()}</span>
                      {row.entityType && sample[0] && <span className="text-[10px] text-indigo-600">→</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm mt-4">
            <h3 className="text-sm font-semibold mb-3">Chain-of-Custody Manifest</h3>
            <div className="space-y-2 text-xs">
              <KVRow k="Evidence count" v={pack.chainOfCustodyManifest.evidenceCount.toLocaleString()} />
              <KVRow k="All hashes verified" v={pack.chainOfCustodyManifest.allHashesVerified ? "✓ Yes" : "✗ No"} tone={pack.chainOfCustodyManifest.allHashesVerified ? "green" : "red"} />
              <KVRow k="Manifest signed" v={pack.chainOfCustodyManifest.manifestSigned ? "✓ Yes" : "Pending"} tone={pack.chainOfCustodyManifest.manifestSigned ? "green" : "amber"} />
              <KVRow k="Manifest TS" v={new Date(pack.chainOfCustodyManifest.manifestTs).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} />
            </div>
          </div>
        </div>

        {/* Narrative */}
        <div className="col-span-12 lg:col-span-7 space-y-4">
<GeneratedNarrative pack={pack} subtitle={ui.narrativeSubtitle} singleParagraph={variant === "v3" || variant === "v4" || variant === "v5" || variant === "v6" || variant === "v7" || variant === "v8"} />

          <div className="flex gap-2">
            <button className="flex-1 py-2.5 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 rounded-md">Route to Executive Review →</button>
            <button className="px-4 py-2.5 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded-md">Export PDF + XLSX + Manifest</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: AI Insight Explorer ──────────────────────────────────────────
function AIInsightExplorer({ openDrawer }) {
  const [filterType, setFilterType] = useState(null);
  const filtered = filterType ? aiInsights.filter(i => i.type === filterType) : aiInsights;
  const types = [...new Set(aiInsights.map(i => i.type))];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">AI Insight Explorer</h2>
        <p className="text-xs text-slate-500">{aiInsights.length} insights · explainable, cited, counter-factual where applicable</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-500">Type:</span>
        <button onClick={() => setFilterType(null)} className={`px-2.5 py-1 text-xs rounded ${!filterType ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>All</button>
        {types.map(t => (
          <button key={t} onClick={() => setFilterType(t)} className={`px-2.5 py-1 text-xs rounded ${filterType === t ? "bg-indigo-100 text-indigo-700 font-medium" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{t.replace("_", " ")}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(i => (
          <button key={i.id} onClick={() => openDrawer("aiInsight", i.id, "aiInsights")}
            className="text-left p-5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-2">
              <span className="text-[10px] font-bold tracking-wider bg-violet-100 text-violet-800 px-2 py-0.5 rounded">AI · {i.type.replace("_", " ")}</span>
              <div className="flex items-center gap-2">
                <StatusBadge tone={i.severity === "high" ? "red" : i.severity === "medium" ? "amber" : "green"} label={i.severity.toUpperCase()} size="xs" />
                <span className="text-[10px] text-slate-500">conf {Math.round(i.confidence * 100)}%</span>
              </div>
            </div>
            <h4 className="text-sm font-bold text-slate-900 mb-1">{i.title}</h4>
            <p className="text-xs text-slate-600 line-clamp-3 mb-3">{i.summary}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>{i.modelId} v{i.modelVersion}</span>
              <span>{i.sourceRecordIds?.length || 0} sources</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── DRAWER ───────────────────────────────────────────────────────────────
function DetailDrawer({ drawer, closeDrawer, drillFromDrawer, drillBack, setActiveScreen, setSelectedSMFId, setSelectedPackId, setSelectedTestId, variant = 'v2' }) {
  const { entityType, entityId, drillPath, sourceScreen } = drawer;

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/30 z-40" onClick={closeDrawer} />
      <div className="fixed inset-y-0 right-0 w-full md:w-[60%] xl:w-[55%] bg-white z-50 shadow-2xl flex flex-col">
        {/* Drawer header */}
        <div className="px-6 py-4 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <EntityTypeBadge type={entityType} />
                <span className="text-xs font-mono text-slate-500">{entityId}</span>
              </div>
              {/* Breadcrumb */}
              {(sourceScreen || drillPath.length > 0) && (
                <div className="text-[10px] text-slate-500 flex items-center gap-1 flex-wrap mb-1">
                  {sourceScreen && <span className="capitalize">{sourceScreen.replace(/([A-Z])/g, " $1")}</span>}
                  {drillPath.map((p, i) => (
                    <React.Fragment key={i}>
                      <span className="text-slate-300">›</span>
                      <span className="font-medium">{p.label}</span>
                    </React.Fragment>
                  ))}
                  <span className="text-slate-300">›</span>
                  <span className="font-medium text-slate-700">current</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1">
              {drillPath.length > 0 && (
                <button onClick={drillBack} className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded">← Back</button>
              )}
              <button onClick={closeDrawer} className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded">✕ Close</button>
            </div>
          </div>
        </div>

        {/* Drawer body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {entityType === "risk" && <RiskDetailContent risk={getRisk(entityId)} drillFromDrawer={drillFromDrawer} />}
          {entityType === "control" && <ControlDetailContent control={getControl(entityId)} drillFromDrawer={drillFromDrawer} />}
          {entityType === "obligation" && <ObligationDetailContent obligation={getObligation(entityId)} drillFromDrawer={drillFromDrawer} />}
          {entityType === "issue" && <IssueDetailContent issue={getIssue(entityId)} drillFromDrawer={drillFromDrawer} />}
          {entityType === "obligation" && variant === "v8" && <ObligationControlTests controlIds={getObligation(entityId)?.linkedControlIds ?? []} />}
          {entityType === "evidence" && <EvidenceDetailContent entityId={entityId} />}
          {entityType === "smf" && <SMFDetailContent smf={getSMF(entityId)} setSelectedSMFId={setSelectedSMFId} setActiveScreen={setActiveScreen} closeDrawer={closeDrawer} />}
          {entityType === "auditPack" && <AuditPackDetailContent pack={getAuditPack(entityId)} setSelectedPackId={setSelectedPackId} setActiveScreen={setActiveScreen} closeDrawer={closeDrawer} />}
          {entityType === "aiInsight" && variant === "v8" && (
            <AIInsightDetailV8
              insight={resolveExplorerInsightV8(aiInsights || [], runBoardDetectorsV8("UK"), entityId)}
              drillFromDrawer={drillFromDrawer}
            />
          )}
          {entityType === "aiInsight" && variant === "v7" && (
            <AIInsightDetailV7
              insight={resolveExplorerInsightV7(aiInsights || [], runBoardDetectorsV7("UK"), entityId)}
              drillFromDrawer={drillFromDrawer}
            />
          )}
          {entityType === "aiInsight" && variant === "v6" && (
            <AIInsightDetailV6
              insight={resolveExplorerInsightV6(aiInsights || [], runBoardDetectorsV6("UK"), entityId)}
              drillFromDrawer={drillFromDrawer}
            />
          )}
          {entityType === "aiInsight" && variant === "v5" && (
            <AIInsightDetailV5
              insight={resolveExplorerInsight(aiInsights || [], runBoardDetectors("UK"), entityId)}
              drillFromDrawer={drillFromDrawer}
            />
          )}
          {entityType === "aiInsight" && variant !== "v5" && variant !== "v6" && variant !== "v7" && variant !== "v8" && (
            <AIInsightDetailContent insight={getInsight(entityId)} drillFromDrawer={drillFromDrawer} />
          )}
          {entityType === "kri" && <KRIDetailContent kri={getKRI(entityId)} drillFromDrawer={drillFromDrawer} />}
          {entityType === "precedent" && variant === "v8" && <PrecedentDetailContentV8 entityId={entityId} />}
          {entityType === "precedent" && variant === "v7" && <PrecedentDetailContentV7 entityId={entityId} />}
          {entityType === "precedent" && variant === "v6" && <PrecedentDetailContentV6 entityId={entityId} />}
          {entityType === "precedent" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <PrecedentDetailContent entityId={entityId} />}
          {entityType === "derivation" && variant === "v8" && <DerivationDetailContentV8 entityId={entityId} />}
          {entityType === "derivation" && variant === "v7" && <DerivationDetailContentV7 entityId={entityId} />}
          {entityType === "derivation" && variant === "v6" && <DerivationDetailContentV6 entityId={entityId} />}
          {entityType === "derivation" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <DerivationDetailContent entityId={entityId} />}
          {entityType === "statusEvidence" && variant === "v8" && <StatusEvidenceDetailContentV8 entityId={entityId} />}
          {entityType === "statusEvidence" && variant === "v7" && <StatusEvidenceDetailContentV7 entityId={entityId} />}
          {entityType === "statusEvidence" && variant === "v6" && <StatusEvidenceDetailContentV6 entityId={entityId} />}
          {entityType === "statusEvidence" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <StatusEvidenceDetailContent entityId={entityId} />}
          {entityType === "crsaRef" && variant === "v8" && <CrsaRefDetailContentV8 entityId={entityId} />}
          {entityType === "crsaRef" && variant === "v7" && <CrsaRefDetailContentV7 entityId={entityId} />}
          {entityType === "crsaRef" && variant === "v6" && <CrsaRefDetailContentV6 entityId={entityId} />}
          {entityType === "crsaRef" && variant !== "v6" && variant !== "v7" && variant !== "v8" && <CrsaRefDetailContent entityId={entityId} />}
        </div>
      </div>
    </>
  );
}

// ─── DRAWER CONTENT: KRI (MLRO ribbon / appetite links) ───────────────────
function KRIDetailContent({ kri, drillFromDrawer }) {
  if (!kri) return <EmptyState message="KRI not found." />;
  const series = (kri.series || []).map((p) => p.value);
  const linkedRisk = kri.riskId ? getRisk(kri.riskId) : null;
  const owner = kri.accountableSMFId ? getSMF(kri.accountableSMFId) : null;
  const curTone = kri.currentBand === "red" ? "rose" : kri.currentBand === "amber" ? "amber" : "emerald";
  const curLabel =
    kri.unit === "%" ? `${kri.current}%` : kri.unit === "count" ? String(kri.current) : String(kri.current);
  const curSub = kri.unit === "count" ? "count" : kri.unit || "";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{kri.name}</h2>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{kri.definition}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat k="Current" v={curLabel} sub={curSub || undefined} tone={curTone} />
        <Stat k="Status band" v={(kri.currentBand || "—").toUpperCase()} tone={curTone} />
        <Stat k="KRI id" v={kri.id} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4">
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2">Appetite thresholds</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <KVRow k="Green" v={Array.isArray(kri.greenBand) ? `${kri.greenBand[0]}–${kri.greenBand[1]} ${kri.unit || ""}` : "—"} tone="green" />
          <KVRow k="Amber" v={Array.isArray(kri.amberBand) ? `${kri.amberBand[0]}–${kri.amberBand[1]} ${kri.unit || ""}` : "—"} tone="amber" />
          <KVRow k="Red" v={Array.isArray(kri.redBand) ? `${kri.redBand[0]}–${kri.redBand[1]} ${kri.unit || ""}` : "—"} tone="red" />
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold mb-2">Trend</h3>
        {series.length ? (
          <Sparkline series={series} band={kri.currentBand || "neutral"} width={320} height={40} fill />
        ) : (
          <p className="text-xs text-slate-500">No series data.</p>
        )}
      </div>

      {linkedRisk && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Linked risk</h3>
          <button
            type="button"
            onClick={() => drillFromDrawer("risk", linkedRisk.id)}
            className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition"
          >
            <div className="text-sm font-medium text-slate-900">{linkedRisk.title}</div>
            <div className="text-[10px] text-indigo-600 mt-1">Open risk detail →</div>
          </button>
        </div>
      )}

      {owner && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Accountable SMF</h3>
          <button
            type="button"
            onClick={() => drillFromDrawer("smf", owner.id)}
            className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition"
          >
            <div className="text-sm font-medium text-slate-900">{owner.name}</div>
            <div className="text-xs text-slate-500">{owner.functionLabel} · {owner.smfFunction}</div>
            <div className="text-[10px] text-emerald-700 mt-1">Open SMF detail →</div>
          </button>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: Risk ─────────────────────────────────────────────────
function RiskDetailContent({ risk, drillFromDrawer }) {
  if (!risk) return <EmptyState message="Risk not found." />;
  const owner = getSMF(risk.accountableSMFId);
  const linkedIssues = issues.filter(i => i.linkedRiskIds.includes(risk.id));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{risk.title}</h2>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{risk.description}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat k="Domain" v={getCROCategory(risk.croCategoryId)?.label || "—"} />
        <Stat k="Inherent" v={risk.inherentRating.toUpperCase()} />
        <Stat k="Residual" v={risk.residualRating.toUpperCase()} tone={risk.residualRating === "high" ? "rose" : risk.residualRating === "medium" ? "amber" : "emerald"} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-baseline gap-3 mb-3">
          <div className={`text-4xl font-bold ${bandText(risk.residualScore >= 70 ? "red" : risk.residualScore >= 50 ? "amber" : "green")}`}>{risk.residualScore}</div>
          <div className="text-xs text-slate-500">Residual Exposure Score</div>
          <span className={`ml-auto text-xs font-medium ${trendTone(risk.trend)}`}>{trendArrow(risk.trend)} {risk.trend.replace("_", " ")}</span>
        </div>
        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">RES Decomposition</div>
          {Object.entries(risk.resDecomposition).map(([k, v]) => {
            const isBand = ["red", "amber", "green"].includes(v);
            return (
              <div key={k} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                <span className="text-slate-600">{k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}</span>
                {isBand
                  ? <StatusBadge tone={v} label={v.toUpperCase()} size="xs" />
                  : <span className="font-bold text-slate-900">{v}</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Accountable SMF</h3>
        <div className="rounded-lg border border-slate-200 p-3">
          <div className="text-sm font-medium">{owner?.name}</div>
          <div className="text-xs text-slate-500">{owner?.functionLabel} · {owner?.smfFunction}</div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Linked Controls ({risk.linkedControlIds.length})</h3>
        <div className="space-y-1">
          {risk.linkedControlIds.map(cid => {
            const c = getControl(cid);
            if (!c) return null;
            return (
              <button key={cid} onClick={() => drillFromDrawer("control", cid)}
                className="w-full text-left p-3 rounded border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900">{c.id}</div>
                    <div className="text-xs text-slate-600 truncate">{c.title}</div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-xs font-bold ${bandBg(c.ces.band)}`}>CES {c.ces.current}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {linkedIssues.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Open Issues ({linkedIssues.length})</h3>
          <div className="space-y-1">
            {linkedIssues.map(i => (
              <button key={i.id} onClick={() => drillFromDrawer("issue", i.id)}
                className="w-full text-left p-3 rounded border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-slate-500">{i.id}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${severityBadge(i.severity)}`}>{i.severity.toUpperCase()}</span>
                </div>
                <div className="text-xs text-slate-800 line-clamp-1">{i.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {risk.linkedObligationIds.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Linked Obligations</h3>
          <div className="flex flex-wrap gap-1">
            {risk.linkedObligationIds.map(oid => {
              const o = getObligation(oid);
              if (!o) return null;
              return (
                <button key={oid} onClick={() => drillFromDrawer("obligation", oid)}
                  className="px-2 py-1 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded border border-purple-200">
                  {o.citationShort}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: Control ──────────────────────────────────────────────
function ControlDetailContent({ control, drillFromDrawer }) {
  if (!control) return <EmptyState message="Control not found." />;
  const linkedInsights = aiInsights.filter(i => i.relatedEntityIds?.some(r => r.type === "control" && r.id === control.id));
  const recentInstances = control.recentInstanceIds.map(id => getControlInstance(id)).filter(Boolean);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{control.title}</h2>
        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{control.description}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat k="Type" v={"—"} />
        <Stat k="Nature" v={"—"} />
        <Stat k="Frequency" v={control.frequency.replace("_", " ")} />
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Three-Dimensional Effectiveness</h3>
        <ThreeDimSignalBars threeDim={control.threeDim} />
        <div className="mt-3 p-3 rounded-lg border border-indigo-200 bg-indigo-50/40">
          <div className="flex items-center justify-between">
            <div className="text-xs text-indigo-900">
              <div className="font-bold mb-0.5">Composite Effectiveness Score</div>
              <div className="text-[10px] text-indigo-700">CES = 0.30 × Operating + 0.25 × Catch + 0.20 × Evidence + …</div>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${bandText(control.ces.band)}`}>{control.ces.current}</div>
              <div className={`text-[10px] ${trendTone(control.ces.trend)}`}>{trendArrow(control.ces.trend)} {control.ces.delta13w >= 0 ? "+" : ""}{control.ces.delta13w} pts (13w)</div>
            </div>
          </div>
        </div>
      </div>

      {control.observedVariantDriftFlag && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3">
          <div className="flex items-start gap-2">
            <span className="text-amber-700">⚠</span>
            <div>
              <div className="text-xs font-bold text-amber-900">Process Variant Drift Detected</div>
              <div className="text-xs text-amber-800 mt-0.5">{control.observedVariantNote}</div>
              <div className="text-[10px] text-amber-700 mt-1">Documented signature: <span className="font-mono">{control.documentedVariantSignature}</span></div>
            </div>
          </div>
        </div>
      )}

      {recentInstances.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Recent Control Instances</h3>
          <div className="space-y-1">
            {recentInstances.slice(0, 6).map(ci => {
              const evMissing = ci.evidenceIds.length === 0;
              return (
                <button key={ci.id} onClick={() => drillFromDrawer("evidence", evMissing ? ci.id : ci.evidenceIds[0])}
                  className="w-full text-left p-2 rounded border border-slate-200 hover:bg-slate-50 grid grid-cols-12 gap-2 text-xs items-center">
                  <span className="col-span-3 font-mono text-slate-700">{ci.id}</span>
                  <span className="col-span-3 text-slate-600">{ci.caseOrTransactionId}</span>
                  <span className="col-span-3">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${ci.outcome === "pass" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>{ci.outcome}</span>
                  </span>
                  <span className="col-span-2 text-slate-500 text-[10px]">EC {ci.evidenceCompletenessScore}%</span>
                  <span className="col-span-1 text-right text-indigo-600">→</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold mb-2">Linked Obligations</h3>
        <div className="flex flex-wrap gap-1">
          {control.linkedObligationIds.map(oid => {
            const o = getObligation(oid);
            if (!o) return null;
            return (
              <button key={oid} onClick={() => drillFromDrawer("obligation", oid)}
                className="px-2 py-1 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded border border-purple-200">
                {o.citationShort} · {o.regulator}
              </button>
            );
          })}
        </div>
      </div>

      {linkedInsights.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">AI Insights</h3>
          <div className="space-y-2">
            {linkedInsights.map(i => (
              <button key={i.id} onClick={() => drillFromDrawer("aiInsight", i.id)}
                className="w-full text-left p-3 rounded border border-violet-200 bg-violet-50/30 hover:bg-violet-50">
                <div className="text-xs font-bold text-slate-900 mb-0.5">{i.title}</div>
                <div className="text-[11px] text-slate-600 line-clamp-2">{i.summary}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: Obligation ───────────────────────────────────────────
function ObligationDetailContent({ obligation, drillFromDrawer }) {
  if (!obligation) return <EmptyState message="Obligation not found." />;
  const linkedIssues = issues.filter(i => i.linkedObligationIds.includes(obligation.id));

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="text-[10px] font-bold tracking-wider bg-purple-100 text-purple-800 px-2 py-0.5 rounded">{obligation.regulator}</span>
          <span className="text-xs font-mono text-slate-700">{obligation.citation}</span>
          {obligation.linkedPrescribedResponsibilities.map(pr => (
            <span key={pr} className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">{pr}</span>
          ))}
          {obligation.consumerDutyRelevant && <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">CONSUMER DUTY</span>}
          {obligation.smcrRelevant && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">SMCR</span>}
        </div>
        <h2 className="text-base font-bold text-slate-900">{obligation.sourceInstrumentTitle}</h2>
        <p className="text-xs text-slate-700 mt-2 leading-relaxed">{obligation.requirementText}</p>
        <a href={obligation.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-indigo-600 hover:underline mt-2 inline-block">View source instrument →</a>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-baseline gap-3 mb-3">
          <div className={`text-3xl font-bold ${bandText(obligation.ocs.band)}`}>{obligation.ocs.score}</div>
          <div className="text-xs text-slate-500">Obligation Coverage Score</div>
          <StatusBadge tone={obligation.ocs.band} label={obligation.ocs.coverageStatus.replace("_", " ").toUpperCase()} size="xs" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <KVRow k="Linked controls" v={obligation.ocs.linkedControlsCount} />
          <KVRow k="Mean linked CES" v={obligation.ocs.meanLinkedCES} />
          <KVRow k="Evidence freshness" v={`${obligation.ocs.evidenceFreshnessDays}d`} />
          <KVRow k="Evidence completeness" v={`${obligation.ocs.evidenceCompleteness}%`} />
        </div>
      </div>

      {obligation.ocs.coverageStatus === "thinly_covered" && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3">
          <div className="text-xs font-bold text-amber-900 mb-1">⚠ Thinly Covered</div>
          <div className="text-xs text-amber-800">Only {obligation.ocs.linkedControlsCount} control(s) currently mitigate this obligation. Consider supplemental controls or compensating measures.</div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold mb-2">Evidence Expectation</h3>
        <ul className="space-y-1">
          {obligation.evidenceExpectation.map((e, i) => (
            <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
              <span className="text-slate-400 mt-0.5">·</span>
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Linked Controls ({obligation.linkedControlIds.length})</h3>
        <div className="space-y-1">
          {obligation.linkedControlIds.map(cid => {
            const c = getControl(cid);
            if (!c) return null;
            return (
              <button key={cid} onClick={() => drillFromDrawer("control", cid)}
                className="w-full text-left p-3 rounded border border-slate-200 hover:bg-slate-50 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{c.id}</div>
                  <div className="text-xs text-slate-600 truncate">{c.title}</div>
                </div>
                <div className={`px-2 py-0.5 rounded text-xs font-bold ${bandBg(c.ces.band)}`}>CES {c.ces.current}</div>
              </button>
            );
          })}
        </div>
      </div>

      {obligation.regulatoryChangeHistory.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Regulatory Change History</h3>
          <div className="space-y-1">
            {obligation.regulatoryChangeHistory.map((h, i) => (
              <div key={i} className="text-xs flex items-start gap-2 p-2 bg-slate-50 rounded">
                <span className="font-mono text-slate-500">v{h.version}</span>
                <span className="text-slate-500">{h.effectiveFrom}</span>
                <span className="text-slate-700 flex-1">{h.summary}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {linkedIssues.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Open Issues</h3>
          <div className="space-y-1">
            {linkedIssues.map(i => (
              <button key={i.id} onClick={() => drillFromDrawer("issue", i.id)}
                className="w-full text-left p-2 rounded border border-slate-200 hover:bg-slate-50 text-xs">
                <span className="font-mono text-slate-500 mr-2">{i.id}</span>
                <span>{i.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: Issue ────────────────────────────────────────────────
function IssueDetailContent({ issue, drillFromDrawer }) {
  if (!issue) return <EmptyState message="Issue not found." />;
  const owner = getActor(issue.ownerId);
  const smf = getSMF(issue.accountableSMFId);
  const remediations = remediationActions.filter(r => r.issueId === issue.id);
  const siblings = issue.siblingIssueIds.map(sid => getIssue(sid)).filter(Boolean);
  const linkedInsights = aiInsights.filter(i => i.relatedEntityIds?.some(r => r.type === "issue" && r.id === issue.id));

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${severityBadge(issue.severity)}`}>{issue.severity.toUpperCase()}</span>
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">{issue.source.replace(/_/g, " ")}</span>
          <StatusBadge tone={issue.status === "closed" ? "green" : "amber"} label={issue.status.replace("_", " ")} size="xs" />
          {issue.regulatoryReportableFlag && <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded">REGULATORY REPORTABLE</span>}
        </div>
        <h2 className="text-lg font-bold text-slate-900">{issue.title}</h2>
        <p className="text-xs text-slate-700 mt-1 leading-relaxed">{issue.description}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat k="Days open" v={issue.daysOpen} tone={issue.daysOpen > 60 ? "rose" : issue.daysOpen > 30 ? "amber" : "emerald"} />
        <Stat k="Raised" v={issue.raisedDate} />
        <Stat k="Target close" v={issue.targetCloseDate} />
      </div>

      {issue.rootCauseClusterId && (
        <div className="rounded-lg border-2 border-indigo-300 bg-indigo-50 p-4">
          <div className="text-[10px] uppercase tracking-wider font-bold text-indigo-700 mb-1">Root Cause Cluster</div>
          <div className="text-base font-bold text-slate-900">{issue.rootCauseClusterName}</div>
          <div className="text-xs text-slate-700 mt-1">{issue.rootCause}</div>
          {issue.pastClusterSuccessRate && (
            <div className="mt-2 text-xs text-indigo-800 italic">📊 {issue.pastClusterSuccessRate}</div>
          )}
          {siblings.length > 0 && (
            <div className="mt-3 pt-3 border-t border-indigo-200">
              <div className="text-[10px] uppercase tracking-wider font-bold text-indigo-700 mb-1">Sibling issues in cluster ({siblings.length})</div>
              <div className="space-y-1">
                {siblings.map(s => (
                  <button key={s.id} onClick={() => drillFromDrawer("issue", s.id)}
                    className="w-full text-left p-2 bg-white rounded border border-indigo-200 hover:border-indigo-400 text-xs">
                    <span className="font-mono text-slate-500 mr-2">{s.id}</span>
                    <span>{s.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold mb-2">Owner & Accountable SMF</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded border border-slate-200 p-2">
            <div className="text-[10px] text-slate-500">Owner</div>
            <div className="text-sm font-medium">{owner?.name || "—"}</div>
            <div className="text-[10px] text-slate-500">{owner?.role}</div>
          </div>
          <div className="rounded border border-slate-200 p-2">
            <div className="text-[10px] text-slate-500">Accountable SMF</div>
            <div className="text-sm font-medium">{smf?.name || "—"}</div>
            <div className="text-[10px] text-slate-500">{smf?.smfFunction}</div>
          </div>
        </div>
      </div>

      {issue.linkedControlInstanceIds.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Empirical Evidence ({issue.linkedControlInstanceIds.length} substantiating instances)</h3>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {issue.linkedControlInstanceIds.slice(0, 6).map(ciId => {
              const ci = getControlInstance(ciId);
              if (!ci) return null;
              return (
                <button key={ciId} onClick={() => drillFromDrawer("evidence", ci.evidenceIds[0] || ciId)}
                  className="w-full text-left p-2 rounded border border-slate-200 hover:bg-slate-50 text-xs flex items-center gap-2">
                  <span className="font-mono text-slate-600">{ci.id}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-700 truncate">{ci.caseOrTransactionId}</span>
                  <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded ${ci.evidenceIds.length === 0 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                    {ci.evidenceIds.length === 0 ? "missing" : "incomplete"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {remediations.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Remediation Actions ({remediations.length})</h3>
          <div className="space-y-2">
            {remediations.map(r => {
              const aOwner = getActor(r.ownerId);
              return (
                <div key={r.id} className="p-3 rounded border border-slate-200">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-mono text-slate-500">{r.id}</span>
                    <StatusBadge tone={r.status === "closed" ? "green" : r.status === "slipped" ? "red" : "amber"} label={r.status.replace("_", " ")} size="xs" />
                  </div>
                  <div className="text-xs text-slate-800 mb-1">{r.description}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{aOwner?.name} · due {r.dueDate}</span>
                    {r.validationStatus && <span className={r.validationStatus === "validated" ? "text-emerald-600 font-bold" : ""}>{r.validationStatus}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {linkedInsights.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">AI Insights</h3>
          {linkedInsights.map(i => (
            <button key={i.id} onClick={() => drillFromDrawer("aiInsight", i.id)}
              className="w-full text-left p-3 mb-2 rounded border border-violet-200 bg-violet-50/30 hover:bg-violet-50">
              <div className="text-xs font-bold text-slate-900 mb-0.5">{i.title}</div>
              <div className="text-[11px] text-slate-600 line-clamp-2">{i.summary}</div>
            </button>
          ))}
        </div>
      )}

      {issue.linkedRiskIds.length + issue.linkedObligationIds.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Linked Entities</h3>
          <div className="flex flex-wrap gap-1">
            {issue.linkedRiskIds.map(rid => (
              <button key={rid} onClick={() => drillFromDrawer("risk", rid)}
                className="px-2 py-1 text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 rounded border border-rose-200">
                Risk · {rid}
              </button>
            ))}
            {issue.linkedObligationIds.map(oid => (
              <button key={oid} onClick={() => drillFromDrawer("obligation", oid)}
                className="px-2 py-1 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 rounded border border-purple-200">
                Obligation · {getObligation(oid)?.citationShort || oid}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: Evidence ─────────────────────────────────────────────
function EvidenceDetailContent({ entityId }) {
  // Resolve: either evidence record id, or control instance id (for missing-evidence placeholder)
  const evidence = getEvidence(entityId);
  let placeholderInstance = null;
  if (!evidence) {
    const ci = getControlInstance(entityId);
    if (ci) placeholderInstance = ci;
  }

  if (placeholderInstance) {
    const ci = placeholderInstance;
    const c = getControl(ci.controlId);
    const step = getProcessStep(ci.stepId);
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-rose-300 bg-rose-50 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">⚠</span>
            <div>
              <div className="text-base font-bold text-rose-900">Evidence Missing</div>
              <div className="text-xs text-rose-700">Control fired but evidence was not captured.</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <KVRow k="Control instance" v={ci.id} />
            <KVRow k="Case / Tx" v={ci.caseOrTransactionId} />
            <KVRow k="Control" v={`${c?.id} · ${c?.title}`} />
            <KVRow k="Step" v={step?.name} />
            <KVRow k="Operator" v={getActor(ci.operatorId)?.name} />
            <KVRow k="Outcome" v={ci.outcome} tone="rose" />
          </div>
          {ci.missingFields?.length > 0 && (
            <div className="mt-3 p-3 bg-white rounded border border-rose-200">
              <div className="text-[10px] uppercase tracking-wider font-bold text-rose-700 mb-1">Missing required fields</div>
              <ul className="space-y-0.5">
                {ci.missingFields.map((f, i) => <li key={i} className="text-xs text-rose-900">· {f}</li>)}
              </ul>
            </div>
          )}
          <div className="mt-2 text-[10px] text-rose-700">Expected standard: <span className="font-mono">{ci.expectedEvidenceStandardId}</span></div>
        </div>
      </div>
    );
  }

  if (!evidence) return <EmptyState message="Evidence not found." />;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold tracking-wider bg-sky-100 text-sky-800 px-2 py-0.5 rounded">{evidence.evidenceType.toUpperCase()}</span>
          {evidence.s166Ready && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">s.166 READY</span>}
          {evidence.consumerDutyRelevant && <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">CONSUMER DUTY</span>}
        </div>
        <h2 className="text-base font-bold text-slate-900 break-all">{evidence.id}</h2>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">Payload preview</div>
        <pre className="text-xs text-slate-800 whitespace-pre-wrap font-mono leading-relaxed">{evidence.payloadPreview}</pre>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Provenance</h3>
        <div className="space-y-2 text-xs">
          <KVRow k="Source system" v={evidence.sourceSystem} />
          <KVRow k="Created" v={new Date(evidence.createdTs).toLocaleString("en-GB")} />
          <KVRow k="Ingested" v={new Date(evidence.ingestedTs).toLocaleString("en-GB")} />
          <KVRow k="Collection" v={evidence.collectionMethod} />
          <KVRow k="Hash" v={<span className="font-mono text-[10px]">{evidence.payloadHash}</span>} />
          <KVRow k="Hash verified" v={evidence.hashVerified ? "✓ Yes" : "✗ No"} tone={evidence.hashVerified ? "green" : "red"} />
          <KVRow k="Chain of custody" v={evidence.chainOfCustodyStatus} tone={evidence.chainOfCustodyStatus === "intact" ? "green" : "red"} />
          <KVRow k="Retention" v={`${evidence.retentionClass.replace("_", " ")} · expires ${evidence.retentionExpiry}`} />
          <KVRow k="Standard" v={evidence.evidenceStandardId} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Evidence Completeness</h3>
        <div className="rounded-lg border border-slate-200 p-3">
          <div className="flex items-baseline justify-between mb-2">
            <div className={`text-3xl font-bold ${bandText(evidence.evidenceCompletenessScore >= 80 ? "green" : evidence.evidenceCompletenessScore >= 60 ? "amber" : "red")}`}>{evidence.evidenceCompletenessScore}%</div>
            <span className="text-[10px] text-slate-500">{evidence.evidenceFreshnessDays}d old</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${bandBar(evidence.evidenceCompletenessScore >= 80 ? "green" : evidence.evidenceCompletenessScore >= 60 ? "amber" : "red")}`} style={{ width: `${evidence.evidenceCompletenessScore}%` }} />
          </div>
          {evidence.missingFields.length > 0 && (
            <div className="mt-3 p-2 bg-amber-50 rounded border border-amber-200">
              <div className="text-[10px] uppercase tracking-wider font-bold text-amber-800 mb-1">Missing fields</div>
              <ul className="text-xs text-amber-900">
                {evidence.missingFields.map((f, i) => <li key={i}>· {f}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Regulator Readiness</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-2 rounded border text-center ${evidence.regulatorReady ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
            <div className="text-[10px] uppercase tracking-wider font-bold">Regulator</div>
            <div className="text-sm font-bold mt-1">{evidence.regulatorReady ? "✓ Ready" : "Pending"}</div>
          </div>
          <div className={`p-2 rounded border text-center ${evidence.s166Ready ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
            <div className="text-[10px] uppercase tracking-wider font-bold">s.166</div>
            <div className="text-sm font-bold mt-1">{evidence.s166Ready ? "✓ Ready" : "Pending"}</div>
          </div>
        </div>
      </div>

      {evidence.linkedAuditPackIds.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Linked Monitoring Reports</h3>
          <div className="space-y-1">
            {evidence.linkedAuditPackIds.map(pid => {
              const p = getAuditPack(pid);
              if (!p) return null;
              return (
                <div key={pid} className="p-2 rounded border border-slate-200 text-xs">
                  <div className="font-mono text-slate-700">{p.id}</div>
                  <div className="text-[10px] text-slate-500">{p.title}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DRAWER CONTENT: SMF ──────────────────────────────────────────────────
function SMFDetailContent({ smf, setSelectedSMFId, setActiveScreen, closeDrawer }) {
  if (!smf) return <EmptyState message="SMF not found." />;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">{smf.smfFunction}</span>
          {smf.prescribedResponsibilities.map(pr => (
            <span key={pr} className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">{pr}</span>
          ))}
        </div>
        <h2 className="text-xl font-bold text-slate-900">{smf.name}</h2>
        <div className="text-sm text-slate-700">{smf.functionLabel}</div>
      </div>

      <div className="rounded-lg border border-slate-200 p-4">
        <div className="flex items-baseline gap-3 mb-2">
          <div className={`text-4xl font-bold ${bandText(smf.rss.band)}`}>{smf.rss.score}</div>
          <div className="text-xs text-slate-500">Reasonable Steps Score</div>
          <StatusBadge tone={smf.rss.band} label={smf.rss.band.toUpperCase()} size="xs" />
        </div>
        <div className="space-y-1.5">
          {Object.entries(smf.rss.components).map(([k, v]) => {
            const t = v >= 80 ? "green" : v >= 60 ? "amber" : "red";
            return (
              <div key={k}>
                <div className="flex justify-between text-[10px]">
                  <span className="text-slate-600">{k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase())}</span>
                  <span className={`font-bold ${bandText(t)}`}>{v}</span>
                </div>
                <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${bandBar(t)}`} style={{ width: `${v}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat k="Processes" v={smf.accountableProcessIds.length} />
        <Stat k="Controls" v={smf.accountableControlIds.length} />
        <Stat k="Obligations" v={smf.accountableObligationIds.length} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <KVRow k="Last attestation" v={smf.lastAttestationDate} />
        <KVRow k="Next due" v={smf.nextAttestationDue} />
        <KVRow k="Conduct breaches" v={smf.conductRuleBreaches} tone={smf.conductRuleBreaches === 0 ? "green" : "red"} />
        <KVRow k="Appointed" v={smf.appointmentDate} />
      </div>

      <button onClick={() => { setSelectedSMFId(smf.id); setActiveScreen("smcrWorkspace"); closeDrawer(); }}
        className="w-full py-2 text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded">
        Open in SMCR Workspace →
      </button>
    </div>
  );
}

// ─── DRAWER CONTENT: AuditPack ────────────────────────────────────────────
function AuditPackDetailContent({ pack, setSelectedPackId, setActiveScreen, closeDrawer }) {
  if (!pack) return <EmptyState message="Pack not found." />;
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">{pack.scopeType.replace(/_/g, " ").toUpperCase()}</span>
          <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">{pack.targetAudience.toUpperCase()}</span>
        </div>
        <h2 className="text-base font-bold text-slate-900">{pack.title}</h2>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <KVRow k="Window" v={`${pack.timeWindowStart} → ${pack.timeWindowEnd}`} />
        <KVRow k="As-of" v={pack.asOfStateDate} />
        <KVRow k="Total entities" v={pack.composition.totalEntities.toLocaleString()} />
        <KVRow k="Readiness" v={pack.readinessStatus.replace("_", " ")} tone="amber" />
      </div>
      <div className="text-xs text-slate-700 leading-relaxed line-clamp-6">{pack.generatedNarrative}</div>
      <button onClick={() => { setSelectedPackId(pack.id); setActiveScreen("monitoringReportBuilder"); closeDrawer(); }}
        className="w-full py-2 text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded">
        Open in Pack Builder →
      </button>
    </div>
  );
}

// ─── DRAWER CONTENT: AI Insight ───────────────────────────────────────────
function AIInsightDetailContent({ insight, drillFromDrawer }) {
  if (!insight) return <EmptyState message="Insight not found." />;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="text-[10px] font-bold tracking-wider bg-violet-100 text-violet-800 px-2 py-0.5 rounded">AI · {insight.type.replace("_", " ")}</span>
          <StatusBadge tone={insight.severity === "high" ? "red" : insight.severity === "medium" ? "amber" : "green"} label={insight.severity.toUpperCase()} size="xs" />
          <span className="text-[10px] text-slate-500">conf {Math.round(insight.confidence * 100)}%</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900">{insight.title}</h2>
        <p className="text-xs text-slate-700 mt-2 leading-relaxed">{insight.summary}</p>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Model Lineage</h3>
        <div className="rounded-lg border border-slate-200 p-3 space-y-1 text-xs">
          <KVRow k="Model" v={insight.modelId} />
          <KVRow k="Version" v={insight.modelVersion} />
          <KVRow k="Generated" v={new Date(insight.generatedAt).toLocaleString("en-GB")} />
          <KVRow k="Independence" v={
            !insight.independenceLineage.inputsFromLOD1 && !insight.independenceLineage.inputsFromLOD2 ? "✓ 3LoD-clean" : "Mixed"
          } tone={!insight.independenceLineage.inputsFromLOD1 && !insight.independenceLineage.inputsFromLOD2 ? "green" : "amber"} />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Methodology</h3>
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
          {insight.methodology}
        </div>
      </div>

      {insight.sourceRecordIds?.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Source Records ({insight.sourceRecordIds.length})</h3>
          <div className="space-y-1">
            {insight.sourceRecordIds.map((s, i) => (
              <button key={i} onClick={() => drillFromDrawer(s.type, s.id)}
                className="w-full text-left p-2 rounded border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 text-xs flex items-center gap-2">
                <EntityTypeBadge type={s.type} />
                <span className="font-mono text-slate-600">{s.id}</span>
                <span className="text-slate-700 truncate flex-1">{s.label}</span>
                <span className="text-indigo-600">→</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {insight.counterfactual && (
        <div className="rounded-lg border-2 border-emerald-300 bg-emerald-50 p-4">
          <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-800 mb-1">Counterfactual</div>
          <div className="text-xs text-emerald-900 leading-relaxed">{insight.counterfactual}</div>
        </div>
      )}

      {insight.inputsNotSeen?.length > 0 && (
        <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-4">
          <div className="text-[10px] uppercase tracking-wider font-bold text-amber-800 mb-1">Inputs Not Seen by Model</div>
          <ul className="text-xs text-amber-900 space-y-0.5">
            {insight.inputsNotSeen.map((x, i) => <li key={i}>· {x}</li>)}
          </ul>
          <div className="mt-2 text-[10px] text-amber-700 italic">Human judgement should weight these factors before acting on this insight.</div>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold mb-2">Human Action</h3>
        <div className="rounded-lg border border-slate-200 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-600">Status</span>
            <StatusBadge tone={insight.humanActionStatus === "acknowledged" || insight.humanActionStatus === "actioned" ? "green" : "amber"} label={insight.humanActionStatus.replace(/_/g, " ")} size="xs" />
          </div>
          <div className="flex gap-2 mt-3">
            <button className="flex-1 py-2 text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 rounded">Acknowledge</button>
            <button className="flex-1 py-2 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 rounded">Reject with rationale</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────
function Stat({ k, v, sub, tone = "slate" }) {
  const colors = { slate: "text-slate-900", emerald: "text-emerald-700", amber: "text-amber-700", rose: "text-rose-700" };
  return (
    <div className="p-2 rounded bg-slate-50 border border-slate-200">
      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{k}</div>
      <div className={`text-lg font-bold ${colors[tone] || "text-slate-900"}`}>{v}</div>
      {sub && <div className="text-[10px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function KVRow({ k, v, tone }) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">{k}</span>
      <span className={`text-xs font-medium ${tone ? bandText(tone) : "text-slate-800"}`}>{v}</span>
    </div>
  );
}
