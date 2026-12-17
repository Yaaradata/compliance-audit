"use client";

import { useSyncExternalStore } from "react";
import { severityLabel } from "@/lib/ukbankingaudit/v8/config";
import { getInitialRiskState, getRiskState, subscribeRisk, type RiskState } from "@/lib/ukbankingaudit/v8/riskStore";

/** Session risk state. Every v8 screen reads this, so a save updates them all at once. */
export function useRiskState(): RiskState {
  return useSyncExternalStore(subscribeRisk, getRiskState, getInitialRiskState);
}

/** The firm's configured incident severity names: [most serious, serious, minor]. */
export function useSeverityNames(): [string, string, string] {
  const { data } = useRiskState();
  return [severityLabel(1, data.config), severityLabel(2, data.config), severityLabel(3, data.config)];
}
