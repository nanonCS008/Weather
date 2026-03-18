"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LocationContext } from "@/lib/locationContext";
import { mockAlerts } from "@/data/mockAlerts";
import { mockReports } from "@/data/mockReports";
import { mockRiskStatusByLocationId } from "@/data/mockRiskStatus";
import { dataSources } from "@/data/mockDataSources";
import { recommendedActionsByRiskLevel } from "@/data/mockRecommendedActions";
import { emergencyContacts } from "@/data/mockEmergencyContacts";
import { RiskStatusCard } from "@/components/RiskStatusCard";
import { ActionChecklist } from "@/components/ActionChecklist";
import { ReportCard } from "@/components/ReportCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Skeleton } from "@/components/Skeleton";
import { EmergencyContactsCard } from "@/components/EmergencyContactsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Droplets, AlertTriangle, CloudRain, Waves, Users, MapPin, MessageSquare } from "lucide-react";

function DataSourcesCard() {
  function iconFor(id: string) {
    switch (id) {
      case "ds-rain":
        return <CloudRain className="h-4 w-4 text-teal-400" aria-hidden="true" />;
      case "ds-sensors":
        return <Waves className="h-4 w-4 text-teal-400" aria-hidden="true" />;
      case "ds-reports":
        return <Users className="h-4 w-4 text-teal-400" aria-hidden="true" />;
      default:
        return <Droplets className="h-4 w-4 text-teal-400" aria-hidden="true" />;
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-extrabold">Trusted signals</CardTitle>
        <CardDescription className="max-w-[32ch]">
          Signals combine rainfall, water sensors, and community reports.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid gap-3 sm:grid-cols-3">
          {dataSources.map((ds) => (
            <div key={ds.id} className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{ds.label}</div>
                {iconFor(ds.id)}
              </div>
              <div className="mt-1 text-sm font-semibold text-white/90">{ds.detail}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const locationCtx = useContext(LocationContext);
  const selectedLocation = locationCtx?.selectedLocation;
  const selectedLocationId = locationCtx?.selectedLocationId ?? "bangkok";

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const start = window.setTimeout(() => setIsLoading(true), 0);
    const t = window.setTimeout(() => setIsLoading(false), 650);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(t);
    };
  }, [selectedLocationId]);

  const riskStatus = mockRiskStatusByLocationId[selectedLocationId] ?? mockRiskStatusByLocationId.bangkok;
  const actions = recommendedActionsByRiskLevel[riskStatus.level];

  const latestReports = useMemo(() => {
    return mockReports
      .filter((r) => r.locationId === selectedLocationId)
      .sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime())
      .slice(0, 3);
  }, [selectedLocationId]);

  const activeAlertsCount = mockAlerts.filter((a) => a.locationId === selectedLocationId && a.status === "active").length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-6 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="relative">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            See flood risk before it reaches your street.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
            Real-time alerts, community reports, and preparedness guidance for Thailand.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild className="rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-900 font-semibold">
              <Link href="/map">
                <MapPin className="h-4 w-4" />
                View live risk
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10">
              <Link href="/reports">
                <MessageSquare className="h-4 w-4" />
                Report flooding
              </Link>
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">Real-time alerts</span>
            <span className="inline-flex items-center gap-1.5">Community reports</span>
            <span className="inline-flex items-center gap-1.5">Preparedness guidance</span>
          </div>
        </div>
      </section>

      {/* Your area */}
      <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-4 backdrop-blur">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Your area</div>
            <div className="mt-1 text-lg font-extrabold text-white">{selectedLocation?.nameTh ?? "กรุงเทพมหานคร"}</div>
            <div className="mt-1 text-sm font-semibold text-slate-300">
              {activeAlertsCount > 0 ? (
                <span className="inline-flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  {activeAlertsCount} active alert{activeAlertsCount === 1 ? "" : "s"} nearby
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-teal-400" aria-hidden="true" />
                  All clear for now
                </span>
              )}
            </div>
          </div>
          <Badge variant="neutral" className="ring-1 ring-teal-400/30 bg-teal-500/20 text-teal-200">Live</Badge>
        </div>
      </div>

      {isLoading ? (
        <>
          <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-4 backdrop-blur">
            <Skeleton className="h-24 w-full rounded-xl bg-white/10" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-20 w-full rounded-xl bg-white/10" />
              <Skeleton className="h-20 w-full rounded-xl bg-white/10" />
              <Skeleton className="h-20 w-full rounded-xl bg-white/10" />
            </div>
          </div>
          <Skeleton className="h-64 w-full rounded-2xl bg-white/10" />
        </>
      ) : (
        <RiskStatusCard riskStatus={riskStatus} />
      )}

      <ActionChecklist actions={actions} title="Do this now" />

      <DataSourcesCard />

      <section className="space-y-3">
        <SectionHeader
          title="Latest community reports"
          subtitle="What neighbors are seeing nearby."
        />
        {latestReports.length === 0 ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-extrabold">No reports yet</CardTitle>
              <CardDescription>Be the first to submit a report if you notice flooding.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="space-y-3">
            {latestReports.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        )}
      </section>

      <EmergencyContactsCard contacts={emergencyContacts} />
    </div>
  );
}
