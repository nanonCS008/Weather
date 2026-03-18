"use client";

import React from "react";
import type { RiskLevel } from "@/lib/types";
import type { SensorReading } from "@/data/mockSensorReadings";
import { formatRelativeTime, riskLevelToUi } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SensorPopupCard({
  locationName,
  riskLevel,
  reading,
  recommendedAction,
}: {
  locationName: string;
  riskLevel: RiskLevel;
  reading: SensorReading;
  recommendedAction: string;
}) {
  const ui = riskLevelToUi(riskLevel);

  const kindLabel = reading.kind === "rainfall" ? "Rainfall" : "Water level";
  return (
    <div className="min-w-[240px] text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-wide text-white/70">Signal sensor</div>
          <div className="mt-1 truncate font-extrabold text-white">{reading.label}</div>
          <div className="mt-2 text-white/90">
            {kindLabel}: <span className="font-extrabold text-white">{reading.value}</span>{" "}
            <span className="text-white/80">{reading.unit}</span>
          </div>
        </div>
        <div className={cn("rounded-2xl px-3 py-2 text-[11px] font-bold ring-1 ring-white/15", ui.colorClass)}>
          {ui.label}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs">
        <span className="text-white/70">Updated {formatRelativeTime(reading.updatedAtISO)}</span>
      </div>

      <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="text-xs font-bold uppercase tracking-wide text-white/70">For {locationName}</div>
        <div className="mt-1 text-sm font-semibold text-white/90">{recommendedAction}</div>
      </div>
    </div>
  );
}

