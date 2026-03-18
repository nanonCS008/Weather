import React from "react";
import type { Alert } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

function severityBadge(severity: Alert["severity"]) {
  switch (severity) {
    case "Low":
      return { badgeVariant: "success" as const, icon: CheckCircle2, iconClass: "text-green-700" };
    case "Medium":
      return { badgeVariant: "warning" as const, icon: AlertTriangle, iconClass: "text-yellow-700" };
    case "High":
      return { badgeVariant: "danger" as const, icon: AlertTriangle, iconClass: "text-orange-700" };
    case "Severe":
      return { badgeVariant: "danger" as const, icon: AlertTriangle, iconClass: "text-red-700" };
  }
}

export function AlertCard({ alert, locationLabel }: { alert: Alert; locationLabel?: string }) {
  const sev = severityBadge(alert.severity);
  const Icon = sev.icon;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-sm font-extrabold text-white">
              <span className="inline-flex items-center gap-2">
                <Icon className={cn("h-4 w-4", sev.iconClass)} aria-hidden="true" />
                {alert.title}
              </span>
            </CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{alert.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant={sev.badgeVariant}>Severity: {alert.severity}</Badge>
              <Badge variant={alert.status === "active" ? "neutral" : "success"}>
                Status: {alert.status === "active" ? "Active" : "Resolved"}
              </Badge>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Time</div>
            <div className="mt-1 text-sm font-semibold text-white/90">
              {formatDateTime(alert.createdAtISO)}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Location</div>
          <div className="mt-1 text-sm font-semibold text-white/90">
            {locationLabel ? `${locationLabel} — ${alert.area}` : alert.area}
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Suggested action</div>
          <div className="mt-1 text-sm font-semibold text-white/90">{alert.suggestedAction}</div>
        </div>
      </CardContent>
    </Card>
  );
}

