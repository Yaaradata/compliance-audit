/**
 * v8 horizon items. Regulatory items reuse the existing horizon scan and precedent
 * corpus. Unverified precedents never appear here, and enforcement actions appear
 * only if published in the 18 months to the reporting date. Industry events,
 * competition items and emerging risks below are real and public, each with its
 * source and date, all on or before the 5 Nov 2026 reporting date.
 */
import mockDataV8 from "../../mockDataV8";
import { PRECEDENTS } from "../precedentCorpus";
import type { HorizonItem } from "../types";

type HorizonScanRow = {
  id: string;
  regulatorBody: string;
  citation: string;
  title: string;
  publishedDate: string;
  summary: string;
  impactedCROCategoryIds?: string[];
};

/** Mock graph CRO categories mapped to v8 Level-1 ids. */
const CRO_CATEGORY_TO_LEVEL_1: Record<string, string> = {
  cyber_op_resilience: "opsres",
  fraud_financial_crime: "fincrime",
  conduct: "conduct",
  regulatory: "regulatory",
  financial: "credit",
};

const scanRows = (mockDataV8 as unknown as { horizonScanItems?: HorizonScanRow[] }).horizonScanItems ?? [];

const REGULATORY_CHANGE: HorizonItem[] = scanRows.map((row) => ({
  id: row.id,
  type: "regulatory",
  title: row.title,
  source: `${row.regulatorBody} ${row.citation}`,
  sourceUrl: "",
  date: row.publishedDate,
  summary: row.summary,
  relevance: "not_assessed",
  categoryId: CRO_CATEGORY_TO_LEVEL_1[row.impactedCROCategoryIds?.[0] ?? ""] ?? "regulatory",
}));

/** Enforcement actions count if published in the 18 months to 5 Nov 2026. */
export const ENFORCEMENT_WINDOW_START = "2025-05-05";

const PRECEDENT_SIGNALS: HorizonItem[] = PRECEDENTS.filter(
  (p) => p.jurisdiction === "UK" && p.confidence !== "unverified" && p.noticeDate >= ENFORCEMENT_WINDOW_START,
).map((p) => ({
  id: `HZ-${p.id}`,
  type: "regulatory",
  title: `${p.regulator} enforcement: ${p.respondent}`,
  source: p.regulator,
  sourceUrl: p.sourceUrl,
  date: p.noticeDate,
  summary: p.hook,
  relevance: "not_assessed",
  categoryId: p.domainScope[0] ?? "regulatory",
}));

const INDUSTRY_EVENTS: HorizonItem[] = [
  {
    id: "HZ-IND-001",
    type: "industry",
    title: "Google Cloud London region outage disrupts banks",
    source: "Reuters, 21 Oct 2026",
    sourceUrl: "https://finance.yahoo.com/technology/articles/europes-financial-regulators-query-google-154104572.html",
    date: "2026-10-20",
    summary:
      "A power event at a third-party facility took europe-west2 down for several hours; Revolut, Lloyds and HSBC were reported affected, and the EBA and FCA engaged Google.",
    relevance: "not_assessed",
    categoryId: "opsres",
  },
  {
    id: "HZ-IND-002",
    type: "industry",
    title: "Lloyds Banking Group app defect exposes transaction data",
    source: "The Register, 27 Mar 2026",
    sourceUrl: "https://www.theregister.com/2026/03/27/lloyds_app_glitch_turned_transactions/",
    date: "2026-03-12",
    summary:
      "An overnight IT change let up to 447,936 Lloyds, Halifax and Bank of Scotland customers see other customers' transaction lists; the Treasury Committee sought answers.",
    relevance: "not_assessed",
    categoryId: "cyber",
  },
];

const EMERGING_RISKS: HorizonItem[] = [
  {
    id: "HZ-EMG-001",
    type: "emerging",
    title: "Post-quantum cryptography migration",
    source: "NCSC, Mar 2025",
    sourceUrl: "https://www.ncsc.gov.uk/guidance/pqc-migration-timelines",
    date: "2025-03-20",
    summary: "NCSC milestones: discovery and a migration plan by 2028, priority migration by 2031, full migration by 2035.",
    relevance: "not_assessed",
    categoryId: "cyber",
    owner: "Head of Information Security",
  },
  {
    id: "HZ-EMG-002",
    type: "emerging",
    title: "AI deepfake impersonation in investment scams",
    source: "Cyber Daily, 10 Jun 2026",
    sourceUrl: "https://www.cyberdaily.au/digital-transformation/13727-bank-of-england-warns-of-ai-deepfake-scams-featuring-nigel-farage-and-its-governor",
    date: "2026-06-10",
    summary: "The Bank of England warned that fake adverts impersonating central banks are on the rise, including AI deepfakes of its Governor.",
    relevance: "not_assessed",
    categoryId: "fincrime",
    owner: "Head of Financial Crime Operations",
  },
];

/** Competition: market moves a mid-sized UK lender has to answer. Each checked at source. */
const COMPETITION: HorizonItem[] = [
  {
    id: "HZ-CMP-001",
    type: "competition",
    title: "Fixed mortgage rates repriced upwards across the market",
    source: "The Intermediary (Moneyfacts data), 16 Oct 2026",
    sourceUrl: "https://theintermediary.co.uk/2026/10/average-mortgage-rate-holds-at-5-88-moneyfacts/",
    date: "2026-10-16",
    summary: "Average two-year fix rose to 5.96% from 5.73% a month earlier; five-year to 5.99% from 5.78%. Affects affordability, retention and new lending pricing.",
    relevance: "not_assessed",
    categoryId: "credit",
    owner: "Head of Lending",
  },
  {
    id: "HZ-CMP-002",
    type: "competition",
    title: "Savings market at a record 2,617 products from 159 providers",
    source: "Money Age (Moneyfacts data), 12 Aug 2026",
    sourceUrl: "https://moneyage.co.uk/Fixed-ISAs-move-ahead-as-savings-products-hit-record-high.php",
    date: "2026-08-12",
    summary: "Average one-year fixed bond 4.23%, the highest since November 2024. More choice and higher fixed rates raise retail funding costs and maturity outflow risk.",
    relevance: "not_assessed",
    categoryId: "liquidity",
    owner: "Group Treasurer",
  },
  {
    id: "HZ-CMP-003",
    type: "competition",
    title: "Savers moved £5.0bn into ISAs in September",
    source: "Bank of England, Money and Credit, 29 Oct 2026",
    sourceUrl: "https://www.bankofengland.co.uk/statistics/money-and-credit/2026/september-2026",
    date: "2026-10-29",
    summary: "£2.9bn left non-interest-bearing accounts and remortgage approvals rose to 42,600 from 34,000. Pressure on deposit mix and mortgage retention.",
    relevance: "not_assessed",
    categoryId: "liquidity",
    owner: "Group Treasurer",
  },
  {
    id: "HZ-CMP-004",
    type: "competition",
    title: "Firm-level cap on high loan-to-income lending removed",
    source: "PRA PS19/26 and FCA PS26/20, 14 Oct 2026",
    sourceUrl: "https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement",
    date: "2026-10-14",
    summary: "From 28 Oct 2026 each firm's own 15% cap goes; the market-wide 15% limit stays. Larger lenders can compete harder for high loan-to-income borrowers.",
    relevance: "not_assessed",
    categoryId: "credit",
    owner: "Head of Lending",
  },
];

/**
 * Items must be assessed within 14 days of publication. Anything older has been
 * assessed, so RAM-RG-04 (regulatory change assessments overdue) is 0; newer items
 * are still inside the assessment window.
 */
export const ASSESSMENT_WINDOW_DAYS = 14;
export const ASSESSMENT_WINDOW_START = "2026-10-22";

/** Assessed as not relevant: the bank offers no cryptoasset services. */
const NOT_RELEVANT = new Set(["HSC-FCA-AML-CONSULT-2026"]);

export const HORIZON_ITEMS: HorizonItem[] = [
  ...REGULATORY_CHANGE,
  ...PRECEDENT_SIGNALS,
  ...INDUSTRY_EVENTS,
  ...COMPETITION,
  ...EMERGING_RISKS,
].map((item) => ({
  ...item,
  relevance: item.date >= ASSESSMENT_WINDOW_START ? "not_assessed" : NOT_RELEVANT.has(item.id) ? "no" : "yes",
}));
