"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import { LocationContext } from "@/lib/locationContext";
import { mockAlerts } from "@/data/mockAlerts";
import type { Alert, AlertFilter, DeliveryMethod } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCard } from "@/components/AlertCard";
import { SectionHeader } from "@/components/SectionHeader";
import { Skeleton } from "@/components/Skeleton";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Phone, MessageCircle, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const deliveryMethodOptions: Array<{ id: "all" | DeliveryMethod; label: string; icon: React.ReactNode }> = [
  { id: "all", label: "All delivery", icon: <Sparkles className="h-4 w-4" aria-hidden="true" /> },
  { id: "push", label: "Push", icon: <Send className="h-4 w-4" aria-hidden="true" /> },
  { id: "line", label: "LINE", icon: <MessageCircle className="h-4 w-4" aria-hidden="true" /> },
  { id: "sms", label: "SMS", icon: <Phone className="h-4 w-4" aria-hidden="true" /> },
];

function DeliveryMethodChips({
  value,
  onChange,
}: {
  value: "all" | DeliveryMethod;
  onChange: (v: "all" | DeliveryMethod) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {deliveryMethodOptions.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
              active
                ? "border-teal-400/40 bg-teal-500/20 text-teal-200"
                : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
            )}
            aria-pressed={active}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function AlertsPage() {
  const locationCtx = useContext(LocationContext);
  const selectedLocation = locationCtx?.selectedLocation;
  const selectedLocationId = locationCtx?.selectedLocationId ?? "bangkok";

  const [tab, setTab] = useState<AlertFilter>("active");
  const [deliveryMethod, setDeliveryMethod] = useState<"all" | DeliveryMethod>("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const start = window.setTimeout(() => setIsLoading(true), 0);
    const t = window.setTimeout(() => setIsLoading(false), 400);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(t);
    };
  }, [selectedLocationId, tab, deliveryMethod]);

  const filteredAlerts = useMemo(() => {
    return mockAlerts
      .filter((a) => a.locationId === selectedLocationId)
      .filter((a) => {
        if (tab === "all") return true;
        if (tab === "active") return a.status === "active";
        if (tab === "resolved") return a.status === "resolved";
        if (tab === "severe") return a.severity === "Severe" || a.severity === "High";
        return true;
      })
      .filter((a) => {
        if (deliveryMethod === "all") return true;
        return a.deliveryMethods.includes(deliveryMethod);
      })
      .sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime());
  }, [deliveryMethod, selectedLocationId, tab]);

  const title = useMemo(() => {
    if (tab === "active") return "Active alerts";
    if (tab === "severe") return "Severe alerts";
    if (tab === "resolved") return "Resolved alerts";
    return "All alerts";
  }, [tab]);

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <SectionHeader
          title={title}
          subtitle={selectedLocation ? `For ${selectedLocation.nameTh}` : "Flood alerts"}
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as AlertFilter)}>
          <TabsList className="w-full justify-between">
            <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
            <TabsTrigger value="active" className="flex-1">Active</TabsTrigger>
            <TabsTrigger value="severe" className="flex-1">Severe</TabsTrigger>
            <TabsTrigger value="resolved" className="flex-1">Resolved</TabsTrigger>
          </TabsList>
          <TabsContent value={tab} />
        </Tabs>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Delivery methods</div>
          <DeliveryMethodChips value={deliveryMethod} onChange={setDeliveryMethod} />
        </div>
      </section>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : filteredAlerts.length === 0 ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-extrabold">No alerts found</CardTitle>
            <CardDescription>Try a different filter or delivery method.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((a: Alert) => (
            <AlertCard key={a.id} alert={a} locationLabel={selectedLocation?.name ?? undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

