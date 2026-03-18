import React from "react";
import type { RiskStatus } from "@/lib/types";
import { riskLevelToUi } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets } from "lucide-react";

export function RiskStatusCard({ riskStatus }: { riskStatus: RiskStatus }) {
  const ui = riskLevelToUi(riskStatus.level);
  const urgencyClass =
    riskStatus.level === "danger"
      ? "motion-safe:animate-pulse ring-2 ring-red-500/25"
      : riskStatus.level === "warning"
        ? "ring-2 ring-orange-400/20"
        : riskStatus.level === "watch"
          ? "ring-2 ring-yellow-400/15"
          : "";

  return (
    <Card className={["overflow-hidden", urgencyClass].filter(Boolean).join(" ")}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-white">
              <span
                className={[
                  "inline-flex h-10 w-10 items-center justify-center rounded-2xl",
                  ui.colorClass,
                  "shadow-sm",
                ].join(" ")}
              >
                <Droplets className="h-5 w-5 text-white" aria-hidden="true" />
              </span>
              <span className="leading-tight">{riskStatus.title}</span>
            </CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{riskStatus.explanation}</p>
          </div>
          <Badge variant="neutral" className={`ring-2 ring-offset-2 ring-offset-slate-800 ${ui.ringClass}`}>
            {ui.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.entries(riskStatus.drivers).map(([key, driver]) => (
            <div key={key} className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                {driver.label}
              </div>
              <div className="mt-1 text-sm font-semibold text-white/90">{driver.value}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Last updated</div>
            <div className="text-sm font-semibold text-white/90">
              {new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit" }).format(
                new Date(riskStatus.lastUpdatedISO)
              )}{" "}
              <span className="text-slate-400">
                {new Intl.DateTimeFormat("th-TH", { month: "short", day: "2-digit" }).format(
                  new Date(riskStatus.lastUpdatedISO)
                )}
              </span>
            </div>
          </div>
          <div className="hidden sm:block text-xs font-semibold text-slate-500">
            Signals: rainfall, water-level sensors, and community reports
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

