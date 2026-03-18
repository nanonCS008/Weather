"use client";

import React, { useContext, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import L from "leaflet";
import { MapContainer, TileLayer, Circle, CircleMarker, Marker, Popup, useMap } from "react-leaflet";
import { motion } from "framer-motion";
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
    const bounds = locationBounds(location);
    map.fitBounds(bounds, { padding: [24, 24], animate: true, maxZoom: location.geo.cityZoom });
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

  useEffect(() => {
    applyLeafletIconFix();
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    setIsPanelOpen(true);
  }, [selectedItem]);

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
      <GlassPanel className="h-[56vh] min-h-[380px] animate-pulse">
        <div className="p-4 text-sm font-semibold text-white/70">Loading map...</div>
      </GlassPanel>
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

  const [pulseTick, setPulseTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setPulseTick((p) => (p + 1) % 1000), 1200);
    return () => window.clearInterval(t);
  }, []);

  const pulseScale = 1 + (pulseTick % 2 ? 0.18 : 0.05);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 z-[0] overflow-hidden rounded-3xl">
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.25),transparent_60%)] blur-[1px]" />
      </div>

      <div className="absolute left-3 top-3 z-[500] right-3">
        <div className="flex flex-col gap-2">
          <GlassPanel className="p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wide text-white/60">Live status</div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{
                      background: `linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02)), radial-gradient(circle at 30% 20%, ${riskColor(
                        riskStatus.level
                      )}, rgba(0,0,0,0))`,
                    }}
                  >
                    <span className="text-[11px] font-extrabold">{riskStatus.level.toUpperCase()}</span>
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold text-white">{riskStatus.title}</div>
                    <div className="mt-0.5 text-xs text-white/70">
                      Updated {new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
                        -Math.round((Date.now() - new Date(riskStatus.lastUpdatedISO).getTime()) / 60000),
                        "minute"
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="hidden sm:block">
                <MapLegend />
              </div>
            </div>

            <div className="mt-3">
              <MapFilterBar layers={layers} onToggle={onToggleLayer} />
            </div>
          </GlassPanel>
        </div>
      </div>

      <MapContainer
        center={[13.7, 100.99]}
        zoom={5.5}
        className="relative z-[100] h-[62vh] min-h-[420px] w-full overflow-hidden rounded-3xl"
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

      {/* Desktop side panel */}
      <div className="pointer-events-none hidden sm:block">
        <div className="absolute right-3 bottom-3 z-[600] w-[360px]">
          <div className="pointer-events-auto">
            <GlassPanel className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-white/60">
                    {selectedItem ? "Selected signal" : "Map hints"}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-white">
                    {selectedItem ? "Details" : "Tap markers for guidance"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPanelOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
                >
                  Close
                </button>
              </div>

              <div className="mt-3">
                {!isPanelOpen || !selectedItem ? (
                  <div className="space-y-2">
                    <div className="text-sm font-semibold text-white/90">Your next steps</div>
                    <div className="text-xs text-white/70">
                      Risk: <span className="font-bold text-white">{riskStatus.level}</span>. {recommendedActionSummary}
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-white/75">
                      The map layers (Sensors, Reports, Risk Zones, Alerts) update instantly using the filter chips.
                    </div>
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
                  <div className="text-xs text-white/70">Select a marker to view details.</div>
                )}
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet */}
      <div className="sm:hidden">
        <motion.div
          initial={false}
          animate={{ y: isPanelOpen && selectedItem ? 0 : 240 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="fixed left-0 right-0 bottom-0 z-[700] px-3 pb-3"
        >
          <GlassPanel className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-white/60">
                  {selectedItem ? "Selected signal" : "Map layers"}
                </div>
                <div className="mt-1 text-sm font-extrabold text-white">
                  {selectedItem ? "Details" : "Tap any marker"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="mt-3">
              {!selectedItem ? (
                <div className="text-xs text-white/70">
                  Filters affect which layers you see. Risk: <span className="font-bold text-white">{riskStatus.level}</span>.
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
                <div className="text-xs font-bold uppercase tracking-wide text-white/60">Recent reports</div>
                <div className="mt-2 space-y-2 max-h-[170px] overflow-auto pr-1">
                  {locationReports.slice(0, 4).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-left"
                      onClick={() => {
                        setSelectedItem({ kind: "report", reportId: r.id });
                        setIsPanelOpen(true);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-sm font-extrabold text-white/90">{r.area}</div>
                        <div className="text-[11px] font-bold text-white/60">
                          {typeof r.depthEstimateCm === "number" ? `~${r.depthEstimateCm}cm` : "Depth?"}
                        </div>
                      </div>
                      <div className="mt-1 text-[11px] text-white/70">
                        {r.verification === "verified" ? "Verified" : "Unverified"} • {new Date(r.createdAtISO).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </button>
                  ))}
                  {locationReports.length === 0 ? (
                    <div className="text-xs text-white/70">No reports in this area yet.</div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </GlassPanel>
        </motion.div>

        {/* Hint chip */}
        {!isPanelOpen ? (
          <div className="fixed left-3 right-3 bottom-[170px] z-[699] pointer-events-none">
            <div className="pointer-events-auto inline-flex w-full justify-center">
              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-white/70">
                Tap a sensor / report / risk zone marker
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Recent alert drawer (desktop/mobile) */}
      {layers.alerts ? (
        <div className="absolute left-3 bottom-3 z-[650] sm:hidden">
          <button
            type="button"
            onClick={() => setAlertDrawerOpen((s) => !s)}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-white/60">Recent alerts</div>
                <div className="mt-1 text-sm font-extrabold text-white">
                  {activeAlerts.length > 0 ? `${activeAlerts.length} active` : "No active alerts"}
                </div>
              </div>
              <div className="text-white/60 text-xs font-bold">{isAlertDrawerOpen ? "—" : "+"}</div>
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
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-left"
                      onClick={() => {
                        setSelectedItem({ kind: "alert", alertId: a.id });
                        setIsPanelOpen(true);
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-sm font-extrabold text-white/90">{a.title}</div>
                        <div className="text-[11px] font-bold text-white/60">{a.severity}</div>
                      </div>
                      <div className="mt-1 text-[11px] text-white/70">{a.area}</div>
                    </button>
                  ))}
                  {activeAlerts.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs text-white/70">
                      Conditions look calm. Still report anything unusual.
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

