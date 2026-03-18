"use client";

import React from "react";
import type { RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AlertTriangle, Droplets, Layers3, MapPin } from "lucide-react";

function riskDot(risk: RiskLevel) {
  const cls =
    risk === "safe"
      ? "bg-emerald-400"
      : risk === "watch"
        ? "bg-amber-400"
        : risk === "warning"
          ? "bg-orange-400"
          : "bg-red-400";
  return <span className={cn("inline-block h-2.5 w-2.5 rounded-full", cls)} aria-hidden="true" />;
}

export function MapLegend() {
  return (
    <div className="grid gap-2 text-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="font-bold tracking-wide text-white/90">Legend</div>
        <div className="text-white/60">Live signals</div>
      </div>

      <div className="grid gap-2 rounded-2xl border border-white/10 bg-black/15 p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-white/85">
            <Droplets className="h-4 w-4 text-teal-300" aria-hidden="true" />
            Sensors
          </div>
          <div className="text-white/60">Rain + water level</div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-white/85">
            <MapPin className="h-4 w-4 text-amber-200" aria-hidden="true" />
            Community reports
          </div>
          <div className="text-white/60">Depth + verification</div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-white/85">
            <Layers3 className="h-4 w-4 text-white/90" aria-hidden="true" />
            Risk zones
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <span className="inline-flex items-center gap-1">
              {riskDot("watch")}
              Watch
            </span>
            <span className="inline-flex items-center gap-1">
              {riskDot("warning")}
              Warning
            </span>
            <span className="inline-flex items-center gap-1">
              {riskDot("danger")}
              Danger
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-white/85">
            <AlertTriangle className="h-4 w-4 text-red-300" aria-hidden="true" />
            Alerts
          </div>
          <div className="text-white/60">Action recommended</div>
        </div>
      </div>
    </div>
  );
}

