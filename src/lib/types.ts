export type RiskLevel = "safe" | "watch" | "warning" | "danger";

export type AlertFilter = "all" | "active" | "severe" | "resolved";

export type AlertStatus = "active" | "resolved";

export type AlertSeverity = "Low" | "Medium" | "High" | "Severe";

export type ReportVerification = "verified" | "unverified";

export type DeliveryMethod = "push" | "line" | "sms";

export type SeverityLevel = "low" | "medium" | "high";

export type SensorKind = "rainfall" | "waterLevel";

export type Location = {
  id: string;
  name: string; // English
  nameTh: string; // Thai
  province: string;
  region: string;
  timezone: string;
  // Geographic center + a lightweight "grid" used to place mock markers.
  // This keeps the prototype data structured while still rendering on Leaflet.
  geo: {
    centerLat: number;
    centerLng: number;
    // How much lat/lng the 0..100 grid spans (approx, for demo).
    gridLatSpan: number;
    gridLngSpan: number;
    // Suggested Leaflet zoom when focusing on the location.
    cityZoom: number;
  };
  // Lightweight "map" coordinates (0..100) relative to the location center.
  map: {
    riskZones: Array<{
      id: string;
      name: string;
      // Rectangle in percentage space.
      left: number;
      top: number;
      width: number;
      height: number;
      riskLevel: RiskLevel;
      depthRangeCm?: { min: number; max: number };
    }>;
    sensorPoints: Array<{
      id: string;
      name: string;
      left: number;
      top: number;
      kind: SensorKind;
    }>;
    reportPins: Array<{
      id: string;
      left: number;
      top: number;
    }>;
  };
};

export type RiskStatus = {
  level: RiskLevel;
  title: string;
  explanation: string;
  lastUpdatedISO: string;
  // Human-friendly summary of what drove the status.
  drivers: {
    rainfall: {
      label: string;
      value: string;
    };
    waterLevel: {
      label: string;
      value: string;
    };
    communityReports: {
      label: string;
      value: string;
    };
  };
};

export type Alert = {
  id: string;
  locationId: string;
  status: AlertStatus;
  severity: AlertSeverity;
  title: string;
  message: string;
  createdAtISO: string;
  suggestedAction: string;
  area: string; // e.g. "Rama II Road (Bang Khun Thian)"
  deliveryMethods: DeliveryMethod[];
};

export type CommunityReport = {
  id: string;
  locationId: string;
  area: string; // road/area name
  depthEstimateCm?: number;
  severity?: AlertSeverity;
  note: string;
  createdAtISO: string;
  verification: ReportVerification;
  // For MVP we store a label; a backend could later replace with URLs.
  photoLabel?: string;
};

export type EducationSection = {
  id: string;
  title: string;
  cards: Array<{
    id: string;
    heading: string;
    bullets: string[];
  }>;
};

export type EmergencyContact = {
  id: string;
  label: string;
  phone: string;
  description: string;
};

