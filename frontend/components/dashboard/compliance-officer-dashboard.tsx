"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { getArchitectureTypeFromApi } from "@/lib/api-architecture";
import { getArchitecture, getDomainsForArchitecture } from "@/lib/frameworks/swift-cscf";
import { OverallProgress } from "@/components/dashboard/overall-progress";
import { DomainCard } from "@/components/dashboard/domain-card";
import { ControlHeatmap } from "@/components/dashboard/control-heatmap";
import { ProgressBar } from "@/components/ui/progress-bar";
import { LoadingState } from "@/components/ui/loading-state";
import { scoreColor } from "@/lib/utils";
import type { Control, Domain } from "@/lib/types";

interface DomainScore {
  id: string;
  name: string;
  completed: number;
  total: number;
  score: number;
}

interface ControlScore {
  id: string;
  name: string;
  type: string;
  score: number;
  status: string;
  evidence_count: number;
}

interface DashboardData {
  overall_score: number;
  mandatory_controls: number;
  total_controls: number;
  evidence_items: number;
  total_evidence_items: number;
  gaps_identified: number;
  domain_scores: DomainScore[];
  control_scores: ControlScore[];
  gaps: { control_id: string; name: string; score: number }[];
  suggestions: string[];
}

export function ComplianceOfficerDashboard({ cycleId }: { cycleId: string }) {
  const { selectedArchitectureId } = useAuth();
  const fallbackArch = selectedArchitectureId ? getArchitecture(selectedArchitectureId) : null;
  const staticDomains = getDomainsForArchitecture(fallbackArch?.domainIds);

  const [archMeta, setArchMeta] = useState<{ id: string; name: string; subtitle: string } | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedControl, setSelectedControl] = useState<Control | null>(null);

  useEffect(() => {
    if (!selectedArchitectureId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data from the API; loading/reset flags are set as part of the fetch
      setArchMeta(null);
      return;
    }
    getArchitectureTypeFromApi(selectedArchitectureId)
      .then((a) => setArchMeta(a ? { id: a.id, name: a.name, subtitle: a.subtitle } : null))
      .catch(() => setArchMeta(null));
  }, [selectedArchitectureId]);

  useEffect(() => {
    if (!cycleId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data from the API; loading/reset flags are set as part of the fetch
      setDashboard(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get<DashboardData>(`/assessments/${cycleId}/dashboard`)
      .then(setDashboard)
      .catch(() => setDashboard(null))
      .finally(() => setLoading(false));
  }, [cycleId]);

  const domainsForCards: Domain[] = useMemo(() => {
    const byId = new Map(dashboard?.domain_scores?.map((s) => [s.id, s]) ?? []);
    return staticDomains.map((d) => {
      const score = byId.get(d.id);
      return {
        ...d,
        completed: score?.completed ?? 0,
        items: score?.total ?? d.items,
        gap: null,
      };
    });
  }, [dashboard?.domain_scores, staticDomains]);

  const controlScores = dashboard?.control_scores;
  const controlsForHeatmap: Control[] = useMemo(() => {
    if (!controlScores?.length) return [];
    return controlScores.map((c) => ({
      id: c.id,
      name: c.name,
      type: (c.type === "M" ? "M" : "A") as "M" | "A",
      objective: 0,
      score: Math.round(c.score),
      evidenceCount: c.evidence_count ?? 0,
      status: (c.status as Control["status"]) ?? "gap",
    }));
  }, [controlScores]);

  const mandatoryApproved = useMemo(() => {
    if (!controlScores) return 0;
    return controlScores.filter((c) => c.type === "M" && c.score >= 99).length;
  }, [controlScores]);

  if (loading) return <LoadingState message="Loading dashboard…" />;
  if (!dashboard) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <section aria-label="Overall progress">
        <OverallProgress
        overallPct={Math.round(dashboard.overall_score)}
        mandatoryApproved={mandatoryApproved}
        mandatoryTotal={dashboard.mandatory_controls}
        completedItems={dashboard.evidence_items}
        totalItems={dashboard.total_evidence_items}
        />
      </section>
      {(archMeta || fallbackArch) && (
        <div className="mb-4 flex items-center gap-2 text-xs text-slate-600">
          <span className="font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">{archMeta?.id ?? fallbackArch?.id}</span>
          <span>{archMeta?.subtitle ?? fallbackArch?.subtitle}</span>
          <span className="text-slate-400">·</span>
          <span>
            {(dashboard?.control_scores?.filter((c) => c.type === "M").length ?? 0)}M + {(dashboard?.control_scores?.filter((c) => c.type === "A").length ?? 0)}A controls
          </span>
          <span className="text-slate-400">·</span>
          <span>{domainsForCards.length} domains</span>
        </div>
      )}
      <section aria-label="Evidence domains and controls" className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
        <div>
          <div className="text-sm font-semibold mb-3" style={{ color: "var(--foreground)" }}>Evidence Domains</div>
          <div className="grid grid-cols-2 gap-3">
            {domainsForCards.map((d) => (
              <DomainCard key={d.id} domain={d} cycleId={cycleId} />
            ))}
          </div>
        </div>
        <div>
          <div className="text-sm font-semibold mb-3" style={{ color: "var(--foreground)" }}>Control Sufficiency ({controlsForHeatmap.length})</div>
          <div className="card rounded-xl p-3">
            {controlsForHeatmap.length > 0 ? (
              <>
                <ControlHeatmap controls={controlsForHeatmap} onSelect={setSelectedControl} selected={selectedControl} />
                {selectedControl && (
                  <div className="mt-3 p-2.5 bg-gray-50 rounded-lg text-xs">
                    <div className="font-bold text-gray-800">{selectedControl.id} {selectedControl.name}</div>
                    <div className="flex gap-2 mt-1.5 items-center">
                      <ProgressBar pct={selectedControl.score} h={6} className="flex-1" />
                      <span className="font-bold min-w-[36px]" style={{ color: scoreColor(selectedControl.score) }}>{selectedControl.score}%</span>
                    </div>
                    <div className="mt-1 text-gray-500">
                      {selectedControl.evidenceCount} evidence items · {selectedControl.type === "M" ? "Mandatory" : "Advisory"}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">No controls in scope yet. Complete architecture selection to see control sufficiency.</p>
            )}
          </div>
        </div>
      </section>
      <section aria-label="Quick actions" className="flex flex-wrap gap-3">
        <Link
          href={`/cycles/${cycleId}/review`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200/80 transition-[box-shadow,background-color,transform] hover:bg-blue-200 hover:shadow-[var(--interactive-glow-subtle)] active:scale-[0.99]"
        >
          Review Queue
        </Link>
        <Link
          href={`/cycles/${cycleId}/approval`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-violet-100 text-violet-800 border border-violet-200/80 transition-[box-shadow,background-color,transform] hover:bg-violet-200 hover:shadow-[var(--interactive-glow-subtle)] active:scale-[0.99]"
        >
          Approval Gates
        </Link>
      </section>
    </div>
  );
}
