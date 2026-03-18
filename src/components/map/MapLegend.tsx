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
      <div className="font-bold tracking-wide text-slate-300">Legend</div>
      <div className="grid gap-2 rounded-xl border border-slate-600/50 bg-slate-800/60 p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-slate-200">
            <Droplets className="h-4 w-4 text-teal-400" aria-hidden="true" />
            Sensors
          </div>
          <div className="text-slate-400">Rain + water level</div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-slate-200">
            <MapPin className="h-4 w-4 text-amber-400" aria-hidden="true" />
            Community reports
          </div>
          <div className="text-slate-400">Depth + verification</div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-slate-200">
            <Layers3 className="h-4 w-4 text-slate-300" aria-hidden="true" />
            Risk zones
          </div>
          <div className="flex items-center gap-2 text-slate-400">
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
          <div className="inline-flex items-center gap-2 text-slate-200">
            <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
            Alerts
          </div>
          <div className="text-slate-400">Action recommended</div>
        </div>
      </div>
    </div>
  );
}

