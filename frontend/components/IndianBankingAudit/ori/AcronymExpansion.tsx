'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import type { ScreenCode } from '../AppShell';

type AcronymExpansionContextValue = {
  /** First acronym id claimed on this screen gets inline expansion; stable across re-renders. */
  claimFirstExpansion: (key: string) => boolean;
};

const AcronymExpansionContext = createContext<AcronymExpansionContextValue | null>(null);

function createExpansionTracker(): AcronymExpansionContextValue {
  let firstId: string | null = null;
  return {
    claimFirstExpansion: (key: string) => {
      if (firstId === null) {
        firstId = key;
        return true;
      }
      return firstId === key;
    },
  };
}

/** Resets first-use acronym expansion when the active screen changes (PASS 6.6). */
export function AcronymExpansionProvider({
  screenKey,
  children,
}: {
  screenKey: ScreenCode | string;
  children: React.ReactNode;
}) {
  // A fresh claim tracker per screen: the first acronym claimed after a screen change expands.
  const value = useMemo(() => {
    void screenKey;
    return createExpansionTracker();
  }, [screenKey]);

  return <AcronymExpansionContext.Provider value={value}>{children}</AcronymExpansionContext.Provider>;
}

function useAcronymExpansion() {
  return useContext(AcronymExpansionContext);
}

export function AcronymLabel({
  id,
  short,
  expanded,
  tooltip,
  className = '',
}: {
  id: string;
  short: string;
  expanded: string;
  tooltip?: string;
  className?: string;
}) {
  const ctx = useAcronymExpansion();
  // Claimed once on mount; stable across re-renders.
  const [first] = useState(() => (ctx ? ctx.claimFirstExpansion(id) : false));

  const label = first ? expanded : short;
  const title = tooltip ?? (first ? undefined : expanded);

  return (
    <abbr title={title} className={`cursor-help no-underline ${className}`.trim()}>
      {label}
    </abbr>
  );
}

/** Domain code with full name tooltip (always available). */
export function DomainCodeLabel({ code, fullName, className = '' }: { code: string; fullName: string; className?: string }) {
  return (
    <span title={fullName} className={className}>
      {code}
    </span>
  );
}

export const ACRONYM_TOOLTIPS = {
  res: 'Residual Exposure Score',
  ces: 'Control Effectiveness Score',
  ars: 'Audit Readiness Score',
  saes: 'Senior Accountability Evidence Score',
  aites: 'AI Trust & Evidence Score',
  rts: 'Reporting Timeliness Score',
  pac: 'Preventive Action Confirmation',
  orm: 'Operational Risk Management',
} as const;
