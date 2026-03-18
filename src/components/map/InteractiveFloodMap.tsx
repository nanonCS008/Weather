"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Circle, CircleMarker, Marker, Popup, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { LocationContext } from "@/lib/locationContext";
import type { Alert, CommunityReport, Location, RiskLevel, SensorKind } from "@/lib/types";
import { mockAlerts } from "@/data/mockAlerts";
import { mockRiskStatusByLocationId } from "@/data/mockRiskStatus";
import { mockSensorReadingsById } from "@/data/mockSensorReadings";
import type { SensorReading } from "@/data/mockSensorReadings";
import { useCommunityReports } from "@/hooks/useCommunityReports";
import { useIsMobile } from "@/hooks/useIsMobile";
import { gridPercentToLatLng, locationBounds, zoneToRadiusMeters } from "@/lib/geo";
import { recommendedActionsByRiskLevel } from "@/data/mockRecommendedActions";
import type { MapLayerKey } from "./MapFilterBar";
import { MapFilterBar } from "./MapFilterBar";
import { MapLegend } from "./MapLegend";
import { GlassPanel } from "@/components/GlassPanel";
import { SensorPopupCard } from "./SensorPopupCard";
import { ReportPopupCard } from "./ReportPopupCard";
import { RiskZonePopupCard } from "./RiskZonePopupCard";

function riskColor(risk: RiskLevel) {
  switch (risk) {
    case "safe":
      return "#34d399";
    case "watch":
      return "#fbbf24";
    case "warning":
      return "#fb923c";
    case "danger":
      return "#f87171";
  }
}

function sensorColors(kind: SensorKind) {
  // Keep sensor styling consistent with “rain vs water” meaning.
  return kind === "rainfall"
    ? { stroke: "#2dd4bf", fill: "rgba(45,212,191,0.16)" }
    : { stroke: "#22d3ee", fill: "rgba(34,211,238,0.16)" };
}

function applyLeafletIconFix() {
  const anyL = L as any;
  if (anyL?.Icon?.Default?.prototype?._getIconUrl) {
    delete anyL.Icon.Default.prototype._getIconUrl;
  }
  anyL.Icon.Default.mergeOptions({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

function LocationFitter({ location }: { location: Location }) {
  const map = useMap();

  useEffect(() => {
    try {
      const bounds = locationBounds(location);
      map.fitBounds(bounds, { padding: [24, 24], animate: true, maxZoom: location.geo.cityZoom });
    } catch {
      // Map may not be ready yet
    }
  }, [location, map]);

  return null;
}

type SelectedItem =
  | { kind: "sensor"; sensorId: string }
  | { kind: "report"; reportId: string }
  | { kind: "zone"; zoneId: string }
  | { kind: "alert"; alertId: string }
  | null;

export function InteractiveFloodMap() {
  const locationCtx = useContext(LocationContext);
  const selectedLocation = locationCtx?.selectedLocation;
  const selectedLocationId = locationCtx?.selectedLocationId ?? "bangkok";
  const setSelectedLocationId = locationCtx?.setSelectedLocationId;

  const isMobile = useIsMobile(640);
  const { reports: communityReports } = useCommunityReports();

  const riskStatus = mockRiskStatusByLocationId[selectedLocationId] ?? mockRiskStatusByLocationId.bangkok;
  const locationReports = useMemo(() => {
    return communityReports
      .filter((r) => r.locationId === selectedLocationId)
      .sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime());
  }, [communityReports, selectedLocationId]);

  const locationAlerts = useMemo(() => {
    return mockAlerts
      .filter((a) => a.locationId === selectedLocationId)
      .sort((a, b) => new Date(b.createdAtISO).getTime() - new Date(a.createdAtISO).getTime());
  }, [selectedLocationId]);

  const [layers, setLayers] = useState<Record<MapLayerKey, boolean>>({
    sensors: true,
    reports: true,
    zones: true,
    alerts: true,
  });

  const [selectedItem, setSelectedItem] = useState<SelectedItem>(null);
  const [isAlertDrawerOpen, setAlertDrawerOpen] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    setMapReady(true);
  }, []);

  useEffect(() => {
    if (!mapReady) return;
    applyLeafletIconFix();
  }, [mapReady]);

  useEffect(() => {
    if (!selectedItem) return;
    setIsPanelOpen(true);
  }, [selectedItem]);

  const [pulseTick, setPulseTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setPulseTick((p) => (p + 1) % 1000), 1200);
    return () => window.clearInterval(t);
  }, []);

  const recommendedActionSummary = recommendedActionsByRiskLevel[riskStatus.level]?.[0] ?? "Stay alert and follow local guidance.";

  const onToggleLayer = (key: MapLayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sensors = selectedLocation?.map.sensorPoints ?? [];
  const zones = selectedLocation?.map.riskZones ?? [];

  const selectedSensor = useMemo(() => {
    if (!selectedItem || selectedItem.kind !== "sensor") return null;
    return mockSensorReadingsById[selectedItem.sensorId] ?? null;
  }, [selectedItem]);

  const selectedReport = useMemo(() => {
    if (!selectedItem || selectedItem.kind !== "report") return null;
    return communityReports.find((r) => r.id === selectedItem.reportId) ?? null;
  }, [communityReports, selectedItem]);

  const selectedZone = useMemo(() => {
    if (!selectedItem || selectedItem.kind !== "zone") return null;
    return zones.find((z) => z.id === selectedItem.zoneId) ?? null;
  }, [selectedItem, zones]);

  const selectedAlert = useMemo(() => {
    if (!selectedItem || selectedItem.kind !== "alert") return null;
    return locationAlerts.find((a) => a.id === selectedItem.alertId) ?? null;
  }, [locationAlerts, selectedItem]);

  // Map pins:
  const sensorMarkers = useMemo(() => {
    if (!selectedLocation) return [];
    return sensors
      .map((s) => {
        const pos = gridPercentToLatLng(selectedLocation, s.left, s.top);
        const reading = mockSensorReadingsById[s.id];
        return { sensor: s, pos, reading };
      })
      .filter((x) => x.reading);
  }, [sensors, selectedLocation]);

  const reportMarkers = useMemo(() => {
    if (!selectedLocation) return [];
    const pins = selectedLocation.map.reportPins;
    return locationReports.map((r, idx) => {
      const pin = pins[idx] ?? pins[idx % Math.max(1, pins.length)];
      const pos = pin ? gridPercentToLatLng(selectedLocation, pin.left, pin.top) : null;
      return { report: r, pos };
    }).filter((x) => x.pos);
  }, [locationReports, selectedLocation]);

  const zoneMarkers = useMemo(() => {
    if (!selectedLocation) return [];
    return zones.map((z) => {
      const centerLeft = z.left + z.width / 2;
      const centerTop = z.top + z.height / 2;
      const pos = gridPercentToLatLng(selectedLocation, centerLeft, centerTop);
      const radius = zoneToRadiusMeters(selectedLocation, z);
      return { zone: z, pos, radius };
    });
  }, [selectedLocation, zones]);

  const activeAlerts = locationAlerts.filter((a) => a.status === "active");

  const alertMarkers = useMemo(() => {
    if (!selectedLocation) return [];
    const pins = selectedLocation.map.reportPins;
    return activeAlerts.map((a, idx) => {
      const pin = pins[idx] ?? pins[idx % Math.max(1, pins.length)];
      const pos = pin ? gridPercentToLatLng(selectedLocation, pin.left, pin.top) : null;
      return { alert: a, pos };
    }).filter((x) => x.pos);
  }, [activeAlerts, selectedLocation]);

  if (!selectedLocation || !locationCtx) {
    return (
      <GlassPanel className="flex h-[62vh] min-h-[420px] items-center justify-center">
        <div className="p-4 text-sm font-semibold text-white/70">Loading map…</div>
      </GlassPanel>
    );
  }

  if (!mapReady) {
    return (
      <div
        className="flex h-[62vh] min-h-[420px] w-full items-center justify-center rounded-3xl border border-white/10 bg-slate-900/40"
        style={{ minHeight: 420 }}
      >
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-teal-400/30 border-t-teal-400" />
          <p className="mt-3 text-sm font-semibold text-white/80">Loading map…</p>
        </div>
      </div>
    );
  }

  const mapCityMarkers = locationCtx.locations.map((loc) => {
    const status = mockRiskStatusByLocationId[loc.id] ?? mockRiskStatusByLocationId.bangkok;
    const clr = riskColor(status.level);
    return (
      <CircleMarker
        key={loc.id}
        center={[loc.geo.centerLat, loc.geo.centerLng]}
        radius={status.level === "danger" ? 12 : status.level === "warning" ? 10 : status.level === "watch" ? 8 : 7}
        pathOptions={{
          color: clr,
          weight: 2,
          fillColor: clr,
          fillOpacity: 0.18,
        }}
        eventHandlers={{
          click: () => {
            setSelectedItem({ kind: "zone", zoneId: "__city__" });
            setSelectedLocationId?.(loc.id);
          },
        }}
      >
        <Popup>
          <div className="min-w-[240px] text-sm">
            <div className="text-xs font-bold uppercase tracking-wide text-white/70">City risk</div>
            <div className="mt-1 font-extrabold text-white">{loc.nameTh}</div>
            <div className="mt-2 text-white/90">
              Risk: <span className="font-extrabold text-white">{status.title}</span>
            </div>
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="text-xs font-bold uppercase tracking-wide text-white/70">Recommended now</div>
              <div className="mt-1 text-sm font-semibold text-white/90">
                {recommendedActionsByRiskLevel[status.level]?.[0] ?? "Stay alert."}
              </div>
            </div>
          </div>
        </Popup>
      </CircleMarker>
    );
  });

  const pulseScale = 1 + (pulseTick % 2 ? 0.18 : 0.05);

  const mapHeight = "62vh";
  const mapMinHeight = 420;

  return (
    <div className="relative w-full" style={{ minHeight: mapMinHeight }}>
      <div className="pointer-events-none absolute inset-0 z-[0] overflow-hidden rounded-3xl">
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.25),transparent_60%)] blur-[1px]" />
      </div>

      {/* Compact top bar: one row, map stays visible */}
      <div className="absolute left-3 top-3 right-3 z-[500] flex items-center justify-between gap-2">
        <div className="flex min-w-0 max-w-[280px] shrink-0 items-center gap-2.5 rounded-xl border border-slate-600/50 bg-slate-900/95 px-2.5 py-2 shadow-xl backdrop-blur">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold text-white shadow-inner"
            style={{
              backgroundColor: riskColor(riskStatus.level),
              color: "white",
            }}
          >
            {riskStatus.level.toUpperCase().slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="truncate text-sm font-bold leading-tight text-white">{riskStatus.title}</div>
            <div className="truncate text-[11px] font-medium leading-tight text-slate-300">
              {new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
                -Math.round((Date.now() - new Date(riskStatus.lastUpdatedISO).getTime()) / 60000),
                "minute"
              )}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-600/50 bg-slate-900/95 px-2 py-2 shadow-xl backdrop-blur">
          <MapFilterBar layers={layers} onToggle={onToggleLayer} />
        </div>
        {/* Tips / Legend toggle - only when side panel is closed */}
        {(!isPanelOpen || !selectedItem) && (
          <button
            type="button"
            onClick={() => setIsPanelOpen(true)}
            className="hidden shrink-0 rounded-xl border border-slate-600/50 bg-slate-900/95 p-2.5 text-slate-200 shadow-xl backdrop-blur hover:bg-slate-800/95 hover:text-white sm:flex sm:items-center sm:justify-center"
            aria-label="Show legend and tips"
          >
            <HelpCircle className="h-5 w-5" />
          </button>
        )}
      </div>

      <div
        className="relative z-[100] w-full overflow-hidden rounded-3xl"
        style={{ height: mapHeight, minHeight: mapMinHeight }}
      >
        <MapContainer
          center={[13.7, 100.99]}
          zoom={5.5}
          className="relative z-[100] h-full w-full rounded-3xl"
          style={{ height: "100%", minHeight: mapMinHeight }}
          scrollWheelZoom={true}
          zoomControl={false}
        >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[150]"
        />

        <LocationFitter location={selectedLocation} />

        {layers.zones ? mapCityMarkers : null}

        {/* Risk zones */}
        {layers.zones
          ? zoneMarkers.map(({ zone, pos, radius }) => {
              const clr = riskColor(zone.riskLevel);
              const baseOpacity = zone.riskLevel === "danger" ? 0.18 : zone.riskLevel === "warning" ? 0.16 : 0.12;
              return (
                <React.Fragment key={zone.id}>
                  <Circle
                    center={pos ? [pos.lat, pos.lng] : ([0, 0] as any)}
                    radius={radius}
                    pathOptions={{
                      color: clr,
                      weight: 2,
                      fillColor: clr,
                      fillOpacity: baseOpacity,
                    }}
                    eventHandlers={{
                      click: () => setSelectedItem({ kind: "zone", zoneId: zone.id }),
                    }}
                  >
                    <Popup>
                      <RiskZonePopupCard
                        zoneName={zone.name}
                        riskLevel={zone.riskLevel}
                        depthRangeCm={zone.depthRangeCm}
                        lastUpdatedISO={riskStatus.lastUpdatedISO}
                        recommendedAction={recommendedActionSummary}
                      />
                    </Popup>
                  </Circle>

                  {/* Pulse ring (pixel radius for visibility) */}
                  <CircleMarker
                    center={pos ? [pos.lat, pos.lng] : ([0, 0] as any)}
                    radius={14 * pulseScale}
                    pathOptions={{
                      color: clr,
                      weight: 2,
                      fillOpacity: 0,
                      opacity: 0.5,
                    }}
                    eventHandlers={{
                      click: () => setSelectedItem({ kind: "zone", zoneId: zone.id }),
                    }}
                  />
                </React.Fragment>
              );
            })
          : null}

        {/* Sensors */}
        {layers.sensors
          ? sensorMarkers.map(({ sensor, pos, reading }) => {
              const { stroke, fill } = sensorColors(sensor.kind);
              const r = sensor.kind === "rainfall" ? 7 : 8;
              return (
                <CircleMarker
                  key={sensor.id}
                  center={[pos.lat, pos.lng]}
                  radius={r}
                  pathOptions={{
                    color: stroke,
                    weight: 2,
                    fillColor: stroke,
                    fillOpacity: 0.22,
                  }}
                  eventHandlers={{
                    click: () => setSelectedItem({ kind: "sensor", sensorId: sensor.id }),
                  }}
                >
                  <Popup>
                    <SensorPopupCard
                      locationName={selectedLocation.nameTh}
                      riskLevel={riskStatus.level}
                      reading={reading as SensorReading}
                      recommendedAction={recommendedActionSummary}
                    />
                  </Popup>
                </CircleMarker>
              );
            })
          : null}

        {/* Reports */}
        {layers.reports
          ? reportMarkers.map(({ report, pos }, idx) => {
              const clr = report.verification === "verified" ? "#34d399" : "#fbbf24";
              const html = `
                <div style="
                  width: 28px; height: 28px; border-radius: 9999px;
                  background: radial-gradient(circle at 30% 25%, rgba(255,255,255,0.25), rgba(0,0,0,0) 55%),
                               rgba(0,0,0,0.35);
                  border: 1px solid rgba(255,255,255,0.18);
                  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
                  display:flex; align-items:center; justify-content:center;
                ">
                  <span style="color:${clr}; font-size:14px; font-weight:900; line-height:1;">!</span>
                </div>
              `;
              const divIcon = L.divIcon({
                className: "ff-report-div-icon",
                html,
                iconSize: [28, 28],
                iconAnchor: [14, 14],
              });

              return (
                <Marker
                  key={report.id}
                  position={[pos!.lat, pos!.lng]}
                  icon={divIcon}
                  eventHandlers={{
                    click: () => setSelectedItem({ kind: "report", reportId: report.id }),
                  }}
                >
                  <Popup>
                    <ReportPopupCard
                      locationName={selectedLocation.nameTh}
                      riskLevel={riskStatus.level}
                      report={report}
                      recommendedAction={recommendedActionSummary}
                    />
                  </Popup>
                </Marker>
              );
            })
          : null}

        {/* Alerts (active) */}
        {layers.alerts
          ? alertMarkers.map(({ alert, pos }) => {
              const clr = riskColor(alert.severity === "Severe" ? "danger" : alert.severity === "High" ? "warning" : "watch");
              const html = `
                <div style="
                  width: 30px; height: 30px; border-radius: 9999px;
                  background: radial-gradient(circle at 30% 25%, rgba(255,255,255,0.25), rgba(0,0,0,0) 55%),
                               rgba(0,0,0,0.35);
                  border: 1px solid rgba(255,255,255,0.18);
                  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
                  display:flex; align-items:center; justify-content:center;
                ">
                  <span style="color:${clr}; font-size:14px; font-weight:900; line-height:1;">▲</span>
                </div>
              `;
              const divIcon = L.divIcon({
                className: "ff-alert-div-icon",
                html,
                iconSize: [30, 30],
                iconAnchor: [15, 15],
              });

              return (
                <Marker
                  key={alert.id}
                  position={[pos!.lat, pos!.lng]}
                  icon={divIcon}
                  eventHandlers={{
                    click: () => setSelectedItem({ kind: "alert", alertId: alert.id }),
                  }}
                >
                  <Popup>
                    <div className="min-w-[240px] text-sm">
                      <div className="text-xs font-bold uppercase tracking-wide text-white/70">Active alert</div>
                      <div className="mt-1 truncate font-extrabold text-white">{alert.title}</div>
                      <div className="mt-2 text-white/90">
                        <span className="text-white/70">Area:</span> <span className="font-semibold text-white">{alert.area}</span>
                      </div>
                      <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="text-xs font-bold uppercase tracking-wide text-white/70">Suggested action</div>
                        <div className="mt-1 text-sm font-semibold text-white/90">{alert.suggestedAction}</div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })
          : null}

        {/* Zoom controls */}
        <div />
      </MapContainer>
      </div>

      {/* Desktop side panel - only when open or a marker is selected */}
      {(isPanelOpen || selectedItem) && (
      <div className="pointer-events-none hidden sm:block">
        <div className="absolute right-3 bottom-3 z-[600] w-[320px] max-w-[calc(100vw-2rem)]">
          <div className="pointer-events-auto rounded-2xl border border-slate-600/50 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  {selectedItem ? "Selected signal" : "Legend & tips"}
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {selectedItem ? "Details" : "Tap markers for guidance"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setIsPanelOpen(false); setSelectedItem(null); }}
                className="rounded-xl border border-slate-500/50 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700/80"
              >
                Close
              </button>
            </div>

            <div className="mt-3">
              {!selectedItem ? (
                <div className="space-y-3">
                  <MapLegend />
                  <div className="rounded-xl border border-slate-600/50 bg-slate-800/60 p-3">
                    <div className="text-xs font-bold text-slate-300">Your next steps</div>
                    <div className="mt-1 text-sm font-medium text-white">
                      Risk: <span className="font-bold">{riskStatus.level}</span>. {recommendedActionSummary}
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Toggle layers with the chips above. Tap any marker on the map for details.
                  </p>
                </div>
              ) : selectedItem.kind === "sensor" && selectedSensor ? (
                  <SensorPopupCard
                    locationName={selectedLocation.nameTh}
                    riskLevel={riskStatus.level}
                    reading={selectedSensor as SensorReading}
                    recommendedAction={recommendedActionSummary}
                  />
                ) : selectedItem.kind === "report" && selectedReport ? (
                  <ReportPopupCard
                    locationName={selectedLocation.nameTh}
                    riskLevel={riskStatus.level}
                    report={selectedReport}
                    recommendedAction={recommendedActionSummary}
                  />
                ) : selectedItem.kind === "zone" && selectedZone ? (
                  <RiskZonePopupCard
                    zoneName={selectedZone.name}
                    riskLevel={selectedZone.riskLevel}
                    depthRangeCm={selectedZone.depthRangeCm}
                    lastUpdatedISO={riskStatus.lastUpdatedISO}
                    recommendedAction={recommendedActionSummary}
                  />
                ) : selectedItem.kind === "alert" && selectedAlert ? (
                  <div className="min-w-[240px] text-sm">
                    <div className="text-xs font-bold uppercase tracking-wide text-white/70">Active alert</div>
                    <div className="mt-1 font-extrabold text-white">{selectedAlert.title}</div>
                    <div className="mt-2 text-white/90">
                      <span className="text-white/70">Area:</span>{" "}
                      <span className="font-semibold text-white">{selectedAlert.area}</span>
                    </div>
                    <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                      <div className="text-xs font-bold uppercase tracking-wide text-white/70">Suggested action</div>
                      <div className="mt-1 text-sm font-semibold text-white/90">{selectedAlert.suggestedAction}</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">Select a marker to view details.</div>
                )}
              </div>
          </div>
        </div>
      </div>
      )}

      {/* Mobile bottom sheet - compact, darker */}
      <div className="sm:hidden">
        <motion.div
          initial={false}
          animate={{ y: isPanelOpen && selectedItem ? 0 : 180 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="fixed left-0 right-0 bottom-0 z-[700] px-3 pb-3"
        >
          <div className="rounded-t-2xl border-t border-slate-600/50 bg-slate-900/98 p-4 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  {selectedItem ? "Selected signal" : "Details"}
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {selectedItem ? "Marker details" : "Tap a marker on the map"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setIsPanelOpen(false); setSelectedItem(null); }}
                className="rounded-xl border border-slate-500/50 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700/80"
              >
                Close
              </button>
            </div>

            <div className="mt-3">
              {!selectedItem ? (
                <div className="text-xs text-slate-400">
                  Risk: <span className="font-bold text-white">{riskStatus.level}</span>. Use filter chips above to toggle layers.
                </div>
              ) : selectedItem.kind === "sensor" && selectedSensor ? (
                <SensorPopupCard
                  locationName={selectedLocation.nameTh}
                  riskLevel={riskStatus.level}
                  reading={selectedSensor as SensorReading}
                  recommendedAction={recommendedActionSummary}
                />
              ) : selectedItem.kind === "report" && selectedReport ? (
                <ReportPopupCard
                  locationName={selectedLocation.nameTh}
                  riskLevel={riskStatus.level}
                  report={selectedReport}
                  recommendedAction={recommendedActionSummary}
                />
              ) : selectedItem.kind === "zone" && selectedZone ? (
                <RiskZonePopupCard
                  zoneName={selectedZone.name}
                  riskLevel={selectedZone.riskLevel}
                  depthRangeCm={selectedZone.depthRangeCm}
                  lastUpdatedISO={riskStatus.lastUpdatedISO}
                  recommendedAction={recommendedActionSummary}
                />
              ) : selectedItem.kind === "alert" && selectedAlert ? (
                <div className="min-w-[240px] text-sm">
                  <div className="text-xs font-bold uppercase tracking-wide text-white/70">Active alert</div>
                  <div className="mt-1 font-extrabold text-white">{selectedAlert.title}</div>
                  <div className="mt-2 text-white/90">
                    <span className="text-white/70">Area:</span>{" "}
                    <span className="font-semibold text-white">{selectedAlert.area}</span>
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <div className="text-xs font-bold uppercase tracking-wide text-white/70">Suggested action</div>
                    <div className="mt-1 text-sm font-semibold text-white/90">{selectedAlert.suggestedAction}</div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Recent reports quick list */}
            {layers.reports ? (
              <div className="mt-4">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Recent reports</div>
                <div className="mt-2 space-y-2 max-h-[170px] overflow-auto pr-1">
                  {locationReports.slice(0, 4).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="w-full rounded-xl border border-slate-600/50 bg-slate-800/60 px-3 py-2 text-left"
                      onClick={() => {
                        setSelectedItem({ kind: "report", reportId: r.id });
                        setIsPanelOpen(true);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-sm font-bold text-white">{r.area}</div>
                        <div className="text-[11px] font-medium text-slate-400">
                          {typeof r.depthEstimateCm === "number" ? `~${r.depthEstimateCm}cm` : "Depth?"}
                        </div>
                      </div>
                      <div className="mt-1 text-[11px] text-white/70">
                        {r.verification === "verified" ? "Verified" : "Unverified"} • {new Date(r.createdAtISO).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </button>
                  ))}
                  {locationReports.length === 0 ? (
                    <div className="text-xs text-slate-400">No reports in this area yet.</div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>

        {/* Hint chip - subtle, only when no selection */}
        {!selectedItem && (
          <div className="fixed left-4 right-4 bottom-24 z-[699] flex justify-center">
            <div className="rounded-full border border-slate-600/50 bg-slate-900/90 px-4 py-2 text-xs font-medium text-slate-300 shadow-lg backdrop-blur">
              Tap a marker for details
            </div>
          </div>
        )}
      </div>

      {/* Recent alert drawer (desktop/mobile) */}
      {layers.alerts ? (
        <div className="absolute left-3 bottom-3 z-[650] sm:hidden">
          <button
            type="button"
            onClick={() => setAlertDrawerOpen((s) => !s)}
            className="rounded-xl border border-slate-600/50 bg-slate-900/95 px-3 py-2 text-left shadow-xl backdrop-blur"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Alerts</div>
                <div className="text-sm font-bold text-white">
                  {activeAlerts.length > 0 ? `${activeAlerts.length} active` : "None"}
                </div>
              </div>
              <div className="text-slate-400 text-xs font-bold">{isAlertDrawerOpen ? "−" : "+"}</div>
            </div>
          </button>

          {isAlertDrawerOpen ? (
            <div className="mt-2 w-full">
              <div className="max-h-[220px] overflow-auto pr-1">
                <div className="space-y-2">
                  {activeAlerts.slice(0, 4).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className="w-full rounded-xl border border-slate-600/50 bg-slate-800/60 px-3 py-2 text-left"
                      onClick={() => {
                        setSelectedItem({ kind: "alert", alertId: a.id });
                        setIsPanelOpen(true);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-sm font-bold text-white">{a.title}</div>
                        <div className="text-[11px] font-medium text-slate-400">{a.severity}</div>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">{a.area}</div>
                    </button>
                  ))}
                  {activeAlerts.length === 0 ? (
                    <div className="rounded-xl border border-slate-600/50 bg-slate-800/60 px-3 py-3 text-xs text-slate-400">
                      Conditions look calm. Report anything unusual.
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

