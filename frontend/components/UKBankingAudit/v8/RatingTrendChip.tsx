"use client";

import type { TrendView } from "@/lib/ukbankingaudit/v8/boardView";

const TREND_STYLES: Record<TrendView["direction"], { arrow: string; className: string; word: string }> = {
  worse: { arrow: "▲", className: "bg-red-100 text-red-700", word: "Worse" },
  better: { arrow: "▼", className: "bg-emerald-100 text-emerald-700", word: "Better" },
  flat: { arrow: "▬", className: "bg-slate-200 text-slate-600", word: "No change" },
};

/**
 * Arrow beside a RAG colour. With showText it also states the earlier colour.
 * size "lg" matches the RAG pill, for tiles: "▲ WORSE · Oct: GREEN".
 */
export function RatingTrendChip({
  trend,
  showText = false,
  size = "sm",
}: {
  trend: TrendView;
  showText?: boolean;
  size?: "sm" | "lg";
}) {
  const style = TREND_STYLES[trend.direction];
  if (size === "lg") {
    const before = trend.prevColour ? `${trend.prevPeriodLabel}: ${trend.prevColour.toUpperCase()}` : "first review";
    return (
      <span
        title={trend.tooltip}
        aria-label={`${style.word}. ${trend.tooltip}`}
        className={`inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.className}`}
      >
        <span aria-hidden="true">{style.arrow}</span>
        <span>{style.word}</span>
        <span className="font-semibold normal-case tracking-normal opacity-80">· {before}</span>
      </span>
    );
  }
  return (
    <span
      title={trend.tooltip}
      aria-label={`${style.word}. ${trend.tooltip}`}
      className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${style.className}`}
    >
      <span aria-hidden="true">{style.arrow}</span>
      {showText ? <span className="font-semibold">{trend.chipText}</span> : null}
    </span>
  );
}
