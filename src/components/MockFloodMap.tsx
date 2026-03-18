"use client";

import React from "react";
import type { CommunityReport, Location, RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AlertTriangle, MapPin } from "lucide-react";

function riskZoneStyle(risk: RiskLevel) {
  switch (risk) {
    case "safe":
      return { fill: "bg-green-500/15", border: "border-green-500/40", text: "text-green-900" };
    case "watch":
      return { fill: "bg-yellow-500/15", border: "border-yellow-500/40", text: "text-yellow-900" };
    case "warning":
      return { fill: "bg-orange-500/15", border: "border-orange-500/40", text: "text-orange-900" };
    case "danger":
      return { fill: "bg-red-500/15", border: "border-red-500/40", text: "text-red-900" };
  }
}

export function MockFloodMap({
  location,
  reports,
}: {
  location: Location;
  reports: CommunityReport[];
}) {
  const zones = location.map.riskZones;
  const sensors = location.map.sensorPoints;
  const reportPins = location.map.reportPins;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-slate-200/60">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Signal map</div>
            <div className="mt-1 text-sm font-extrabold text-slate-950">{location.nameTh}</div>
          </div>
          <div className="text-xs font-semibold text-slate-600">
            {reports.length} report{reports.length === 1 ? "" : "s"}
          </div>
        </div>

        <div className="relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50 via-white to-slate-50 ring-1 ring-slate-200/70">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />

          {/* Risk zones */}
          {zones.map((z) => {
            const st = riskZoneStyle(z.riskLevel);
            return (
              <div
                key={z.id}
                className={cn(
                  "absolute z-10 rounded-2xl border",
                  st.fill,
                  st.border
                )}
                style={{
                  left: `${z.left}%`,
                  top: `${z.top}%`,
                  width: `${z.width}%`,
                  height: `${z.height}%`,
                }}
                aria-label={`${z.name}: ${z.riskLevel}`}
              >
                <div className={cn("mt-1 px-2 text-[10px] font-extrabold", st.text)}>
                  {z.name}
                </div>
              </div>
            );
          })}

          {/* Sensor pins */}
          {sensors.map((s) => (
            <div
              key={s.id}
              className="absolute z-20 flex flex-col items-center"
              style={{ left: `${s.left}%`, top: `${s.top}%` }}
            >
              <MapPin className="h-5 w-5 text-teal-700 drop-shadow" aria-hidden="true" />
              <div className="mt-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-slate-800 ring-1 ring-slate-200/70">
                {s.name}
              </div>
            </div>
          ))}

          {/* Report markers */}
          {reports.map((r, idx) => {
            const p = reportPins[idx] ?? reportPins[idx % Math.max(1, reportPins.length)];
            if (!p) return null;
            return (
              <div
                key={r.id}
                className="absolute z-20 flex flex-col items-center"
                style={{ left: `${p.left}%`, top: `${p.top}%` }}
                aria-hidden="true"
              >
                <AlertTriangle className="h-5 w-5 text-orange-600 drop-shadow" />
                <div className="mt-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-slate-800 ring-1 ring-slate-200/70">
                  {typeof r.depthEstimateCm === "number" ? `~${r.depthEstimateCm}cm` : "Report"}
                </div>
              </div>
            );
          })}

          <div className="px-3 pb-3 pt-5">
            <div className="text-xs font-semibold text-slate-600">
              Illustration of sensor + community signals.
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/60">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MapPin className="h-4 w-4 text-teal-700" aria-hidden="true" /> Sensors
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-600">{sensors.length} points</div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/60">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <AlertTriangle className="h-4 w-4 text-orange-600" aria-hidden="true" /> Community reports
          </div>
          <div className="mt-1 text-xs font-semibold text-slate-600">{reports.length} signals</div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/60">
          <div className="text-sm font-bold text-slate-900">Risk zones</div>
          <div className="mt-1 text-xs font-semibold text-slate-600">Colored rectangles show where risk may increase</div>
        </div>
      </div>
    </div>
  );
}

