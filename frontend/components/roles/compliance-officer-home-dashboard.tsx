"use client";

import { useCallback, useMemo, useState } from "react";
import { NewAssessmentCycleModal } from "@/components/assessments/new-assessment-cycle-modal";
import {
  ComplianceOverviewPanel,
  CyclePerformanceSection,
  DeadlinesCalendarModal,
  RoleDashboardHero,
  StatKpiArticleGrid,
  UpcomingDeadlinesPanel,
  type CycleInsight,
} from "@/components/roles/shared";
import { daysTo, monthEnd, monthStart, phaseLabel, toDateKey } from "@/components/roles/shared/utils";
import { dashboardPrimaryGradient } from "@/lib/dashboard-button-tokens";
import { DASHBOARD_MAX_WIDTH_CLASS, DASHBOARD_PAGE_BG_CLASS } from "@/lib/ui-layout";
import { useAuth } from "@/lib/auth-context";

export type { CycleDashboard, CycleInsight } from "@/components/roles/shared";

export function ComplianceOfficerHomeDashboard({
  userName,
  insights,
  loading,
  onCycleDeleted,
}: {
  userName: string;
  insights: CycleInsight[];
  loading: boolean;
  /** Updates global dashboard state so KPIs, deadlines, and lists drop the deleted cycle. */
  onCycleDeleted?: (cycleId: string) => void;
}) {
  const { activeCycleId, setActiveCycleId } = useAuth();
  const cycles = useMemo(() => insights.map((i) => i.cycle), [insights]);
  const [visualCycleId, setVisualCycleId] = useState<string | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isNewCycleOpen, setIsNewCycleOpen] = useState(false);

  // Drop the highlighted cycle if it is no longer in the list (adjusted during render, not in an effect).
  if (visualCycleId && !insights.some((i) => i.cycle.id === visualCycleId)) {
    setVisualCycleId(null);
  }

  const sortedInsights = useMemo(
    () =>
      [...insights].sort((a, b) => {
        const da = daysTo(a.cycle.target_submission_date ?? a.cycle.end_date) ?? Number.POSITIVE_INFINITY;
        const db = daysTo(b.cycle.target_submission_date ?? b.cycle.end_date) ?? Number.POSITIVE_INFINITY;
        return da - db;
      }),
    [insights]
  );

  const cycleOptions = useMemo(
    () => sortedInsights.map((i) => ({ id: i.cycle.id, display_id: i.cycle.display_id })),
    [sortedInsights]
  );

  const totals = useMemo(() => {
    return insights.reduce(
      (acc, item) => {
        acc.controls += item.dashboard?.total_controls ?? 0;
        acc.evidence += item.dashboard?.evidence_items ?? 0;
        acc.evidenceTotal += item.dashboard?.total_evidence_items ?? 0;
        acc.scoreSum += item.dashboard?.overall_score ?? 0;
        acc.scoreCount += item.dashboard ? 1 : 0;
        return acc;
      },
      { controls: 0, evidence: 0, evidenceTotal: 0, scoreSum: 0, scoreCount: 0 }
    );
  }, [insights]);

  /** Submissions in reviewer queue (API evidence_in_review), summed across all cycles — matches Compliance Overview. */
  const inReviewAcrossCycles = useMemo(() => {
    return insights.reduce((sum, r) => sum + (r.dashboard?.evidence_in_review ?? 0), 0);
  }, [insights]);

  const deadlineRows = useMemo(() => {
    return sortedInsights
      .map((r) => {
        const days = daysTo(r.cycle.target_submission_date ?? r.cycle.end_date);
        return { ...r, days };
      })
      .filter((r): r is typeof r & { days: number } => r.days !== null)
      .slice(0, 6);
  }, [sortedInsights]);

  const calendarDeadlines = useMemo(() => {
    return sortedInsights
      .map((r) => {
        const raw = r.cycle.target_submission_date ?? r.cycle.end_date;
        if (!raw) return null;
        const d = new Date(raw);
        if (Number.isNaN(d.getTime())) return null;
        return {
          date: d,
          key: toDateKey(d),
          label: r.cycle.label,
          displayId: r.cycle.display_id,
          phase: phaseLabel(r.cycle.phase),
          cycleId: r.cycle.id,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [sortedInsights]);

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => monthStart(new Date()));
  const calendarMonthLabel = calendarMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const start = monthStart(calendarMonth);
  const end = monthEnd(calendarMonth);
  const startOffset = start.getDay();
  const daysInMonth = end.getDate();
  const deadlineMap = useMemo(() => {
    const map = new Map<
      string,
      { label: string; displayId: string; phase: string; cycleId: string }[]
    >();
    calendarDeadlines.forEach((d) => {
      if (!map.has(d.key)) map.set(d.key, []);
      map.get(d.key)!.push({
        label: d.label,
        displayId: d.displayId,
        phase: d.phase,
        cycleId: d.cycleId,
      });
    });
    return map;
  }, [calendarDeadlines]);

  /** Jump the calendar to the active cycle's deadline month (adjusted during render, not in an effect). */
  const [prevCalendarSync, setPrevCalendarSync] = useState({ activeCycleId, isCalendarOpen, calendarDeadlines });
  if (
    prevCalendarSync.activeCycleId !== activeCycleId ||
    prevCalendarSync.isCalendarOpen !== isCalendarOpen ||
    prevCalendarSync.calendarDeadlines !== calendarDeadlines
  ) {
    setPrevCalendarSync({ activeCycleId, isCalendarOpen, calendarDeadlines });
    if (isCalendarOpen && activeCycleId) {
      const hit = calendarDeadlines.find((x) => x.cycleId === activeCycleId);
      if (hit?.date) setCalendarMonth(monthStart(hit.date));
    }
  }

  const complianceOverview = useMemo(() => {
    const sourceInsights = visualCycleId
      ? sortedInsights.filter((r) => r.cycle.id === visualCycleId)
      : sortedInsights;

    let evidenceSubmitted = 0;
    let evidenceNotSubmitted = 0;
    let reviewCompleted = 0;
    let inReview = 0;

    sourceInsights.forEach((r) => {
      const evidenceDone = r.dashboard?.evidence_items ?? 0;
      const evidenceTotal = r.dashboard?.total_evidence_items ?? 0;
      const realInReview = r.dashboard?.evidence_in_review ?? 0;
      const realReviewCompleted = Math.max(0, evidenceDone - realInReview);

      evidenceSubmitted += evidenceDone;
      evidenceNotSubmitted += Math.max(0, evidenceTotal - evidenceDone);
      reviewCompleted += realReviewCompleted;
      inReview += realInReview;
    });

    const total = evidenceSubmitted + evidenceNotSubmitted + reviewCompleted + inReview;
    const pct = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);

    const submittedPct = pct(evidenceSubmitted);
    const notSubmittedPct = pct(evidenceNotSubmitted);
    const reviewCompletedPct = pct(reviewCompleted);
    const inReviewPct = pct(inReview);

    const topBucket = [
      { label: "Submitted", value: submittedPct },
      { label: "Not Submitted", value: notSubmittedPct },
      { label: "Review Completed", value: reviewCompletedPct },
      { label: "In Review", value: inReviewPct },
    ].sort((a, b) => b.value - a.value)[0];

    return {
      center: topBucket?.value ?? 0,
      centerLabel: topBucket?.label ?? "Submitted",
      totalCycles: total,
      selectedCycle: sourceInsights[0]?.cycle ?? null,
      selectedCycleEvidencePct:
        sourceInsights[0] && (sourceInsights[0].dashboard?.total_evidence_items ?? 0) > 0
          ? Math.round(
              ((sourceInsights[0].dashboard?.evidence_items ?? 0) /
                (sourceInsights[0].dashboard?.total_evidence_items ?? 0)) *
                100
            )
          : 0,
      selectedCycleHealthPct: sourceInsights[0]?.dashboard?.overall_score ?? 0,
      selectedCycleCreatedOn: sourceInsights[0]?.cycle?.created_at
        ? new Date(sourceInsights[0].cycle.created_at).toLocaleDateString()
        : "n/a",
      rows: [
        { label: "Evidence Submitted", value: submittedPct, count: evidenceSubmitted, color: "#14b8a6" },
        { label: "Not Submitted", value: notSubmittedPct, count: evidenceNotSubmitted, color: "#f59e0b" },
        { label: "Review Completed", value: reviewCompletedPct, count: reviewCompleted, color: "#10b981" },
        { label: "In Review", value: inReviewPct, count: inReview, color: "#3b82f6" },
      ],
    };
  }, [sortedInsights, visualCycleId]);

  const avgScore = totals.scoreCount > 0 ? Math.round(totals.scoreSum / totals.scoreCount) : 0;
  const evidencePct = totals.evidenceTotal > 0 ? Math.round((totals.evidence / totals.evidenceTotal) * 100) : 0;
  const inFlight = cycles.filter((c) => !["submitted", "archived"].includes((c.phase || "").toLowerCase())).length;
  const urgentCycles = deadlineRows.filter((d) => d.days <= 2).length;
  const firstName = userName.split(/\s+/)[0] ?? "there";
  const kpiCards = [
    {
      label: "Cycles",
      value: String(cycles.length),
      sub: "Total assessments",
      tone: "bg-[var(--primary-muted)] text-[var(--primary)]",
    },
    {
      label: "In Progress",
      value: String(inFlight),
      sub: `${urgentCycles} urgent`,
      tone: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    },
    {
      label: "Avg Score",
      value: `${avgScore}%`,
      sub: "Compliance health",
      tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    },
    {
      label: "Controls",
      value: String(totals.controls),
      sub: "Across cycles",
      tone: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    },
    {
      label: "Evidence",
      value: String(totals.evidence),
      sub: `${evidencePct}% uploaded`,
      tone: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
    },
    {
      label: "In Review",
      value: String(inReviewAcrossCycles),
      sub: "Across all cycles",
      tone: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
    },
  ];
  const importantKpiCards = [kpiCards[0], kpiCards[1], kpiCards[2], kpiCards[5]];

  const calendarCycleSelectOptions = useMemo(
    () => cycles.map((c) => ({ id: c.id, label: c.label, display_id: c.display_id, cycle_year: c.cycle_year })),
    [cycles]
  );

  const handleCalendarCycleChange = useCallback(
    (id: string | null) => {
      if (id === null) {
        setActiveCycleId(null);
        return;
      }
      const c = cycles.find((x) => x.id === id);
      if (c) setActiveCycleId(id, { label: c.label, cycle_year: c.cycle_year, display_id: c.display_id });
    },
    [cycles, setActiveCycleId]
  );

  return (
    <div className={`${DASHBOARD_MAX_WIDTH_CLASS} ${DASHBOARD_PAGE_BG_CLASS} space-y-5 pb-6`}>
      <RoleDashboardHero
        eyebrow="Compliance Officer Command Center"
        greetingName={firstName}
        description="Monitor every cycle, every phase, and identify risks before they impact audit timelines."
        primaryActions={[
          {
            onClick: () => setIsNewCycleOpen(true),
            label: "+ New cycle",
            gradient: dashboardPrimaryGradient("compliance_officer"),
          },
          { href: "/report", label: "Export report", gradient: dashboardPrimaryGradient("compliance_officer") },
        ]}
      />

      <StatKpiArticleGrid
        items={importantKpiCards}
        loading={loading}
        ariaLabel="Compliance Officer KPI cards"
        columnsClassName="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <CyclePerformanceSection
          sortedInsights={sortedInsights}
          loading={loading}
          onCycleDeleted={onCycleDeleted}
          visualCycleId={visualCycleId}
          onVisualCycleChange={setVisualCycleId}
          cycleOptions={cycleOptions}
          role="compliance_officer"
        />

        <div className="space-y-5">
          <UpcomingDeadlinesPanel
            deadlineRows={deadlineRows}
            loading={loading}
            role="compliance_officer"
            onOpenCalendar={(focusDate) => {
              const first = calendarDeadlines[0]?.date ?? new Date();
              const d = focusDate ?? first;
              setCalendarMonth(monthStart(d));
              setIsCalendarOpen(true);
            }}
          />

          <ComplianceOverviewPanel
            complianceOverview={complianceOverview}
            hasSelectedCycle={visualCycleId !== null}
            onShowAllCycles={() => setVisualCycleId(null)}
            visualCycleId={visualCycleId}
            onVisualCycleChange={setVisualCycleId}
            cycleOptions={cycleOptions}
            role="compliance_officer"
          />
        </div>
      </section>

      <DeadlinesCalendarModal
        open={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        calendarMonth={calendarMonth}
        onCalendarMonthChange={setCalendarMonth}
        startOffset={startOffset}
        daysInMonth={daysInMonth}
        calendarMonthLabel={calendarMonthLabel}
        deadlineMap={deadlineMap}
        buttonRole="compliance_officer"
        activeCycleId={activeCycleId}
        cycleSelectOptions={calendarCycleSelectOptions}
        onSelectCycle={handleCalendarCycleChange}
      />

      <NewAssessmentCycleModal
        open={isNewCycleOpen}
        onClose={() => setIsNewCycleOpen(false)}
      />
    </div>
  );
}
