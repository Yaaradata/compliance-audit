"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DomainDrillPanel } from "./DomainDrillPanel";
import type { RagStatus, RiskDomainV4 } from "./types";
import { useRiskState } from "./useRiskStore";
import { buildCategoryTiles } from "@/lib/ukbankingaudit/v8/boardView";

const PARAM = "category";

/** Scrolls the page (or the app's scrolling panel) back to the top. */
function scrollToTop(el: HTMLElement | null) {
  el?.scrollIntoView({ block: "start" });
  window.scrollTo({ top: 0 });
}

/**
 * Which category page is open. Opening adds a browser history entry (?category=id),
 * so the browser Back button and the on-screen Back button both return to the board.
 */
export function useCategoryPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const pushed = useRef(false);
  const lastOpened = useRef<string | null>(null);

  useEffect(() => {
    // A reload with ?category=… starts on the board: clear the stale parameter.
    const params = new URLSearchParams(window.location.search);
    if (params.has(PARAM)) {
      params.delete(PARAM);
      const query = params.toString();
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    }
    const onPop = () => setOpenId(new URLSearchParams(window.location.search).get(PARAM));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Back on the board: bring the tile the user came from into view.
  useEffect(() => {
    if (openId !== null || !lastOpened.current) return;
    const id = lastOpened.current;
    requestAnimationFrame(() => {
      document.querySelector(`[data-category-tile="${id}"]`)?.scrollIntoView({ block: "center" });
    });
  }, [openId]);

  const open = useCallback((id: string) => {
    lastOpened.current = id;
    const params = new URLSearchParams(window.location.search);
    params.set(PARAM, id);
    if (new URLSearchParams(window.location.search).has(PARAM)) {
      window.history.replaceState(window.history.state, "", `?${params.toString()}`);
    } else {
      window.history.pushState(null, "", `?${params.toString()}`);
      pushed.current = true;
    }
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
      return;
    }
    const params = new URLSearchParams(window.location.search);
    params.delete(PARAM);
    const query = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    setOpenId(null);
  }, []);

  return { openId, open, close };
}

/** A category opened as its own page, with a clear way back to the board. */
export function CategoryDrillPage({
  categoryId,
  domains,
  onBack,
  backLabel = "Board View",
}: {
  categoryId: string;
  domains: RiskDomainV4[];
  onBack: () => void;
  backLabel?: string;
}) {
  const topRef = useRef<HTMLDivElement>(null);
  const { data } = useRiskState();
  const tile = buildCategoryTiles(data.config.currentPeriod, data).find((t) => t.categoryId === categoryId);
  const domain = domains.find((d) => d.id === categoryId);

  useEffect(() => {
    scrollToTop(topRef.current);
  }, [categoryId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]')) onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  return (
    <div ref={topRef} className="uk-v4-slide-down scroll-mt-4 space-y-4">
      <nav
        aria-label="Breadcrumb"
        className="sticky top-0 z-20 -mx-1 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur"
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-800 hover:bg-slate-50"
        >
          <span aria-hidden="true">←</span> Back to {backLabel}
        </button>
        <ol className="flex min-w-0 flex-wrap items-center gap-1.5 text-[12.5px]">
          <li>
            <button type="button" onClick={onBack} className="text-slate-500 hover:text-slate-800 hover:underline">
              {backLabel}
            </button>
          </li>
          <li aria-hidden="true" className="text-slate-300">›</li>
          <li className="font-semibold text-slate-900" aria-current="page">
            {tile?.label ?? categoryId}
          </li>
        </ol>
        <span className="ml-auto hidden text-[11px] text-slate-400 sm:inline">Esc or the browser Back button also return</span>
      </nav>

      {domain && tile ? (
        <DomainDrillPanel
          domain={{ ...domain, name: tile.label, status: tile.colour.toUpperCase() as RagStatus }}
        />
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">This category is not in the profile.</p>
      )}
    </div>
  );
}
