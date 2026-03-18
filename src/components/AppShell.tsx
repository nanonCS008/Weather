"use client";

import React from "react";
import { Droplets, ShieldAlert } from "lucide-react";
import { LocationSelector } from "@/components/LocationSelector";
import { BottomNavigation } from "@/components/BottomNavigation";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50">
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-900/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/20">
              <Droplets className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight text-white">Flood Forecast</span>
                <span className="hidden sm:inline-flex items-center rounded-full bg-teal-500/20 px-2 py-1 text-[10px] font-semibold text-teal-200 ring-1 ring-teal-400/30">
                  Thailand
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <ShieldAlert className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  Community-ready flood alerts
                </span>
              </div>
            </div>
          </div>

          <div className={cn("hidden sm:flex")}>
            <LocationSelector />
          </div>
          <div className={cn("flex sm:hidden")}>
            <LocationSelector compact />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-xl px-4 pb-24 pt-4">
        {children}
      </main>

      <BottomNavigation />
    </div>
  );
}

