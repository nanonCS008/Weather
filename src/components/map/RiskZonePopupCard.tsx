"use client";

import React from "react";
import type { RiskLevel } from "@/lib/types";
import { formatRelativeTime, riskLevelToUi } from "@/lib/format";
import { cn } from "@/lib/utils";

export function RiskZonePopupCard({
  zoneName,
  riskLevel,
  depthRangeCm,
  lastUpdatedISO,
  recommendedAction,
}: {
  zoneName: string;
  riskLevel: RiskLevel;
  depthRangeCm?: { min: number; max: number };
  lastUpdatedISO: string;
  recommendedAction: string;
}) {
  const ui = riskLevelToUi(riskLevel);
  const depthText =
    depthRangeCm ? `Estimated depth: ~${depthRangeCm.min}–${depthRangeCm.max} cm` : "Depth estimate pending";

  return (
    <div className="min-w-[240px] text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-white/70">Risk zone</div>
          <div className="mt-1 truncate font-extrabold text-white">{zoneName}</div>
          <div className="mt-2 text-white/90">{depthText}</div>
        </div>
        <div className={cn("rounded-2xl px-3 py-2 text-[11px] font-bold ring-1 ring-white/15", ui.colorClass)}>
          {ui.label}
        </div>
      </div>

      <div className="mt-3 text-xs text-white/70">
        Updated {formatRelativeTime(lastUpdatedISO)}
      </div>

      <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="text-xs font-bold uppercase tracking-wide text-white/70">Recommended now</div>
        <div className="mt-1 text-sm font-semibold text-white/90">{recommendedAction}</div>
      </div>
    </div>
  );
}

