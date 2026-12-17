/**
 * v8 per-client configuration. Every rule the rating engine applies is set here,
 * so a bank can change its taxonomy, firm rule, thresholds and labels in one place.
 */
import { LEVEL_3 } from "./firmSetup";
import { RISK_DOMAINS_V4 } from "./riskDomainsV8";
import type { CommitteeName, Period } from "./types";

export type RiskTaxonomyNode = {
  id: string;
  label: string;
  children?: RiskTaxonomyNode[];
};

export type FirmAggregationRule = "anyRed" | "twoReds" | "threeAmbersOrOneRed";
export type ReportingCadence = "monthly" | "quarterly";

export type V8Config = {
  riskTaxonomy: RiskTaxonomyNode[];
  firmAggregationRule: FirmAggregationRule;
  firmAggregationDescriptions: Record<FirmAggregationRule, string>;
  categoryRatingRule: { amberThreshold: number; redThreshold: number; description: string };
  severityLabels: Record<string, 1 | 2 | 3>;
  reportingCadence: ReportingCadence;
  committees: CommitteeName[];
  periods: Period[];
  currentPeriod: Period;
  asOf: string;
  rcsaCycle: { lastRefresh: string; nextRefresh: string };
};

/** Display labels that differ from the source domain names. */
const LEVEL_1_LABELS: Record<string, string> = {
  cyber: "Cyber & Information Security",
};

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Approved incident severity names. Firm configuration can rename them for the session. */
export const DEFAULT_SEVERITY_LABELS: Record<string, 1 | 2 | 3> = { "Sev-1": 1, "Sev-2": 2, "Sev-3": 3 };

export const V8_CONFIG: V8Config = {
  riskTaxonomy: RISK_DOMAINS_V4.map((domain) => ({
    id: domain.id,
    label: LEVEL_1_LABELS[domain.id] ?? domain.name,
    children: domain.subCategories.map((sub) => ({
      id: `${domain.id}.${slug(sub.name)}`,
      label: sub.name,
      children: (LEVEL_3[sub.name] ?? []).map((name) => ({
        id: `${domain.id}.${slug(sub.name)}.${slug(name)}`,
        label: name,
      })),
    })),
  })),
  firmAggregationRule: "anyRed",
  firmAggregationDescriptions: {
    anyRed: "Any Level-1 risk red makes the firm red",
    twoReds: "Two or more Level-1 risks red make the firm red",
    threeAmbersOrOneRed: "One Level-1 risk red or three amber make the firm red",
  },
  categoryRatingRule: {
    amberThreshold: 95,
    redThreshold: 85,
    description:
      "Red if any metric is red, critical-control effectiveness is below 85% or a level-1 incident is open. " +
      "Amber if any metric is amber, effectiveness is below 95% or a level-2 incident is open. Otherwise green.",
  },
  severityLabels: DEFAULT_SEVERITY_LABELS,
  reportingCadence: "monthly",
  committees: ["Board Risk Committee", "Executive Risk Committee"],
  periods: ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"],
  currentPeriod: "2026-11",
  asOf: "2026-11-05",
  rcsaCycle: { lastRefresh: "2026-06-30", nextRefresh: "2026-12-31" },
};

/** The firm's own name for an incident severity level (e.g. "Sev-1", "P1"). */
export function severityLabel(level: 1 | 2 | 3, config: Pick<V8Config, "severityLabels"> = V8_CONFIG): string {
  const hit = Object.entries(config.severityLabels).find(([, l]) => l === level);
  return hit ? hit[0] : `Sev-${level}`;
}

/** The category rule in words, from the thresholds in force, so it follows any change. */
export function categoryRuleText(config: V8Config = V8_CONFIG): string {
  const { amberThreshold, redThreshold } = config.categoryRatingRule;
  return (
    `Red if any metric is beyond tolerance, critical controls are below ${redThreshold}% effective or a ${severityLabel(1, config)} incident is open. ` +
    `Amber if any metric is above limit, critical controls are below ${amberThreshold}% effective or a ${severityLabel(2, config)} incident is open. Otherwise green.`
  );
}

/** "Sev1 → 1 · Sev2 → 2 · Sev3 → 3": the firm's own incident labels. */
export function severityScaleText(config: V8Config = V8_CONFIG): string {
  return Object.entries(config.severityLabels)
    .sort((a, b) => a[1] - b[1])
    .map(([label, level]) => `${label} = level ${level}`)
    .join(" · ");
}

export function taxonomyCounts(config: V8Config = V8_CONFIG): { level1: number; level2: number; level3: number } {
  const level2 = config.riskTaxonomy.flatMap((node) => node.children ?? []);
  return {
    level1: config.riskTaxonomy.length,
    level2: level2.length,
    level3: level2.flatMap((node) => node.children ?? []).length,
  };
}

/** Level-1 label for a category id. Falls back to the id if it is not in the taxonomy. */
export function categoryLabel(categoryId: string, config: V8Config = V8_CONFIG): string {
  return config.riskTaxonomy.find((node) => node.id === categoryId)?.label ?? categoryId;
}
