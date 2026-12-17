import { CROReportV8 } from "@/components/UKBankingAudit/v8/report/CROReportV8";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "RiskTrace.uk · CRO Report" };

export default function UKBankingAuditV8ReportPage() {
  return <CROReportV8 />;
}
