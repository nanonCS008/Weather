"use client";

import React, { useContext, useMemo } from "react";
import { MapPin } from "lucide-react";
import { LocationContext } from "@/lib/locationContext";
import { cn } from "@/lib/utils";
import type { Location } from "@/lib/types";

const FALLBACK_LOCATIONS: Location[] = [];

export function LocationSelector({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  const ctx = useContext(LocationContext);

  const locations = ctx?.locations ?? FALLBACK_LOCATIONS;
  const selectedLocationId = ctx?.selectedLocationId ?? "";
  const setSelectedLocationId = ctx?.setSelectedLocationId;

  const selectedLabel = useMemo(() => {
    const l = locations.find((x) => x.id === selectedLocationId);
    return l ? `${l.nameTh}` : "";
  }, [locations, selectedLocationId]);

  if (!ctx) return null;

  return (
    <label className={cn("flex items-center gap-2", className)}>
      <span className={cn("sr-only", compact ? "sr-only" : "")}>Choose location</span>
      <span className="inline-flex items-center justify-center rounded-xl bg-white/10 p-2 ring-1 ring-white/10">
        <MapPin className="h-4 w-4 text-teal-300" aria-hidden="true" />
      </span>
      <select
        className="h-11 w-full min-w-[180px] max-w-[220px] appearance-none rounded-xl border border-white/10 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
        value={selectedLocationId}
        onChange={(e) => setSelectedLocationId?.(e.target.value)}
        aria-label="Location selector"
      >
        {locations.map((l) => (
          <option key={l.id} value={l.id}>
            {l.nameTh} ({l.province})
          </option>
        ))}
      </select>
      <span className="sr-only" aria-live="polite">
        Selected: {selectedLabel}
      </span>
    </label>
  );
}

