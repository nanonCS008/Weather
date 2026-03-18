"use client";

import React from "react";
import type { CommunityReport, RiskLevel } from "@/lib/types";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ReportPopupCard({
  locationName,
  riskLevel,
  report,
  recommendedAction,
}: {
  locationName: string;
  riskLevel: RiskLevel;
  report: CommunityReport;
  recommendedAction: string;
}) {
  const badgeCls =
    report.verification === "verified"
      ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
      : "border-amber-300/30 bg-amber-400/10 text-amber-100";

  const depth =
    typeof report.depthEstimateCm === "number" ? `~${report.depthEstimateCm} cm` : "Depth not provided";

  return (
    <div className="min-w-[240px] text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-white/70">Community report</div>
          <div className="mt-1 truncate font-extrabold text-white">{report.area}</div>
          <div className="mt-2 text-white/90">
            Depth: <span className="font-extrabold text-white">{depth}</span>
          </div>
        </div>
        <div className={cn("rounded-2xl border px-3 py-2 text-[11px] font-bold ring-1 ring-white/5", badgeCls)}>
          {report.verification === "verified" ? "Verified" : "Unverified"}
        </div>
      </div>

      <div className="mt-3 text-xs text-white/70">
        Updated {formatRelativeTime(report.createdAtISO)}
      </div>

      <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="text-xs font-bold uppercase tracking-wide text-white/70">For {locationName}</div>
        <div className="mt-1 text-sm font-semibold text-white/90">{recommendedAction}</div>
      </div>
    </div>
  );
}

