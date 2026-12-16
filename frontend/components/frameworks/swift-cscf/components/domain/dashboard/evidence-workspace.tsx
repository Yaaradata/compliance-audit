"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AiEvaluationResult } from "@/components/domain/ai-evaluation-result";
import { EvidenceQuestionsForm } from "@/components/domain/evidence-questions-form";
import { ArtifactReusePanel } from "@/components/domain/artifact-reuse-panel";
import { api, demoAutofill } from "@/lib/api";
import { getAwsCredentialsForCycle } from "@/lib/aws-api";
import { getAzureConfig } from "@/lib/azure-api";
import type { EvidenceItem, DomainConfig } from "@/lib/types";
import type { AiEvaluationResult as AiEvalResultType } from "@/lib/types";
import type { EvaluationEditsMap } from "../../../../../domain/ai-evaluation-result";
import { evaluationRequiredFieldsHintClassName } from "@/lib/evidence-evaluation-validation";

/** When true, Azure evidence is not offered in UI (sidebar + connect flows show "coming soon"). */
const AZURE_EVIDENCE_COMING_SOON = false;

type CloudProvider = "aws" | "gcp" | "azure";

function providerDisplayName(p: CloudProvider): string {
  if (p === "gcp") return "GCP";
  if (p === "azure") return "Azure";
  return "AWS";
}

function suggestFromCloudPath(provider: CloudProvider): string {
  if (provider === "gcp") return "suggest-from-gcp";
  if (provider === "azure") return "suggest-from-azure";
  return "suggest-from-aws";
}

/** Browser fetch abort (Vertex + large evidence JSON can exceed shorter limits). */
const CLOUD_SUGGEST_FETCH_TIMEOUT_MS = 600_000;

function formatCloudSuggestFetchError(e: unknown): string {
  if (e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError")) {
    return (
      "Request timed out while waiting for the cloud autofill response. " +
      "Large evidence bundles or Vertex latency can exceed a few minutes — try again, or narrow scope and retry."
    );
  }
  const msg = e instanceof Error ? e.message : String(e);
  if (/signal timed out|The operation was aborted|aborted|timeout/i.test(msg)) {
    return (
      "Request timed out while waiting for the cloud autofill response. " +
      "Large evidence bundles or Vertex latency can exceed a few minutes — try again, or narrow scope and retry."
    );
  }
  return msg;
}

/** Submission is locked for Evidence Collection editing after submit/approve. */
function isSubmissionAwsLocked(status: string | undefined): boolean {
  const s = (status ?? "").toLowerCase();
  return s === "submitted" || s === "approved" || s === "in_review";
}

/** Aligns with backend `_aws_suggestion_value_is_usable`: `[]` spreadsheet is not a real fill (gaps explain why). */
function awsSuggestionCountsAsFilled(raw: string | undefined): boolean {
  const v = (raw ?? "").trim();
  if (!v) return false;
  if (v === "[]" || v === "{}") return false;
  try {
    const rows = JSON.parse(v) as unknown;
    if (!Array.isArray(rows)) return true;
    if (rows.length === 0) return false;
    return rows.some(
      (row) =>
        row &&
        typeof row === "object" &&
        Object.values(row as Record<string, unknown>).some((c) => String(c ?? "").trim() !== ""),
    );
  } catch {
    return true;
  }
}

export function EvidenceWorkspace({
  cycleId,
  domainId,
  config,
  currentItem,
  currentSubmissionId,
  evaluated,
  aiEvaluationLoading,
  aiEvaluationResult,
  completionPctByItem,
  getItemCompletion,
  onEnsureSubmission,
  onUploadComplete,
  onEvaluateEvidence,
  onSubmitForReview,
  submitForReviewLoading,
  submissionStatus,
  submittedAt,
  submittedByName,
  aiEvaluationError,
  evaluationState,
  itemFormData,
  onItemFormChange,
  onItemFormBlur,
  onEvaluationEdit,
  evaluationEdits,
  notesRefreshTrigger = 0,
  onNoteAdded,
  cscfVersion,
}: {
  cycleId: string | null;
  domainId: string;
  config: DomainConfig;
  currentItem: EvidenceItem | null;
  currentSubmissionId: string | null;
  evaluated: boolean;
  aiEvaluationLoading: boolean;
  aiEvaluationResult: AiEvalResultType | null;
  completionPctByItem: Record<string, number>;
  getItemCompletion: (itemId: string) => number;
  onEnsureSubmission: (itemId: string) => Promise<string | null>;
  onUploadComplete: () => void;
  onEvaluateEvidence: () => void;
  onSubmitForReview?: () => void;
  submitForReviewLoading?: boolean;
  submissionStatus?: string;
  submittedAt?: string | null;
  submittedByName?: string | null;
  aiEvaluationError?: string | null;
  evaluationState: "idle" | "loading" | "done";
  itemFormData: Record<string, string>;
  onItemFormChange: (key: string, value: string) => void;
  onItemFormBlur: () => void;
  onEvaluationEdit?: (updated: AiEvalResultType, edits: EvaluationEditsMap) => void;
  evaluationEdits?: EvaluationEditsMap;
  notesRefreshTrigger?: number;
  onNoteAdded?: () => void;
  cscfVersion?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const routeProvider: CloudProvider = pathname?.includes("/gcp")
    ? "gcp"
    : pathname?.includes("/azure")
      ? "azure"
      : "aws";
  const [notesRefresh, setNotesRefresh] = useState(0);
  const [reuseApplied, setReuseApplied] = useState(false);
  const effectiveNotesRefresh = (notesRefreshTrigger ?? 0) + notesRefresh;

  const [focusedQuestionGuide, setFocusedQuestionGuide] = useState<string | null>(null);
  const [focusedQuestionLabel, setFocusedQuestionLabel] = useState<string | null>(null);
  const [guideAtBottom, setGuideAtBottom] = useState(false);
  const [guideSpacerHeight, setGuideSpacerHeight] = useState(0);
  const [awsSuggestLoading, setAwsSuggestLoading] = useState(false);
  const [awsSuggestMessage, setAwsSuggestMessage] = useState<string | null>(null);
  const [awsSuggestError, setAwsSuggestError] = useState<string | null>(null);
  /** True until user runs a suggest (then false while loading, true in finally). No auto-suggest on load. */
  const [awsSuggestRoundDone, setAwsSuggestRoundDone] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, string>>({});
  const [awsSuggestionGaps, setAwsSuggestionGaps] = useState<Record<string, string>>({});
  const [questionSources, setQuestionSources] = useState<Record<string, string>>({});
  const [awsConnectionChecked, setAwsConnectionChecked] = useState(false);
  const [awsConnected, setAwsConnected] = useState(false);
  const [azureConnectionChecked, setAzureConnectionChecked] = useState(false);
  const [azureConnected, setAzureConnected] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<CloudProvider>(routeProvider);
  const autoFilledItemsRef = useRef<Set<string>>(new Set());
  /** Bumps when starting a new cloud-suggest or switching items — only that generation may clear `awsSuggestLoading` in `finally`. */
  const cloudSuggestGenerationRef = useRef(0);
  /** Follow the route's provider when it changes (adjusted during render, not in an effect). */
  const [prevRouteProvider, setPrevRouteProvider] = useState(routeProvider);
  if (prevRouteProvider !== routeProvider) {
    setPrevRouteProvider(routeProvider);
    setSelectedProvider(routeProvider);
  }

  const providerLabel = providerDisplayName(selectedProvider);
  const connectionsReady = awsConnectionChecked && azureConnectionChecked;
  const canUseSelectedProvider =
    selectedProvider === "gcp"
      ? true
      : selectedProvider === "azure"
        ? !AZURE_EVIDENCE_COMING_SOON && azureConnected
        : awsConnected;

  const diagramCompareInventoryByProvider = useMemo(
    () => ({
      aws: awsConnectionChecked && awsConnected,
      gcp: true,
      azure: !AZURE_EVIDENCE_COMING_SOON && azureConnectionChecked && azureConnected,
    }),
    [awsConnectionChecked, awsConnected, azureConnectionChecked, azureConnected],
  );

  const sourceMatchesProvider = useCallback((srcRaw: string, provider: CloudProvider): boolean => {
    const tokens = srcRaw
      .trim()
      .toLowerCase()
      .replace(" and ", ",")
      .replaceAll("/", ",")
      .replaceAll("|", ",")
      .replaceAll(";", ",")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const aliases =
      provider === "aws"
        ? ["aws"]
        : provider === "gcp"
          ? ["gcp", "gcs"]
          : ["azure", "gcp", "gcs"];
    return tokens.some((t) => aliases.some((a) => t.startsWith(a)) && t.includes("human"));
  }, []);

  const evidenceScrollRef = useRef<HTMLDivElement>(null);
  const guidanceContentRef = useRef<HTMLDivElement>(null);
  const focusedQuestionElementRef = useRef<HTMLElement | null>(null);

  const getAlignmentElement = useCallback((el: HTMLElement): HTMLElement => {
    const label = el.querySelector("label");
    return (label as HTMLElement) ?? el;
  }, []);

  const updateGuideAlignment = useCallback(() => {
    const el = focusedQuestionElementRef.current;
    const evidenceEl = evidenceScrollRef.current;
    const guidanceEl = guidanceContentRef.current;
    if (!el || !evidenceEl || !guidanceEl || guideAtBottom) return;
    const alignEl = getAlignmentElement(el);
    const questionRect = alignEl.getBoundingClientRect();
    const evidenceRect = evidenceEl.getBoundingClientRect();
    const rawOffset = questionRect.top - evidenceRect.top;
    const guidanceHeight = guidanceEl.clientHeight;
    const guideHeightEstimate = 140;
    const maxSpacer = Math.max(0, guidanceHeight - guideHeightEstimate);
    const capped = Math.max(0, Math.min(Math.round(rawOffset), maxSpacer));
    setGuideSpacerHeight((prev) => (prev !== capped ? capped : prev));
  }, [getAlignmentElement, guideAtBottom]);

  const handleQuestionFocus = useCallback(
    (_key: string, guide: string | null, label: string, element?: HTMLElement, isLastQuestion?: boolean) => {
      setFocusedQuestionGuide(guide);
      setFocusedQuestionLabel(label);
      setGuideAtBottom(isLastQuestion ?? false);
      focusedQuestionElementRef.current = element ?? null;
      if (isLastQuestion) {
        setGuideSpacerHeight(0);
      } else if (element && evidenceScrollRef.current && guidanceContentRef.current) {
        const alignEl = getAlignmentElement(element);
        const questionRect = alignEl.getBoundingClientRect();
        const evidenceRect = evidenceScrollRef.current.getBoundingClientRect();
        const rawOffset = questionRect.top - evidenceRect.top;
        const guidanceHeight = guidanceContentRef.current.clientHeight;
        const guideHeightEstimate = 140;
        const maxSpacer = Math.max(0, guidanceHeight - guideHeightEstimate);
        const capped = Math.max(0, Math.min(Math.round(rawOffset), maxSpacer));
        setGuideSpacerHeight(capped);
      } else {
        setGuideSpacerHeight(0);
      }
    },
    [getAlignmentElement]
  );

  useEffect(() => {
    const evidenceEl = evidenceScrollRef.current;
    if (!evidenceEl) return;
    const onScroll = () => {
      if (focusedQuestionElementRef.current && !guideAtBottom) updateGuideAlignment();
    };
    evidenceEl.addEventListener("scroll", onScroll, { passive: true });
    return () => evidenceEl.removeEventListener("scroll", onScroll);
  }, [updateGuideAlignment, guideAtBottom]);

  useEffect(() => {
    if (!guidanceContentRef.current) return;
    const ro = new ResizeObserver(() => {
      if (focusedQuestionElementRef.current && !guideAtBottom) updateGuideAlignment();
    });
    ro.observe(guidanceContentRef.current);
    return () => ro.disconnect();
  }, [updateGuideAlignment, guideAtBottom]);

  const [demoAutofillLoading, setDemoAutofillLoading] = useState(false);
  const [demoAutofillDone, setDemoAutofillDone] = useState(false);
  const [demoAutofillError, setDemoAutofillError] = useState<string | null>(null);
  const [fileRefreshTrigger, setFileRefreshTrigger] = useState(0);

  const prevItemIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (currentItem) {
      if (prevItemIdRef.current !== currentItem.id) {
        prevItemIdRef.current = currentItem.id;
        cloudSuggestGenerationRef.current += 1;
        setAwsSuggestLoading(false);
        setFocusedQuestionGuide(null);
        setFocusedQuestionLabel(null);
        setGuideAtBottom(false);
        setGuideSpacerHeight(0);
        focusedQuestionElementRef.current = null;
        setAwsSuggestMessage(null);
        setAwsSuggestError(null);
        setAiSuggestions({});
        setAwsSuggestionGaps({});
        /* No automatic suggest on load — user must click AWS or GCP; round "done" until they do. */
        setAwsSuggestRoundDone(true);
        setQuestionSources({});
        setDemoAutofillDone(false);
        setDemoAutofillError(null);
        setFileRefreshTrigger(0);
      }
    } else {
      prevItemIdRef.current = null;
    }
  }, [currentItem?.id]);

  const evidenceFormLocked = isSubmissionAwsLocked(submissionStatus);

  const handleDemoAutofill = useCallback(async () => {
    if (!cycleId || !currentItem) return;
    setDemoAutofillLoading(true);
    setDemoAutofillError(null);
    try {
      const result = await demoAutofill(cycleId, currentItem.id);
      const subId =
        (await onEnsureSubmission(currentItem.id)) ?? result.submission_id ?? null;
      if (subId && cycleId) {
        try {
          const sub = await api.get<{ form_data: Record<string, string> }>(
            `/assessments/${cycleId}/evidence/${subId}`
          );
          if (sub?.form_data) {
            Object.entries(sub.form_data).forEach(([k, v]) => {
              onItemFormChange(k, String(v ?? ""));
            });
          }
        } catch {
          /* best-effort */
        }
      }
      setFileRefreshTrigger((n) => n + 1);
      onUploadComplete();
      setDemoAutofillDone(true);
    } catch (e: unknown) {
      setDemoAutofillError(e instanceof Error ? e.message : "Auto-fill failed");
    } finally {
      setDemoAutofillLoading(false);
    }
  }, [cycleId, currentItem, onEnsureSubmission, onItemFormChange, onUploadComplete]);

  useEffect(() => {
    if (!cycleId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- checks cloud connection status via the API; resets flags when there is no cycle
      setAwsConnected(false);
      setAwsConnectionChecked(true);
      setAzureConnected(false);
      setAzureConnectionChecked(true);
      return;
    }
    if (routeProvider === "gcp") {
      // GCP mode does not require the AWS connectivity pre-check gate for the AWS button.
      setAwsConnected(true);
      setAwsConnectionChecked(true);
    } else {
      setAwsConnectionChecked(false);
      getAwsCredentialsForCycle(cycleId)
        .then((cfg) => setAwsConnected(Boolean(cfg?.has_config)))
        .catch(() => setAwsConnected(false))
        .finally(() => setAwsConnectionChecked(true));
    }
    if (AZURE_EVIDENCE_COMING_SOON) {
      setAzureConnected(false);
      setAzureConnectionChecked(true);
    } else {
      setAzureConnectionChecked(false);
      getAzureConfig(cycleId)
        .then((c) => setAzureConnected(Boolean(c?.configured)))
        .catch(() => setAzureConnected(false))
        .finally(() => setAzureConnectionChecked(true));
    }
  }, [cycleId, routeProvider]);

  const handleSuggestFromAws = useCallback(async (provider: CloudProvider, itemId?: string) => {
    const targetItem = itemId ?? currentItem?.id;
    if (!cycleId || !targetItem) return;
    if (isSubmissionAwsLocked(submissionStatus)) return;
    if (provider === "aws" && !awsConnected) {
      setAwsSuggestError(null);
      setAwsSuggestMessage("AWS is not connected for this cycle. Connect to AWS first.");
      setAwsSuggestRoundDone(false);
      return;
    }
    if (provider === "azure" && AZURE_EVIDENCE_COMING_SOON) {
      setAwsSuggestError(null);
      setAwsSuggestMessage("Azure evidence is coming soon.");
      setAwsSuggestRoundDone(false);
      return;
    }
    if (provider === "azure" && !azureConnected) {
      setAwsSuggestError(null);
      setAwsSuggestMessage("Azure is not connected for this cycle. Connect to Azure first.");
      setAwsSuggestRoundDone(false);
      return;
    }
    const generation = ++cloudSuggestGenerationRef.current;
    setAwsSuggestLoading(true);
    setAwsSuggestRoundDone(false);
    setAwsSuggestError(null);
    setAwsSuggestMessage(null);
    setAiSuggestions({});
    setAwsSuggestionGaps({});
    const finishSuggestUi = () => {
      if (cloudSuggestGenerationRef.current !== generation) return;
      setAwsSuggestLoading(false);
      setAwsSuggestRoundDone(true);
    };
    try {
      // Bypass Next.js /api/v1 rewrite — the dev proxy times out (~30s) while Vertex can take minutes.
      const res = await api.postDirect<{
        suggestions: Record<string, string>;
        suggestion_gaps?: Record<string, string>;
        question_keys_attempted: string[];
        question_sources: Record<string, string>;
        aws_evidence_bundle_count: number;
        aws_evidence_row_count: number;
        cloud_provider?: string;
        message?: string | null;
      }>(
        `/assessments/${cycleId}/evidence-items/${targetItem}/${suggestFromCloudPath(provider)}`,
        {},
        CLOUD_SUGGEST_FETCH_TIMEOUT_MS,
      );
      if (cloudSuggestGenerationRef.current !== generation) return;
      const sugg = res.suggestions ?? {};
      const sources = res.question_sources ?? {};
      const gaps = res.suggestion_gaps ?? {};
      setQuestionSources(sources);
      setAiSuggestions(sugg);
      setAwsSuggestionGaps(gaps);
      autoFilledItemsRef.current.add(`${provider}:${targetItem}`);

      Object.keys(sugg).forEach((k) => {
        const val = sugg[k] ?? "";
        onItemFormChange(`${k}__ai_origin`, val);
        const src = (sources[k] ?? "").trim().toLowerCase();
        const isCloudPlusHuman = sourceMatchesProvider(src, provider);
        if (isCloudPlusHuman) {
          onItemFormChange(`${k}__ai`, val);
        } else {
          onItemFormChange(k, val);
          onItemFormChange(`${k}__ai`, val);
        }
      });
      const attempted = Array.from(new Set([
        ...(res.question_keys_attempted ?? []),
        ...Object.keys(sugg),
        ...Object.keys(gaps),
      ]));
      attempted.forEach((k) => {
        onItemFormChange(`${k}__ai_gap`, (gaps[k] ?? "").trim());
      });
      const filledCount = Object.keys(sugg).filter((k) => awsSuggestionCountsAsFilled(sugg[k])).length;
      if (res.message) setAwsSuggestMessage(res.message);
      else if (filledCount > 0) {
        setAwsSuggestMessage(
          `Filled ${filledCount} field(s) from ${providerDisplayName(provider)} evidence (${res.aws_evidence_bundle_count} snapshot(s)).`,
        );
      } else {
        setAwsSuggestMessage(
          `No usable values returned — see (i) hints per field or check ${providerDisplayName(provider)} collection / evidence_source.`,
        );
      }
      // Do not await submission/blur here: ensureSubmission uses open-ended fetch; if it hangs, `finally`
      // never ran and the UI stayed on "Generating…" forever. Persist after clearing the suggest spinner.
      if (filledCount > 0) {
        const runPersist = () => {
          void (async () => {
            try {
              await onEnsureSubmission(targetItem);
              await Promise.resolve(onItemFormBlur());
            } catch {
              /* best-effort save */
            }
          })();
        };
        if (typeof window !== "undefined") window.setTimeout(runPersist, 0);
        else runPersist();
      }
    } catch (e: unknown) {
      if (cloudSuggestGenerationRef.current === generation) {
        setAwsSuggestError(formatCloudSuggestFetchError(e));
      }
    } finally {
      finishSuggestUi();
    }
  }, [
    cycleId,
    currentItem?.id,
    submissionStatus,
    onItemFormChange,
    onEnsureSubmission,
    onItemFormBlur,
    awsConnected,
    azureConnected,
    sourceMatchesProvider,
  ]);

  if (!currentItem) {
    return (
      <div className="h-full flex items-center justify-center rounded-xl border border-(--border) bg-(--surface) text-(--foreground-muted) text-sm">
        Select an evidence item from the list
      </div>
    );
  }

  const frameworkSchema = cscfVersion
    ? `swift_${cscfVersion.replace(/^v/, "")}`
    : null;

  const renderCommonEvidence = () => {
    if (cycleId) {
      return (
        <>
          {cycleId && currentItem && frameworkSchema && cscfVersion && !evidenceFormLocked && (
            <ArtifactReusePanel
              cycleId={cycleId}
              evidenceItemId={currentItem.id}
              frameworkSchema={frameworkSchema}
              cscfVersion={cscfVersion}
              onApplyReuse={(fd) => {
                Object.entries(fd).forEach(([k, v]) => onItemFormChange(k, v));
                onItemFormBlur();
                setReuseApplied(true);
              }}
              onClearReuse={() => {
                Object.keys(itemFormData).forEach((k) => onItemFormChange(k, ""));
                onItemFormBlur();
                setReuseApplied(false);
              }}
              disabled={evidenceFormLocked}
            />
          )}
          <div className="mb-3 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between rounded-lg border border-(--border) bg-(--surface) px-3 py-2.5">
            <div className="text-[11px] text-(--foreground-muted) min-w-0">
              {!connectionsReady ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block size-3.5 border-2 border-slate-300 border-t-sky-600 rounded-full animate-spin" />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Checking cloud connections…</span>
                </span>
              ) : !canUseSelectedProvider ? (
                <>
                  <span className="font-semibold text-foreground">Cloud-assisted answers</span>
                  {" — "}
                  {`Connect ${providerLabel} for this cycle to enable auto-fill (or pick another provider).`}
                </>
              ) : awsSuggestLoading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block size-3.5 border-2 border-sky-300 border-t-sky-600 rounded-full animate-spin" />
                  <span className="font-semibold text-sky-700 dark:text-sky-300">{`Auto-filling from ${providerLabel} evidence…`}</span>
                </span>
              ) : (
                <>
                  <span className="font-semibold text-foreground">Cloud-assisted answers</span>
                  {" — "}
                  Click AWS, GCP, or Azure to auto-fill from that provider&apos;s collected evidence (nothing runs until you choose).
                </>
              )}
            </div>
            <div className="shrink-0 inline-flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("aws");
                  if (!awsConnected) {
                    router.push("/aws");
                    return;
                  }
                  autoFilledItemsRef.current.delete(`aws:${currentItem.id}`);
                  handleSuggestFromAws("aws", currentItem.id);
                }}
                disabled={awsSuggestLoading || evidenceFormLocked || !awsConnectionChecked}
                className={`inline-flex items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${selectedProvider === "aws" ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300" : "border-(--border) bg-background text-foreground hover:bg-(--muted)/40"} disabled:opacity-50`}
              >
                {!awsConnected ? "Connect AWS" : awsSuggestLoading && selectedProvider === "aws" ? "Generating…" : "AWS"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("gcp");
                  autoFilledItemsRef.current.delete(`gcp:${currentItem.id}`);
                  handleSuggestFromAws("gcp", currentItem.id);
                }}
                disabled={awsSuggestLoading || evidenceFormLocked}
                className={`inline-flex items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${selectedProvider === "gcp" ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "border-(--border) bg-background text-foreground hover:bg-(--muted)/40"} disabled:opacity-50`}
              >
                {awsSuggestLoading && selectedProvider === "gcp" ? "Generating…" : "GCP"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("azure");
                  if (AZURE_EVIDENCE_COMING_SOON) {
                    setAwsSuggestError(null);
                    setAwsSuggestMessage("Azure evidence is coming soon.");
                    return;
                  }
                  if (!azureConnected) {
                    router.push("/azure");
                    return;
                  }
                  autoFilledItemsRef.current.delete(`azure:${currentItem.id}`);
                  handleSuggestFromAws("azure", currentItem.id);
                }}
                disabled={
                  awsSuggestLoading ||
                  evidenceFormLocked ||
                  !azureConnectionChecked ||
                  AZURE_EVIDENCE_COMING_SOON
                }
                title={AZURE_EVIDENCE_COMING_SOON ? "Coming soon" : undefined}
                className={`inline-flex items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${selectedProvider === "azure" ? "border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-700" : "border-(--border) bg-background text-foreground hover:bg-(--muted)/40"} disabled:opacity-50`}
              >
                {AZURE_EVIDENCE_COMING_SOON
                  ? "Coming soon"
                  : !azureConnected
                    ? "Connect Azure"
                    : awsSuggestLoading && selectedProvider === "azure"
                      ? "Generating…"
                      : "Azure"}
              </button>
            </div>
            {awsSuggestError && (
              <p className="text-[11px] text-red-600 w-full">{awsSuggestError}</p>
            )}
            {awsSuggestMessage && !awsSuggestError && (
              <p className="text-[11px] text-(--foreground-muted) w-full">{awsSuggestMessage}</p>
            )}
          </div>

          <EvidenceQuestionsForm
            evidenceItemId={currentItem.id}
            cycleId={cycleId}
            formData={itemFormData}
            onChange={onItemFormChange}
            onBlur={onItemFormBlur}
            submissionId={currentSubmissionId}
            onUploadComplete={onUploadComplete}
            onEnsureSubmission={onEnsureSubmission}
            fieldFeedback={aiEvaluationResult?.field_feedback ?? {}}
            onQuestionFocus={handleQuestionFocus}
            aiSuggestLoading={awsSuggestLoading}
            aiSuggestions={aiSuggestions}
            questionSources={questionSources}
            disabled={evidenceFormLocked}
            awsSuggestionGaps={awsSuggestionGaps}
            awsSuggestRoundDone={awsSuggestRoundDone}
            visualVariant="swiftReview"
            fileRefreshTrigger={fileRefreshTrigger}
            awsAssistanceEnabled={connectionsReady && canUseSelectedProvider}
            cloudAssistProvider={selectedProvider}
            diagramCompareInventoryByProvider={diagramCompareInventoryByProvider}
          />

          {aiEvaluationError && !aiEvaluationResult && (
            <p className={`${evaluationRequiredFieldsHintClassName} mb-2`} role="alert">
              {aiEvaluationError}
            </p>
          )}

          {evidenceFormLocked && !aiEvaluationResult ? (
            <div className="py-3 px-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center">
              <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                Submitted for review
              </p>
              {(submittedAt || (submittedByName ?? "").trim()) && (
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1.5 leading-relaxed">
                  {submittedAt
                    ? `On ${new Date(submittedAt).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })}${(submittedByName ?? "").trim() ? ` by ${(submittedByName ?? "").trim()}` : ""}`
                    : `By ${(submittedByName ?? "").trim()}`}
                </p>
              )}
            </div>
          ) : !aiEvaluationResult && !evidenceFormLocked ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl border border-(--border) bg-gradient-to-br from-background to-background/80 shadow-md hover:shadow-lg transition-shadow duration-200">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">Run AI Evaluation</p>
                <p className="text-sm text-(--foreground-muted) mt-1.5 leading-relaxed">
                  {!currentSubmissionId
                    ? "Add or save evidence first (upload a file or fill the form and save)."
                    : currentItem.id === "A1" && !itemFormData.diagram_date
                      ? "Enter diagram date and upload your diagram for best results."
                      : "Your diagram and answers will be evaluated against the framework controls."}
                </p>
              </div>
              <button
                type="button"
                onClick={onEvaluateEvidence}
                disabled={aiEvaluationLoading}
                className="shrink-0 inline-flex items-center justify-center gap-2 py-2.5 px-6 text-sm font-semibold rounded-xl text-white transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-(--primary) disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-95 active:scale-[0.98] shadow-md"
                style={{ background: config.color }}
              >
                + Run AI Evaluation
              </button>
            </div>
          ) : null}
        </>
      );
    }
    return (
      <p className="text-sm text-(--foreground-muted)">Cycle context required to load evidence questions.</p>
    );
  };

  return (
    <div className="h-full flex flex-col min-h-0 bg-(--surface) border border-(--border) rounded-xl overflow-hidden shadow-sm">
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {(() => {
            const hasResult = !!aiEvaluationResult || aiEvaluationLoading;
            return (
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 max-w-full overflow-x-hidden transition-all duration-300 gap-0">
            {/* Left: Evidence — card-style container (75% when Guidance, 45% when Evaluation result) */}
            <div
              className={`flex flex-col min-w-0 min-h-0 overflow-hidden md:min-h-[50vh] transition-[flex] duration-300 ease-out rounded-l-xl border border-(--border) lg:border-r-0 bg-white dark:bg-(--surface) shadow-sm ${
                hasResult ? "md:flex-[0_0_45%]" : "md:flex-[0_0_75%]"
              }`}
            >
              <div className="shrink-0 px-4 py-2.5 border-b border-slate-200 dark:border-(--border) bg-slate-50/80 dark:bg-background/50 min-h-[48px] flex flex-col justify-center">
                <div className="flex items-center justify-between gap-3 min-h-[36px]">
                  <h2 className="text-sm font-bold text-slate-800 dark:text-foreground shrink-0">Evidence</h2>
                  <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                    {!evidenceFormLocked &&
                      cycleId &&
                      (getItemCompletion(currentItem.id) === 0 || demoAutofillLoading || demoAutofillDone) && (
                        <button
                          type="button"
                          disabled={demoAutofillLoading}
                          onClick={handleDemoAutofill}
                          aria-label={
                            demoAutofillLoading
                              ? "Auto-filling demo data"
                              : demoAutofillDone
                                ? "Re-fill from demo data"
                                : "Auto-fill for demo"
                          }
                          aria-busy={demoAutofillLoading}
                          className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-100 dark:bg-amber-900/40 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-800/60 disabled:opacity-50"
                        >
                          {demoAutofillLoading && (
                            <span className="inline-block size-3 border-2 border-amber-400 border-t-amber-700 dark:border-amber-600 dark:border-t-amber-300 rounded-full animate-spin" />
                          )}
                          {demoAutofillLoading ? "Auto-filling…" : demoAutofillDone ? "Re-fill" : "Auto-fill for demo"}
                        </button>
                      )}
                    {hasResult && <div className="w-[88px] shrink-0 lg:block hidden" aria-hidden />}
                  </div>
                </div>
                {demoAutofillError && (
                  <p className="text-[11px] text-red-600 mt-1.5 text-right">{demoAutofillError}</p>
                )}
              </div>
              <div ref={evidenceScrollRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 md:p-5 space-y-4 bg-slate-50/30 dark:bg-transparent">
                {renderCommonEvidence()}
              </div>
            </div>

            {/* Right: Guidance (25%) when no result, Evaluation result (55%) when has result or loading — card-style */}
            <div
              className={`w-full min-w-0 flex flex-col bg-white dark:bg-(--surface) overflow-hidden border border-(--border) lg:border-l shadow-sm transition-[flex] duration-300 ease-out min-h-[35vh] rounded-r-xl ${
                hasResult ? "lg:flex-[0_0_55%] lg:min-h-[60vh]" : "lg:flex-[0_0_25%]"
              }`}
            >
              <div className="shrink-0 px-4 py-2.5 border-b border-slate-200 dark:border-(--border) bg-slate-50/80 dark:bg-background/50 min-h-[48px] flex flex-col justify-center">
                <div className="flex items-center justify-between gap-3 min-h-[36px]">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-800 dark:text-foreground">
                      {hasResult ? "AI evaluation results" : "Guidance"}
                    </h2>
                  </div>
                  {hasResult && aiEvaluationLoading && !aiEvaluationResult && (
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="inline-block size-5 border-2 border-slate-300 border-t-sky-600 dark:border-slate-600 dark:border-t-sky-400 rounded-full animate-spin" />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Evaluating…</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden p-4 md:p-5 flex flex-col gap-4 bg-slate-50/30 dark:bg-transparent">
                {/* When has result or loading: show Evaluation result view. Otherwise: Guidance. */}
                {hasResult ? (
                  <div className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden overflow-y-auto">
                    {aiEvaluationError && (
                      <p className={`${evaluationRequiredFieldsHintClassName} mb-3 shrink-0`} role="alert">
                        {aiEvaluationError}
                      </p>
                    )}
                    <AiEvaluationResult
                      result={aiEvaluationResult}
                      loading={aiEvaluationLoading}
                      placeholder={false}
                      showTitle={false}
                      editable={submissionStatus !== "submitted" && submissionStatus !== "approved"}
                      onEdit={onEvaluationEdit}
                      evaluationEdits={evaluationEdits}
                      submissionId={currentSubmissionId}
                      notesRefreshTrigger={effectiveNotesRefresh}
                      onNoteAdded={() => {
                        setNotesRefresh((r) => r + 1);
                        onNoteAdded?.();
                      }}
                      onReEvaluate={onEvaluateEvidence}
                      onSubmitForReview={onSubmitForReview}
                      evaluationState={evaluationState}
                      submissionStatus={submissionStatus}
                      submitForReviewLoading={submitForReviewLoading}
                      aiEvaluationLoading={aiEvaluationLoading}
                      configColor={config.color}
                      currentItemId={currentItem.id}
                      visualVariant="swiftReview"
                      hideAiHint={false}
                      submittedAt={submittedAt}
                      submittedByName={submittedByName}
                    />
                  </div>
                ) : (
                  <div ref={guidanceContentRef} className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden">
                    {guideAtBottom ? (
                      <div className="flex-1 min-h-0" aria-hidden />
                    ) : (
                      guideSpacerHeight > 0 && <div className="shrink-0" style={{ minHeight: guideSpacerHeight }} aria-hidden />
                    )}
                    <div className={guideAtBottom ? "mt-auto flex flex-col gap-3 shrink-0" : "flex flex-col gap-3 shrink-0"}>
                      <div
                        className="relative overflow-hidden rounded-2xl p-5 min-w-0 shadow-lg border border-white/10"
                        style={{
                          background: "linear-gradient(145deg, #1e3a5f 0%, #152a45 40%, #0f1f35 100%)",
                          boxShadow: "0 4px 24px -4px rgba(30, 58, 95, 0.4), 0 0 0 1px rgba(255,255,255,0.05)",
                        }}
                      >
                        <div
                          className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-15"
                          style={{
                            background: "radial-gradient(circle, #60a5fa 0%, transparent 70%)",
                            transform: "translate(32%, -32%)",
                          }}
                          aria-hidden
                        />
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-3">
                            <span
                              className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white"
                              style={{ background: "rgba(96, 165, 250, 0.4)", backdropFilter: "blur(2px)" }}
                            >
                              Guide
                            </span>
                          </div>
                          <p className="text-sm text-white/95 leading-relaxed wrap-break-word min-w-0">
                            {focusedQuestionGuide && focusedQuestionGuide.trim()
                              ? focusedQuestionGuide.trim()
                              : "Fill in evidence and upload files, then click + Run AI Evaluation in the Evidence section. Results will appear here."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
            );
          })()}
      </div>
    </div>
  );
}
