import type { RiskStatus } from "@/lib/types";

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const mockRiskStatusByLocationId: Record<string, RiskStatus> = {
  bangkok: {
    level: "watch",
    title: "Watch (Be ready for rising water)",
    explanation:
      "Rain over the last several hours has increased water in canals. Flooding can begin in low-lying roads, especially near drainage choke points.",
    lastUpdatedISO: minutesAgo(18),
    drivers: {
      rainfall: { label: "Rainfall trend", value: "Moderate, still ongoing" },
      waterLevel: { label: "Water level", value: "Rising slowly (monitor closely)" },
      communityReports: { label: "Local reports", value: "A few areas already seeing pooling" },
    },
  },
  nonthaburi: {
    level: "warning",
    title: "Warning (Act now)",
    explanation:
      "Water levels are climbing after continued rain. Some riverside and drainage-basin areas may flood, and roads can become unsafe for short trips.",
    lastUpdatedISO: minutesAgo(12),
    drivers: {
      rainfall: { label: "Rainfall trend", value: "Heavy bursts in the last 6 hours" },
      waterLevel: { label: "Water level", value: "Rising faster than usual" },
      communityReports: { label: "Local reports", value: "Several reports of water on roads" },
    },
  },
  pathumthani: {
    level: "watch",
    title: "Watch (Stay alert)",
    explanation:
      "Flood conditions are developing. Expect slow-onset flooding around drainage lines and low neighborhoods. Avoid cutting through waterlogged streets.",
    lastUpdatedISO: minutesAgo(24),
    drivers: {
      rainfall: { label: "Rainfall trend", value: "Moderate (short showers)" },
      waterLevel: { label: "Water level", value: "Gradual increase" },
      communityReports: { label: "Local reports", value: "Small pooling reported in one area" },
    },
  },
  hatyai: {
    level: "danger",
    title: "Danger (Take urgent action)",
    explanation:
      "Sensors and community reports indicate storm drains are overwhelmed. Floodwater can rise quickly in streets and underpasses. Keep routes clear and move to higher ground if needed.",
    lastUpdatedISO: minutesAgo(7),
    drivers: {
      rainfall: { label: "Rainfall trend", value: "Very heavy downpours" },
      waterLevel: { label: "Water level", value: "Rapid rise detected" },
      communityReports: { label: "Local reports", value: "Verified reports of deep water" },
    },
  },
  chiangmai: {
    level: "watch",
    title: "Watch (Monitor river-side pooling)",
    explanation:
      "Rainfall continues to increase river-adjacent water levels. Shallow pooling may form in low roads near waterways. Avoid shortcuts through underpasses if you notice rising water.",
    lastUpdatedISO: minutesAgo(15),
    drivers: {
      rainfall: { label: "Rainfall trend", value: "Ongoing showers with stronger bursts" },
      waterLevel: { label: "Water level", value: "Gradual rise near riverside" },
      communityReports: { label: "Local reports", value: "Small pooling seen in one zone" },
    },
  },
};

