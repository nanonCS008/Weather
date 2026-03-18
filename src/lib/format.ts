import type { DeliveryMethod, RiskLevel } from "./types";

export function formatDateTime(iso: string, locale = "th-TH") {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatRelativeTime(iso: string, locale = "th-TH") {
  const d = new Date(iso).getTime();
  const now = Date.now();
  const diff = now - d;

  const minutes = Math.round(diff / 60000);
  const absMinutes = Math.abs(minutes);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (absMinutes < 60) return rtf.format(-minutes, "minute");

  const hours = Math.round(diff / 3600000);
  if (Math.abs(hours) < 48) return rtf.format(-hours, "hour");

  const days = Math.round(diff / 86400000);
  return rtf.format(-days, "day");
}

export function riskLevelToUi(risk: RiskLevel) {
  switch (risk) {
    case "safe":
      return { label: "Safe", colorClass: "bg-green-600", ringClass: "ring-green-600" };
    case "watch":
      return { label: "Watch", colorClass: "bg-yellow-500", ringClass: "ring-yellow-500" };
    case "warning":
      return { label: "Warning", colorClass: "bg-orange-500", ringClass: "ring-orange-500" };
    case "danger":
      return { label: "Danger", colorClass: "bg-red-600", ringClass: "ring-red-600" };
  }
}

export function deliveryMethodLabel(m: DeliveryMethod) {
  switch (m) {
    case "push":
      return "Push notification";
    case "line":
      return "LINE";
    case "sms":
      return "SMS";
  }
}

