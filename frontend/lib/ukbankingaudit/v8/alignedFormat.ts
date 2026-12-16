/**
 * Display formatting for v8 screens: one date style on screen ("11 Dec 2025").
 * ISO strings stay in ids and data; only display text goes through here.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

/**
 * "2025-12-11" or "2025-12-11T18:00:00Z" → "11 Dec 2025" ("month" mode → "Dec 2025").
 * Anything that is not an ISO date (e.g. "—", "Q1 2026") is returned unchanged.
 */
export function displayDate(value: string | null | undefined, mode: "day" | "month" = "day"): string {
  if (value == null || value === "") return "—";
  const m = ISO_DATE.exec(value);
  if (!m) return value;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12) return value;
  return mode === "month" ? `${MONTHS[month - 1]} ${year}` : `${day} ${MONTHS[month - 1]} ${year}`;
}

/** "2026-08-24T09:00:00Z" → "24 Aug 2026, 09:00 UTC". Non-ISO input is returned unchanged. */
export function displayDateTime(value: string | null | undefined): string {
  if (value == null || value === "") return "—";
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return displayDate(value);
  return `${displayDate(m[1])}, ${m[2]}:${m[3]} UTC`;
}

/**
 * Plain-English legends for the three scores shown on v8 screens. They describe
 * what the code actually does with each score (checked against the source):
 *  - RSS: held on the SMF record (smfHolders[].rss.score). Shown with three
 *    components (oversight cadence; issue awareness; MRM & SoR completeness,
 *    the mean of MRM and SoR alignment). Capturing a decision re-scores it as
 *    the rounded mean of those three (computeRssScore). Bands: 80+ green,
 *    60–79 amber, below 60 red.
 *  - OCS: held on each obligation (obligations[].ocs.score) together with its
 *    inputs: mapped controls, their mean CES, evidence freshness and evidence
 *    completeness. Not recalculated on screen.
 *  - CES: held on each control (controls[].ces.current) with a 13-week trend.
 *    Bands: 80+ green (effective), 60–79 amber (needs improvement), below 60 red.
 */
export const SCORE_LEGENDS = {
  RSS:
    "RSS = Reasonable Steps Score (0–100) for this SMF, held on the SMF record and shown with its three SM&CR components: oversight cadence, issue awareness, MRM & SoR completeness. Capturing a decision re-scores it as the mean of the three. 80+ green, 60–79 amber, below 60 red.",
  OCS:
    "OCS = Obligation Coverage Score (0–100), held on the obligation record with its inputs: number of mapped controls, their mean CES, evidence freshness (days) and evidence completeness (%).",
  CES:
    "CES = Control Effectiveness Score (0–100), held on the control record with a 13-week trend. 80+ green (effective), 60–79 amber (needs improvement), below 60 red.",
} as const;
