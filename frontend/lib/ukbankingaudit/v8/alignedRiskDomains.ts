/**
 * v8 alignment of the shared nine-domain profile (riskDomainsV4, read on a copy)
 * with the v8 risk appetite metrics in data/rams.ts, which are the single source
 * of truth for November 2026 (as at 5 Nov 2026).
 *
 * The values are written out here rather than read from data/rams.ts because
 * rams.ts → config.ts → riskDomainsV8.ts would be an import cycle. The test
 * alignedData.test.ts checks every figure below against RAMS, so the two
 * cannot drift apart silently.
 */
import type { DomainKri, RemediationPlan, RiskDomainV4 } from "../riskDomainTypes";

/** RAM-FC-02 KYC refresh backlog on high-risk relationships (cases): Nov 4,380 · limit 1,000 · tolerance 5,000. */
export const ALIGNED_KYC_BACKLOG = { value: 4380, junValue: 4210, limit: 1000, tolerance: 5000 } as const;
/** RAM-FC-03 AML alert backlog above SLA (%): Nov 6.4 · limit 5 · tolerance 8. */
export const ALIGNED_AML_ALERT_BACKLOG = { value: 6.4, limit: 5, tolerance: 8 } as const;
/** RAM-FC-04 TM alerts closed within SLA (%): Nov 86 · limit 95 · tolerance 80. */
export const ALIGNED_TM_SLA = { value: 86, limit: 95, tolerance: 80 } as const;
/** RAM-FC-05 EDD completed on time (%): Nov 93 · limit 98 · tolerance 90. */
export const ALIGNED_EDD_ON_TIME = { value: 93, limit: 98, tolerance: 90 } as const;
/** RAM-FC-06 High-risk reviews overdue (%): Nov 17 · limit 5 · tolerance 20. */
export const ALIGNED_HIGH_RISK_OVERDUE = { value: 17, limit: 5, tolerance: 20 } as const;
/** RAM-FC-07 Sanctions screening coverage (%): Nov 99.9 · limit 99.5. */
export const ALIGNED_SCREENING_COVERAGE = { value: 99.9, limit: 99.5, tolerance: 99 } as const;
/** RAM-FC-08 SARs filed on time (%): Nov 99.1 · limit 98 · tolerance 95. */
export const ALIGNED_SAR_ON_TIME = { value: 99.1, limit: 98, tolerance: 95 } as const;
/** RAM-LQ-01 LCR (%): Jun 155 → Nov 148 · limit 120 · tolerance 105 · regulatory minimum 100. */
export const ALIGNED_LCR = { value: 148, junValue: 155, limit: 120, tolerance: 105, regulatoryMinimum: 100 } as const;
/** RAM-LQ-02 NSFR (%): Nov 118 · limit 110. */
export const ALIGNED_NSFR = { value: 118, limit: 110, tolerance: 105 } as const;

/** KYC refresh plan (data/pathsToGreen.ts PTG-RAM-FC-02). */
export const KYC_PLAN = {
  originalTargetDate: "2026-10-31",
  targetDate: "2027-03-31",
  decisionDate: "2026-10-12",
  committee: "Board Risk Committee",
} as const;

/** Cyber & Information Security path (data/pathsToGreen.ts PTG-RAM-CY-01). */
export const CYBER_PLAN = { amberDate: "2026-11-30", targetDate: "2027-01-29" } as const;

const FC_KRIS: DomainKri[] = [
  { label: "KYC Periodic Review Backlog", value: ALIGNED_KYC_BACKLOG.value, target: ALIGNED_KYC_BACKLOG.limit, unit: "cases", status: "AMBER" },
  { label: "High-Risk Reviews Overdue", value: ALIGNED_HIGH_RISK_OVERDUE.value, target: ALIGNED_HIGH_RISK_OVERDUE.limit, unit: "%", status: "AMBER" },
  { label: "TM Alerts Closed in SLA", value: ALIGNED_TM_SLA.value, target: ALIGNED_TM_SLA.limit, unit: "%", status: "AMBER" },
  { label: "EDD Completed on Time", value: ALIGNED_EDD_ON_TIME.value, target: ALIGNED_EDD_ON_TIME.limit, unit: "%", status: "AMBER" },
  { label: "AML Alert Backlog above SLA", value: ALIGNED_AML_ALERT_BACKLOG.value, target: ALIGNED_AML_ALERT_BACKLOG.limit, unit: "%", status: "AMBER" },
  { label: "Sanctions Screening Coverage", value: ALIGNED_SCREENING_COVERAGE.value, target: ALIGNED_SCREENING_COVERAGE.limit, unit: "%", status: "GREEN" },
];

const FC_REMEDIATION: RemediationPlan = {
  title: "KYC Refresh Remediation Programme",
  forecast:
    "Amber → Green by 31 Mar 2027 (revised from 31 Oct 2026; delay accepted by the Board Risk Committee on 12 Oct 2026)",
  completion: 58,
  steps: [
    { title: "Root cause analysis & scope agreed", status: "Complete", desc: "Backlog quantified and validated by 2nd line.", target: "Q1 2026", progress: 100 },
    { title: "Dedicated review team established", status: "Complete", desc: "40 FTE trained, tooling provisioned.", target: "Q1 2026", progress: 100 },
    {
      title: "Clear high-risk customer backlog",
      status: "In Progress",
      desc: "Oldest high-risk cases first. 4,380 cases open at 5 Nov 2026 against a limit of 1,000.",
      target: "31 Mar 2027",
      progress: 62,
    },
    { title: "Remediate medium / low-risk backlog", status: "Delayed", desc: "To commence after high-risk cases complete.", target: "31 Mar 2027", progress: 0 },
    { title: "Embed enhanced controls into BAU & close", status: "Not Started", desc: "Automate triggers and report to Board.", target: "31 Mar 2027" },
  ],
};

const CYBER_REMEDIATION: RemediationPlan = {
  title: "Critical Vulnerability Remediation",
  forecast: "Red → Amber by 30 Nov 2026 · Green by 29 Jan 2027",
  // Mean of step progress (100 + 100 + 100 + 40 + 0) / 5 = 68.
  completion: 68,
  steps: [
    { title: "Vulnerability disclosed & triaged", status: "Complete", desc: "CVE categorised as Critical. Incident response team activated.", target: "10 Aug 2026", progress: 100 },
    { title: "Containment measures deployed", status: "Complete", desc: "WAF rules and network segmentation applied. Attack surface reduced.", target: "14 Aug 2026", progress: 100 },
    { title: "Patch development & testing", status: "Complete", desc: "Vendor patch tested across staging environments.", target: "28 Oct 2026", progress: 100 },
    { title: "Production rollout", status: "In Progress", desc: "Phased deployment across the production estate with rollback plan; back to amber on completion.", target: "30 Nov 2026", progress: 40 },
    { title: "Independent closure scan & post-incident review", status: "Not Started", desc: "Closure verified by independent scan, control gap analysis, Board report.", target: "29 Jan 2027" },
  ],
};

function alignFincrime(domain: RiskDomainV4): RiskDomainV4 {
  return {
    ...domain,
    subCategories: domain.subCategories.map((sub) => {
      switch (sub.name) {
        case "Customer Due Diligence (KYC)":
          return {
            ...sub,
            status: "AMBER",
            desc: "KYC refresh backlog on high-risk relationships: 4,380 cases vs limit 1,000 (tolerance 5,000). Revised target 31 Mar 2027.",
          };
        case "Transaction Monitoring":
          return {
            ...sub,
            status: "AMBER",
            desc: "TM alerts closed within SLA 86% vs limit 95%; AML alert backlog above SLA 6.4% vs limit 5% (tolerance 8%). L1/L2 disposition team under capacity stress.",
          };
        case "Sanctions / PEP Screening":
          return { ...sub, desc: "Screening coverage 99.9%. No sanctions breaches. OFSI reports submitted on time." };
        case "SAR / Regulatory Reporting":
          return { ...sub, status: "GREEN", desc: "SARs filed on time 99.1% (limit 98%). FIU engagement positive." };
        default:
          return sub;
      }
    }),
    kris: FC_KRIS.map((k) => ({ ...k })),
    changes: domain.changes.map((change) =>
      change.text.startsWith("KYC periodic review backlog")
        ? {
            ...change,
            text: "KYC refresh backlog on high-risk relationships rose from 4,210 in June to 4,380 in November. The Board Risk Committee accepted a revised target of 31 Mar 2027 on 12 Oct 2026.",
          }
        : change,
    ),
    remediation: FC_REMEDIATION,
  };
}

function alignLiquidity(domain: RiskDomainV4): RiskDomainV4 {
  return {
    ...domain,
    trend: "up",
    delta: 1,
    summary: "LCR 148%, down from 155% in June; above the 120% limit and the 100% regulatory minimum. Wholesale funding maturity profile well spread.",
    subCategories: domain.subCategories.map((sub) =>
      sub.name === "LCR / NSFR"
        ? { ...sub, desc: "LCR 148% (limit 120%, regulatory minimum 100%), down from 155% in June. NSFR 118% (limit 110%)." }
        : sub,
    ),
    kris: domain.kris.map((k) => {
      if (k.label === "LCR") return { ...k, value: ALIGNED_LCR.value, target: ALIGNED_LCR.limit };
      if (k.label === "NSFR") return { ...k, value: ALIGNED_NSFR.value, target: ALIGNED_NSFR.limit };
      return k;
    }),
    changes: [
      {
        text: "LCR eased from 155% in June to 148% in November; still 28 points above the 120% limit and above the 100% regulatory minimum.",
        confidence: 82,
      },
    ],
  };
}

function alignCyber(domain: RiskDomainV4): RiskDomainV4 {
  return { ...domain, remediation: CYBER_REMEDIATION };
}

/** Bring one shared domain into line with the v8 RAMs. Pure; unknown domains pass through. */
export function alignDomainWithRams(domain: RiskDomainV4): RiskDomainV4 {
  if (domain.id === "fincrime") return alignFincrime(domain);
  if (domain.id === "liquidity") return alignLiquidity(domain);
  if (domain.id === "cyber") return alignCyber(domain);
  return domain;
}
