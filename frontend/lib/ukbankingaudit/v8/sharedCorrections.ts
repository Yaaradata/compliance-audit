/**
 * v8-only corrections to the shared mock graph (mockDataV2 is shared by v2–v7 and is
 * not edited). Applied in mockDataV8 after the date refresh, so every v8 screen reads
 * the corrected text.
 */

/** Placeholder names replaced with full fictional names. */
const NAME_FIXES: [string, string][] = [
  ["Mark X.", "Mark Harrow"],
  ["James Y.", "James Yates"],
  ["Raj S.", "Raj Sharma"],
  ["Leona O.", "Leona Owens"],
  ["Daniel O.", "Daniel Okoro"],
  ["Yusuf K.", "Yusuf Khan"],
  ["Marcus L.", "Marcus Lane"],
  ["Imogen R.", "Imogen Reid"],
  ["Tariq H.", "Tariq Hassan"],
];

/** Wording that contradicted the v8 risk appetite and firm rating. */
const TEXT_FIXES: [string, string][] = [
  // RAM-FC-03 (AML alerts above SLA) is AMBER: above the 5% limit, within the 8% tolerance.
  ["AML alert backlog exceeds appetite — RED breach", "AML alerts above SLA exceed the appetite limit (AMBER)"],
  // The firm was RED on the reporting date, driven by Cyber & Information Security.
  [
    "BRC attestation: Risk profile within RAS",
    "BRC attestation: risk profile outside appetite in Cyber & Information Security; path to green tabled",
  ],
  [
    "confirmed risk profile within RAS",
    "risk profile outside appetite in Cyber & Information Security; path to green tabled,",
  ],
  // SS2/21 was updated by PRA PS7/26 (18 Mar 2026, effective 18 Mar 2027).
  [
    "PRA SS2/21 amendment (published 22-Apr-2026)",
    "PRA SS2/21 update (published 18 Mar 2026 in PS7/26, effective 18 Mar 2027)",
  ],
  ["PRA SS2/21 Amendment", "PRA SS2/21 update (PS7/26)"],
  ["PRA SS2/21 amendment", "PRA SS2/21 update (PS7/26)"],
];

const ALL_FIXES = [...NAME_FIXES, ...TEXT_FIXES];

export function correctText(text: string): string {
  return ALL_FIXES.reduce((out, [from, to]) => out.split(from).join(to), text);
}

/** Real regulatory publications, replacing two horizon items that cited them wrongly. */
const HORIZON_FIXES: Record<string, Record<string, unknown>> = {
  "HSC-PRA-SS2-21-AMENDMENT": {
    regulatorBody: "PRA",
    citation: "PS7/26 · SS2/21 update",
    title: "PRA PS7/26: updated SS2/21 on outsourcing and third-party risk management",
    publishedDate: "2026-03-18",
    applicabilityStatus: "in_progress",
    targetCompletionDate: "2026-12-18",
    summary:
      "Published 18 Mar 2026, effective 18 Mar 2027. Widens SS2/21 from material outsourcing to all material third-party arrangements, adds notification of new or materially changed arrangements, and replaces the outsourcing register with a more detailed material third-party register.",
  },
  "HSC-FCA-AML-CONSULT-2026": {
    regulatorBody: "FCA",
    citation: "CP26/4",
    title: "FCA CP26/4: applying the FCA Handbook to regulated cryptoasset activities (part 2)",
    publishedDate: "2026-01-23",
    applicabilityStatus: "completed",
    targetCompletionDate: "2026-03-12",
    summary:
      "Consultation opened 23 Jan 2026 and closed 12 Mar 2026. Proposes applying the Consumer Duty and the client money rules (CASS 7) to cryptoasset firms, with new CASS 17 rules on protecting clients' cryptoassets. Relevant only if the bank offers cryptoasset services.",
    impactedRiskAreaIds: [],
    impactedCROCategoryIds: ["conduct"],
    impactedRiskIds: [],
    impactedObligationIds: [],
    impactedControlIds: [],
    impactedProcessIds: [],
    impactedVendorIds: [],
    impactedCustomerCohorts: [],
  },
};

function deepCorrect(value: unknown): unknown {
  if (typeof value === "string") return correctText(value);
  if (Array.isArray(value)) return value.map(deepCorrect);
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepCorrect(v)]));
  }
  return value;
}

export function correctSharedGraph<T>(input: T): T {
  const data = deepCorrect(input) as Record<string, unknown>;
  const scan = (data.horizonScanItems as { id: string }[] | undefined) ?? [];
  return {
    ...data,
    horizonScanItems: scan.map((row) => (HORIZON_FIXES[row.id] ? { ...row, ...HORIZON_FIXES[row.id] } : row)),
  } as T;
}
