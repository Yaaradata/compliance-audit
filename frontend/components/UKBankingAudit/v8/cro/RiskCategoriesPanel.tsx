"use client";

import { CategoryTileGrid } from "@/components/UKBankingAudit/v8/CategoryTileGrid";
import type { RiskDomainV4 } from "@/components/UKBankingAudit/v8/types";

type Props = {
  domains: RiskDomainV4[];
  onOpen: (id: string) => void;
};

/**
 * CRO nine-domain category zone.
 * Uses the same outer panel boundary as the Board Signals zone.
 */
export function RiskCategoriesPanel({ domains, onOpen }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
      <CategoryTileGrid
        domains={domains}
        onOpen={onOpen}
      />
    </section>
  );
}
