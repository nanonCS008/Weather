import type { SensorKind } from "@/lib/types";

export type SensorReading = {
  sensorId: string;
  kind: SensorKind;
  label: string;
  value: number;
  unit: string;
  updatedAtISO: string;
};

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const mockSensorReadingsById: Record<string, SensorReading> = {
  // Bangkok (Watch)
  "bk-s-1": {
    sensorId: "bk-s-1",
    kind: "waterLevel",
    label: "Chao Phraya gauge",
    value: 1.42,
    unit: "m",
    updatedAtISO: minutesAgo(6),
  },
  "bk-s-2": {
    sensorId: "bk-s-2",
    kind: "waterLevel",
    label: "Khlong water level",
    value: 1.18,
    unit: "m",
    updatedAtISO: minutesAgo(8),
  },
  "bk-s-3": {
    sensorId: "bk-s-3",
    kind: "rainfall",
    label: "Rain sensor",
    value: 18.3,
    unit: "mm/hr",
    updatedAtISO: minutesAgo(3),
  },

  // Nonthaburi (Warning)
  "nb-s-1": {
    sensorId: "nb-s-1",
    kind: "waterLevel",
    label: "Bang Bua canal gauge",
    value: 1.86,
    unit: "m",
    updatedAtISO: minutesAgo(10),
  },
  "nb-s-2": {
    sensorId: "nb-s-2",
    kind: "rainfall",
    label: "River rain sensor",
    value: 26.1,
    unit: "mm/hr",
    updatedAtISO: minutesAgo(4),
  },

  // Pathum Thani (Watch)
  "pt-s-1": {
    sensorId: "pt-s-1",
    kind: "waterLevel",
    label: "Khlong water level",
    value: 1.35,
    unit: "m",
    updatedAtISO: minutesAgo(11),
  },
  "pt-s-2": {
    sensorId: "pt-s-2",
    kind: "rainfall",
    label: "Rain sensor",
    value: 16.7,
    unit: "mm/hr",
    updatedAtISO: minutesAgo(5),
  },
  "pt-s-3": {
    sensorId: "pt-s-3",
    kind: "waterLevel",
    label: "Drain outlet sensor",
    value: 1.22,
    unit: "m",
    updatedAtISO: minutesAgo(9),
  },

  // Hat Yai (Danger)
  "hy-s-1": {
    sensorId: "hy-s-1",
    kind: "waterLevel",
    label: "Storm drain sensor",
    value: 2.48,
    unit: "m",
    updatedAtISO: minutesAgo(2),
  },
  "hy-s-2": {
    sensorId: "hy-s-2",
    kind: "rainfall",
    label: "Rain sensor",
    value: 41.8,
    unit: "mm/hr",
    updatedAtISO: minutesAgo(1),
  },

  // Chiang Mai (Watch)
  "cm-s-1": {
    sensorId: "cm-s-1",
    kind: "waterLevel",
    label: "Ping River gauge",
    value: 1.06,
    unit: "m",
    updatedAtISO: minutesAgo(13),
  },
  "cm-s-2": {
    sensorId: "cm-s-2",
    kind: "rainfall",
    label: "Rain sensor",
    value: 19.4,
    unit: "mm/hr",
    updatedAtISO: minutesAgo(6),
  },
};

