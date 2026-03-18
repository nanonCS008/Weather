"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import { LocationContext } from "@/lib/locationContext";
import type { AlertSeverity, CommunityReport } from "@/lib/types";
import { mockReports } from "@/data/mockReports";
import { SectionHeader } from "@/components/SectionHeader";
import { ReportCard } from "@/components/ReportCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Send, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/Skeleton";
import { cn } from "@/lib/utils";
import { thaiLocations } from "@/data/thaiLocations";

const severityOptions: AlertSeverity[] = ["Low", "Medium", "High", "Severe"];

function severityHint(severity: AlertSeverity) {
  switch (severity) {
    case "Low":
      return "Small pooling or early signs.";
    case "Medium":
      return "Water rising in affected areas.";
    case "High":
      return "Road segments may be unsafe.";
    case "Severe":
      return "Urgent: fast-rising or deep water.";
  }
}

function estimateDepthCm(severity: AlertSeverity) {
  switch (severity) {
    case "Low":
      return 10;
    case "Medium":
      return 20;
    case "High":
      return 35;
    case "Severe":
      return 55;
  }
}

export default function ReportsPage() {
  const locationCtx = useContext(LocationContext);
  const selectedLocation = locationCtx?.selectedLocation;
  const selectedLocationId = locationCtx?.selectedLocationId ?? "bangkok";

  const [isLoading, setIsLoading] = useState(true);
  const [reports, setReports] = useState<CommunityReport[]>(() => mockReports);

  useEffect(() => {
    const start = window.setTimeout(() => setIsLoading(true), 0);
    const t = window.setTimeout(() => setIsLoading(false), 350);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(t);
    };
  }, [selectedLocationId]);

  const visibleReports = useMemo(() => {
    return reports
      .filter((r) => r.locationId === selectedLocationId)
      .sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime());
  }, [reports, selectedLocationId]);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [area, setArea] = useState("");
  const [locationId, setLocationId] = useState<string>(selectedLocationId);
  const [severity, setSeverity] = useState<AlertSeverity>("Medium");
  const [comment, setComment] = useState("");
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  useEffect(() => {
    setLocationId(selectedLocationId);
  }, [selectedLocationId]);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const areaClean = area.trim();
    const commentClean = comment.trim();
    if (!areaClean) {
      setSubmitMessage("Please enter a road/area name.");
      return;
    }

    const next: CommunityReport = {
      id: `rp-local-${Date.now()}`,
      locationId,
      area: areaClean,
      severity,
      depthEstimateCm: estimateDepthCm(severity),
      note:
        commentClean ||
        `Community report (${severity}): observed water conditions in the area.`,
      createdAtISO: new Date().toISOString(),
      verification: "unverified",
      photoLabel: photoFile ? photoFile.name : "photo",
    };

    setReports((prev) => [next, ...prev]);
    setPhotoFile(null);
    setArea("");
    setSeverity("Medium");
    setComment("");
    setSubmitMessage("Thanks! Your report is received. We will review within 24 hours.");
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <SectionHeader
          title="Community reports"
          subtitle={selectedLocation ? `Submitted by neighbors in ${selectedLocation.nameTh}` : "Flood reports"}
        />

        <Card className="overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-extrabold">Submit Report</CardTitle>
            <CardDescription className="max-w-[34ch]">
              Help others by sharing what you see.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <form className="space-y-4" onSubmit={onSubmit}>
              <div className="space-y-2">
                <Label htmlFor="photo" className="text-slate-300">Upload photo</Label>
                <div className="flex items-center gap-3">
                  <label
                    className={cn(
                      "flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10"
                    )}
                  >
                    <Upload className="h-4 w-4 text-teal-400" aria-hidden="true" />
                    <span>{photoFile ? "Change photo" : "Choose photo"}</span>
                    <input
                      id="photo"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        setPhotoFile(f);
                      }}
                    />
                  </label>
                  <Badge variant="neutral" className="whitespace-nowrap">
                    {photoFile ? photoFile.name.slice(0, 18) + (photoFile.name.length > 18 ? "…" : "") : "No file"}
                  </Badge>
                </div>
                {photoPreviewUrl ? (
                  <div className="mt-2 overflow-hidden rounded-2xl ring-1 ring-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoPreviewUrl} alt="Uploaded preview" className="h-28 w-full object-cover" />
                  </div>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <select
                    id="location"
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-slate-800/80 px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                    aria-label="Choose location"
                  >
                    {thaiLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nameTh} ({l.province})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="severity">Severity</Label>
                  <select
                    id="severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as AlertSeverity)}
                    className="h-11 w-full rounded-xl border border-white/10 bg-slate-800/80 px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                    aria-label="Choose severity"
                  >
                    {severityOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <div className="text-xs font-semibold text-slate-400">{severityHint(severity)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Road/Area name</Label>
                <Input
                  id="area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g., Rama IX access road, Soi 7 market lane…"
                  aria-label="Road or area name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Optional comment</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell others what you observed (how quickly water rose, visibility, hazards)."
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-600" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-400">
                    Estimated depth: ~{estimateDepthCm(severity)} cm
                  </span>
                </div>
                <Button type="submit" className="rounded-xl px-5" variant="default">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit report
                </Button>
              </div>

              {submitMessage ? (
                <div
                  className="rounded-xl bg-teal-500/20 px-4 py-3 text-sm font-semibold text-teal-200 ring-1 ring-teal-400/30"
                  role="status"
                >
                  {submitMessage}
                </div>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <SectionHeader
          title="Recent submissions"
          subtitle="Newest reports appear first."
          className="mb-0"
        />

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : visibleReports.length === 0 ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-extrabold">No reports yet</CardTitle>
              <CardDescription>Be the first to share what you see in your area.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="space-y-3">
            {visibleReports.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

