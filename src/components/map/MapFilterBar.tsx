"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Bell, Droplets, Layers3, MapPin } from "lucide-react";

export type MapLayerKey = "sensors" | "reports" | "zones" | "alerts";

export function MapFilterBar({
  layers,
  onToggle,
}: {
  layers: Record<MapLayerKey, boolean>;
  onToggle: (key: MapLayerKey) => void;
}) {
  const items: Array<{ key: MapLayerKey; label: string; icon: React.ReactNode }> = [
    { key: "sensors", label: "Sensors", icon: <Droplets className="h-4 w-4" aria-hidden="true" /> },
    { key: "reports", label: "Reports", icon: <MapPin className="h-4 w-4" aria-hidden="true" /> },
    { key: "zones", label: "Risk Zones", icon: <Layers3 className="h-4 w-4" aria-hidden="true" /> },
    { key: "alerts", label: "Alerts", icon: <Bell className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((it) => {
        const active = layers[it.key];
        return (
          <button
            key={it.key}
            type="button"
            onClick={() => onToggle(it.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors",
              active
                ? "border-teal-400/50 bg-teal-500/30 text-white"
                : "border-slate-500/50 bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-slate-100"
            )}
            aria-pressed={active}
          >
            {it.icon}
            <span className="hidden sm:inline">{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

