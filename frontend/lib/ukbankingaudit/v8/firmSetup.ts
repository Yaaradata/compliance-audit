/**
 * Per-firm setup that the screens read: the Level 1 → 2 → 3 risk chain, which
 * Level-2 risk each metric and control sits under, inherent risk before controls,
 * and the people behind each owner role. A bank changes these, not the screens.
 */
import type { V8Config } from "./config";
import type { RAM, RatedControl } from "./types";

export type InherentRating = "High" | "Medium" | "Low";

/** Inherent risk, before controls, from the last RCSA. Residual risk is the engine rating. */
export const INHERENT_RATINGS: Record<string, InherentRating> = {
  credit: "High",
  market: "Medium",
  liquidity: "High",
  conduct: "Medium",
  climate: "Medium",
  fincrime: "High",
  opsres: "High",
  cyber: "High",
  regulatory: "Medium",
};

/** Level-3 risks under each Level-2 risk, keyed by the Level-2 label. */
export const LEVEL_3: Record<string, string[]> = {
  "Portfolio Quality": ["Mortgage arrears", "Unsecured arrears"],
  "Counterparty Exposure": ["Single-name concentration", "Approval authority breaches"],
  "Credit Risk Models": ["IFRS 9 staging", "Model validation"],
  "Interest Rate Risk": ["IRRBB (EVE)", "Hedge effectiveness"],
  "FX Risk": ["Open FX position"],
  "Equity / Valuation": ["VaR limits", "Price verification"],
  "LCR / NSFR": ["Liquidity coverage", "Stable funding"],
  "Funding Concentration": ["Depositor concentration", "Asset encumbrance"],
  "Intraday Liquidity": ["Payment system liquidity"],
  "Consumer Duty": ["Fair value", "Vulnerable customers", "Financial promotions"],
  "SMCR Compliance": ["Certification", "Attestations"],
  "Complaints & Redress": ["Complaint handling", "FOS outcomes"],
  "Transition Risk": ["High-transition sectors", "Climate disclosure"],
  "Physical Risk": ["Flood-risk collateral"],
  "CBES / Stress Testing": ["Scenario pathways"],
  "Customer Due Diligence (KYC)": ["Onboarding checks", "Periodic refresh", "Enhanced due diligence"],
  "Transaction Monitoring": ["Alert disposition", "Scenario tuning"],
  "Sanctions / PEP Screening": ["Sanctions screening", "PEP screening"],
  "SAR / Regulatory Reporting": ["SAR filing", "DAML decisions"],
  "Customer Risk Rating": ["High-risk customer reviews"],
  "Fraud & Scams": ["Authorised push payment fraud", "Mule accounts", "Payment controls"],
  "IBS Mapping": ["Important business service maps"],
  "Impact Tolerance Testing": ["Severe scenario tests", "Change and availability"],
  "Third-Party Resilience": ["Material outsourcing"],
  "Vulnerability Management": ["Patching", "Perimeter controls"],
  "Cyber Threat Intelligence": ["Phishing", "Threat detection"],
  "Identity & Access Mgmt": ["Privileged access", "Authentication"],
  "Business Continuity": ["Backup and restore"],
  "Regulatory Findings": ["Open findings", "Overdue actions"],
  "Regulatory Change": ["Change assessments"],
  "Licence & Permissions": ["Regulatory returns", "Policy attestations"],
};

/** Keyword rules placing a metric or control under its Level-2 risk. First match wins. */
const LEVEL_2_RULES: Record<string, [string, RegExp][]> = {
  credit: [
    ["Credit Risk Models", /model|validation|ifrs|staging/i],
    ["Counterparty Exposure", /counterparty|approval authority|concentration|limit/i],
    ["Portfolio Quality", /./],
  ],
  market: [
    ["Interest Rate Risk", /irrbb|interest|eve|hedge/i],
    ["FX Risk", /\bfx\b/i],
    ["Equity / Valuation", /./],
  ],
  liquidity: [
    ["Funding Concentration", /concentration|depositor|encumbrance/i],
    ["Intraday Liquidity", /intraday|payment/i],
    ["LCR / NSFR", /./],
  ],
  conduct: [
    ["Complaints & Redress", /complaint|fos|redress|root cause|call quality/i],
    ["SMCR Compliance", /sm&cr|smcr|certification/i],
    ["Consumer Duty", /./],
  ],
  climate: [
    ["Physical Risk", /flood|physical/i],
    ["CBES / Stress Testing", /scenario|pathway|stress/i],
    ["Transition Risk", /./],
  ],
  fincrime: [
    ["Sanctions / PEP Screening", /sanction|pep/i],
    ["SAR / Regulatory Reporting", /\bsar|daml|escalation/i],
    ["Fraud & Scams", /fraud|mule|wire|callback|push payment/i],
    ["Customer Risk Rating", /high-risk (customer|reviews)|risk rating/i],
    ["Transaction Monitoring", /alert|monitoring|\btm\b|disposition|investigation|scenario|threshold|qa sample|tuning/i],
    ["Customer Due Diligence (KYC)", /./],
  ],
  opsres: [
    ["Third-Party Resilience", /outsourc|third|vendor|supplier/i],
    ["IBS Mapping", /important business|\bibs\b|mapping/i],
    ["Impact Tolerance Testing", /./],
  ],
  cyber: [
    ["Identity & Access Mgmt", /mfa|privileged|access|authentication|identity/i],
    ["Cyber Threat Intelligence", /phishing|threat|detection/i],
    ["Business Continuity", /backup|restore|continuity|recovery/i],
    ["Vulnerability Management", /./],
  ],
  regulatory: [
    ["Regulatory Change", /change/i],
    ["Licence & Permissions", /return|attestation|permission|licence|policy/i],
    ["Regulatory Findings", /./],
  ],
};

/** The Level-2 risk a metric or control sits under, by its name. */
export function level2Of(item: Pick<RAM | RatedControl, "categoryId" | "name">, config: V8Config): string | null {
  const rules = LEVEL_2_RULES[item.categoryId];
  const node = config.riskTaxonomy.find((n) => n.id === item.categoryId);
  if (!rules || !node) return null;
  const label = rules.find(([, pattern]) => pattern.test(item.name))?.[0] ?? null;
  return node.children?.some((child) => child.label === label) ? label : (node.children?.[0]?.label ?? null);
}

export type OwnerLine = "1st line" | "2nd line";
export type Person = { name: string; role: string; line: OwnerLine };

/** People behind each owner role. Roles stay in the records; names change with the firm. */
const PEOPLE: Record<string, { name: string; line: OwnerLine }> = {
  "Head of Information Security": { name: "Tom Hale", line: "1st line" },
  "Head of Financial Crime Operations": { name: "Grace Okafor", line: "1st line" },
  "Head of Lending": { name: "Anil Mehta", line: "1st line" },
  "Head of Treasury Markets": { name: "Helen Ward", line: "1st line" },
  "Group Treasurer": { name: "Paul Brennan", line: "1st line" },
  "Head of Retail Products": { name: "Laura Finch", line: "1st line" },
  "Head of Sustainable Finance": { name: "Owen Price", line: "1st line" },
  "Head of Operational Resilience": { name: "Ruth Adams", line: "1st line" },
  "Head of Regulatory Change Delivery": { name: "Imran Qureshi", line: "1st line" },
  "Head of Operational Risk": { name: "Sarah Lin", line: "2nd line" },
  "Head of Financial Crime Oversight": { name: "Daniel Reeve", line: "2nd line" },
};

/** "Head of Operational Risk (2nd line)" and "Head of Operational Risk" are the same role. */
function bareRole(role: string): string {
  return role.replace(/\s*\((1st|2nd) line\)\s*$/, "");
}

export function personFor(role: string): Person {
  const roleName = bareRole(role);
  const known = PEOPLE[roleName];
  return known
    ? { name: known.name, role: roleName, line: known.line }
    : { name: "", role: roleName, line: /2nd line/.test(role) ? "2nd line" : "1st line" };
}

/** "Tom Hale · Head of Information Security · 1st line". */
export function ownerLabel(role: string | null | undefined): string {
  if (!role) return "Not allocated";
  const person = personFor(role);
  return [person.name, person.role, person.line].filter(Boolean).join(" · ");
}
