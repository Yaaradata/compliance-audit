import UKBankingControlTrace from "@/components/UKBankingAudit/UKBankingControlTrace";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "RiskTrace.uk · UK Banking Audit" };

export default function UKBankingAuditV8Page() {
  return <UKBankingControlTrace variant="v8" />;
}
