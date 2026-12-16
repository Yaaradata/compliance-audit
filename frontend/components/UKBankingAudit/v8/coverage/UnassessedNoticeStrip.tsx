"use client";

import { ClaimLine } from "@/components/UKBankingAudit/v8/ClaimLine";
import {
  enforcementWindowStart,
  unassessedNoticeSummary,
  type EnforcementNoticeItem,
} from "@/lib/ukbankingaudit/v8/enforcementCoverage";
import { displayDate } from "@/lib/ukbankingaudit/v8/alignedFormat";

const STATUS_LABEL: Record<EnforcementNoticeItem["applicabilityStatus"], string> = {
  not_assessed: "not assessed",
  in_progress: "assessment in progress",
  completed: "assessed",
};

type Props = {
  notices: EnforcementNoticeItem[];
  onOpenEvidence?: (ref: string) => void;
};

/**
 * Always-visible queue above lens tabs — enforcement notices not yet assessed
 * for applicability (Barclays-shaped awareness card).
 */
export function UnassessedNoticeStrip({ notices, onOpenEvidence }: Props) {
  const summary = unassessedNoticeSummary(notices);
  if (summary.totalReaching === 0) return null;

  const notAssessed = summary.items.filter((n) => n.applicabilityStatus === "not_assessed").length;
  const copy =
    `${summary.totalReaching} FCA enforcement notice${summary.totalReaching === 1 ? "" : "s"} published in the last 18 months ` +
    `(since ${displayDate(enforcementWindowStart())}) reach${summary.totalReaching === 1 ? "es" : ""} a control or requirement you own. ` +
    `${notAssessed} ${notAssessed === 1 ? "has" : "have"} not yet been assessed for applicability.`;

  return (
    <section className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
      <div className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
        Enforcement applicability queue
      </div>
      <ClaimLine derivation="RULE" evidenceRef="ENF-NOTICE-QUEUE" onOpenEvidence={onOpenEvidence}>
        {copy}
      </ClaimLine>
      <ul className="mt-3 divide-y divide-rose-100 rounded-lg border border-rose-100 bg-white">
        {[...summary.items]
          .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
          .map((n) => (
            <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]">
              <span className="font-semibold text-slate-800">
                {n.regulatorBody} · {displayDate(n.publishedDate)} · {n.precedent.respondent}
              </span>
              <span className="text-slate-500">
                {n.ageDays}d · {n.controlCount} control{n.controlCount === 1 ? "" : "s"} reached · {STATUS_LABEL[n.applicabilityStatus]}
              </span>
            </li>
          ))}
      </ul>
    </section>
  );
}
