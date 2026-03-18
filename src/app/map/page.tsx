"use client";

import React from "react";
import dynamic from "next/dynamic";
import { SectionHeader } from "@/components/SectionHeader";

const InteractiveFloodMap = dynamic(
  () => import("@/components/map/InteractiveFloodMap").then((m) => m.InteractiveFloodMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[62vh] min-h-[420px] w-full items-center justify-center rounded-3xl border border-white/10 bg-slate-900/40 backdrop-blur">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-teal-400/30 border-t-teal-400" />
          <p className="mt-3 text-sm font-semibold text-white/80">Loading map…</p>
        </div>
      </div>
    ),
  }
);

export default function MapPage() {
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Live risk map"
        subtitle="Sensors, community reports, and risk zones. Tap markers for details."
      />
      <InteractiveFloodMap />
    </div>
  );
}
