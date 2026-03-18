import type { Location } from "@/lib/types";

export function gridPercentToLatLng(location: Location, left: number, top: number) {
  // top=0 should map to "north" (higher latitude), so we invert Y.
  const lat = location.geo.centerLat + ((50 - top) / 100) * location.geo.gridLatSpan;
  const lng = location.geo.centerLng + ((left - 50) / 100) * location.geo.gridLngSpan;
  return { lat, lng };
}

export function zoneToRadiusMeters(location: Location, zone: { width: number; height: number }) {
  // Approx: 1 deg latitude ~ 111.32km.
  const metersPerDegLat = 111_320;
  const latMeters = (location.geo.gridLatSpan / 100) * metersPerDegLat;

  // Longitude shrinks with latitude.
  const latRad = (location.geo.centerLat * Math.PI) / 180;
  const metersPerDegLng = metersPerDegLat * Math.cos(latRad);
  const lngMeters = (location.geo.gridLngSpan / 100) * metersPerDegLng;

  const spanMeters = Math.max(latMeters * zone.height, lngMeters * zone.width);
  return Math.max(120, spanMeters / 2);
}

export function locationBounds(location: Location): [[number, number], [number, number]] {
  const halfLat = location.geo.gridLatSpan / 2;
  const halfLng = location.geo.gridLngSpan / 2;
  return [
    [location.geo.centerLat - halfLat, location.geo.centerLng - halfLng],
    [location.geo.centerLat + halfLat, location.geo.centerLng + halfLng],
  ];
}

