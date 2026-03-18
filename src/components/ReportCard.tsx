import React from "react";
import type { CommunityReport } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Image as ImageIcon, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReportCard({ report }: { report: CommunityReport }) {
  const verificationBadge =
    report.verification === "verified"
      ? { variant: "success" as const, label: "Verified" }
      : { variant: "neutral" as const, label: "Unverified" };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-teal-500/20 to-slate-700/50 ring-1 ring-white/10"
            )}
            aria-hidden="true"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(20,184,166,0.3),transparent_55%)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <ImageIcon className="h-5 w-5 text-teal-400" />
              <div className="mt-1 px-2 text-[9px] font-bold text-slate-300">
                {report.photoLabel ? "Photo" : "Photo"}
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <CardTitle className="text-sm font-extrabold text-white">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-400" aria-hidden="true" />
                {report.area}
              </span>
            </CardTitle>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant={verificationBadge.variant}>{verificationBadge.label}</Badge>
              {typeof report.depthEstimateCm === "number" ? (
                <Badge variant="default">Depth: ~{report.depthEstimateCm} cm</Badge>
              ) : null}
              <Badge variant="neutral" className="text-slate-700">
                {formatDateTime(report.createdAtISO)}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm leading-relaxed text-slate-300">{report.note}</p>
      </CardContent>
    </Card>
  );
}

