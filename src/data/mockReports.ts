import type { CommunityReport } from "@/lib/types";

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();

export const mockReports: CommunityReport[] = [
  {
    id: "rp-bk-1",
    locationId: "bangkok",
    area: "Lat Phrao Canal Road",
    depthEstimateCm: 12,
    note: "Water reached the curb; motorcycles are going around. Smelled like stagnant water near the bridge.",
    createdAtISO: minutesAgo(64),
    verification: "unverified",
    photoLabel: "curb-water",
  },
  {
    id: "rp-bk-2",
    locationId: "bangkok",
    area: "Rama IX access road",
    depthEstimateCm: 25,
    note: "Pooling spread quickly after a short heavy rain. Lane markings are partially covered.",
    createdAtISO: minutesAgo(92),
    verification: "verified",
    photoLabel: "road-pooling",
  },
  {
    id: "rp-bk-3",
    locationId: "bangkok",
    area: "Charoen Krung riverside lane",
    note: "Water is higher near the wall. Not deep, but getting worse.",
    createdAtISO: hoursAgo(3),
    verification: "unverified",
    photoLabel: "riverside-water",
  },
  {
    id: "rp-nb-1",
    locationId: "nonthaburi",
    area: "Bang Bua riverside path",
    depthEstimateCm: 40,
    note: "Water is rising and reaching steps. Please avoid passing through the low section.",
    createdAtISO: minutesAgo(38),
    verification: "verified",
    photoLabel: "steps-in-water",
  },
  {
    id: "rp-pt-1",
    locationId: "pathumthani",
    area: "Market drainage lane (Soi 7)",
    depthEstimateCm: 18,
    note: "Shallow but steady water near the storefronts. Not moving fast.",
    createdAtISO: minutesAgo(120),
    verification: "unverified",
    photoLabel: "shallow-water",
  },
  {
    id: "rp-hy-1",
    locationId: "hatyai",
    area: "Underpass near bus station",
    depthEstimateCm: 55,
    note: "Water inside the underpass. It covered the entrance line. Very hard to see.",
    createdAtISO: minutesAgo(22),
    verification: "verified",
    photoLabel: "underpass-water",
  },
  {
    id: "rp-hy-2",
    locationId: "hatyai",
    area: "Ratchadamnoen Road",
    depthEstimateCm: 35,
    note: "Deep water on part of the road. Some vehicles have stopped.",
    createdAtISO: minutesAgo(49),
    verification: "unverified",
    photoLabel: "deep-water",
  },
  {
    id: "rp-cm-1",
    locationId: "chiangmai",
    area: "Ping River approach road",
    depthEstimateCm: 24,
    note: "Shallow pooling is appearing near the road edge after stronger bursts. Water looks slow but is spreading.",
    createdAtISO: minutesAgo(130),
    verification: "unverified",
    photoLabel: "river-pooling",
  },
];

