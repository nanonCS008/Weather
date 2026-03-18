import type { Alert } from "@/lib/types";

const now = Date.now();
const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();

export const mockAlerts: Alert[] = [
  {
    id: "al-bk-1",
    locationId: "bangkok",
    status: "active",
    severity: "Medium",
    title: "Canal-side water rising",
    area: "Sathorn Canal (near community pier)",
    message:
      "Water level is rising near the canal edge. Small flooding/pooling may start along nearby low streets. Check before traveling.",
    createdAtISO: minutesAgo(35),
    suggestedAction: "Avoid low roads near the canal and move valuables to a higher shelf.",
    deliveryMethods: ["line", "push"],
  },
  {
    id: "al-bk-2",
    locationId: "bangkok",
    status: "active",
    severity: "High",
    title: "Road pooling on Rama IX access points",
    area: "Rama IX access roads",
    message:
      "Reports show water pooling at road edges. Visibility is reduced and there may be uneven surfaces hidden under water.",
    createdAtISO: minutesAgo(55),
    suggestedAction: "Avoid crossing waterlogged sections; turn back if water covers lane markings.",
    deliveryMethods: ["push", "sms"],
  },
  {
    id: "al-nb-1",
    locationId: "nonthaburi",
    status: "active",
    severity: "High",
    title: "Riverside water climbing",
    area: "Riverside neighborhoods (north bank)",
    message:
      "Water levels are increasing after heavy bursts. Some drainage basins may overflow into nearby streets.",
    createdAtISO: minutesAgo(25),
    suggestedAction: "Keep an eye on drains and prepare to move your car to higher ground if needed.",
    deliveryMethods: ["push", "line"],
  },
  {
    id: "al-nb-2",
    locationId: "nonthaburi",
    status: "resolved",
    severity: "Medium",
    title: "Drainage basin cleared",
    area: "Bang Yai drainage line",
    message:
      "Water has started to recede. If you see new pooling, report it so others can stay informed.",
    createdAtISO: hoursAgo(8),
    suggestedAction: "Stay cautious; continue to monitor nearby streets during the next rain window.",
    deliveryMethods: ["line"],
  },
  {
    id: "al-pt-1",
    locationId: "pathumthani",
    status: "active",
    severity: "Medium",
    title: "Slow-onset flooding developing",
    area: "Urban drainage lines near markets",
    message:
      "Shallow flooding may develop gradually along low streets. Avoid using water as a shortcut.",
    createdAtISO: minutesAgo(42),
    suggestedAction: "Check road conditions and keep shoes/cloth ready in case of puddles on entry routes.",
    deliveryMethods: ["sms", "push"],
  },
  {
    id: "al-hy-1",
    locationId: "hatyai",
    status: "active",
    severity: "Severe",
    title: "Storm drains overwhelmed",
    area: "Underpasses and drain choke points",
    message:
      "Reports and sensors indicate fast-rising floodwater. Avoid underpasses. Conditions can worsen quickly.",
    createdAtISO: minutesAgo(9),
    suggestedAction: "Go to higher ground now and do not drive through floodwater.",
    deliveryMethods: ["push", "line", "sms"],
  },
  {
    id: "al-hy-2",
    locationId: "hatyai",
    status: "active",
    severity: "High",
    title: "Flooding reported on street level",
    area: "Ratchadamnoen Road",
    message:
      "Community reports mention deep water on parts of the road. Visibility may be very poor.",
    createdAtISO: minutesAgo(27),
    suggestedAction: "Avoid the area. If already inside, keep phones charged and follow community guidance.",
    deliveryMethods: ["line", "sms"],
  },
  {
    id: "al-hy-3",
    locationId: "hatyai",
    status: "resolved",
    severity: "High",
    title: "Water receding after peak",
    area: "Storm drain sensor zone",
    message:
      "Peak water levels appear to be passing. Stay alert for another rain burst.",
    createdAtISO: hoursAgo(5),
    suggestedAction: "Do not return to unsafe roads immediately; continue to monitor and report conditions.",
    deliveryMethods: ["push"],
  },
  {
    id: "al-cm-1",
    locationId: "chiangmai",
    status: "active",
    severity: "Low",
    title: "River-side pooling developing",
    area: "Ping River approach roads",
    message:
      "Reports indicate shallow pooling along river-adjacent roads. Conditions may worsen if bursts continue.",
    createdAtISO: minutesAgo(50),
    suggestedAction: "Avoid shortcuts through low road segments. Check before driving and keep an eye on water movement.",
    deliveryMethods: ["line", "push"],
  },
];

