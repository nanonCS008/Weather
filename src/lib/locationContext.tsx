"use client";

import React, { createContext, useEffect, useMemo, useState } from "react";
import type { Location } from "./types";
import { thaiLocations } from "@/data/thaiLocations";

type LocationContextValue = {
  locations: Location[];
  selectedLocationId: string;
  selectedLocation: Location;
  setSelectedLocationId: (id: string) => void;
};

export const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const locations = thaiLocations;

  const defaultId = locations[0]?.id ?? "bangkok";

  const [selectedLocationId, setSelectedLocationId] = useState<string>(defaultId);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("ff_locationId");
      if (stored && locations.some((l) => l.id === stored)) {
        // Use a microtask so the update happens outside the effect body.
        queueMicrotask(() => setSelectedLocationId(stored));
      }
    } catch {
      // Ignore storage errors in demo mode.
    }
  }, [locations]);

  useEffect(() => {
    try {
      localStorage.setItem("ff_locationId", selectedLocationId);
    } catch {
      // ignore
    }
  }, [selectedLocationId]);

  const selectedLocation = useMemo(() => {
    return locations.find((l) => l.id === selectedLocationId) ?? locations[0];
  }, [locations, selectedLocationId]);

  const value = useMemo<LocationContextValue>(
    () => ({
      locations,
      selectedLocationId,
      selectedLocation,
      setSelectedLocationId,
    }),
    [locations, selectedLocationId, selectedLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

