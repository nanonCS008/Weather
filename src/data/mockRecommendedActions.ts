import type { RiskLevel } from "@/lib/types";

export const recommendedActionsByRiskLevel: Record<RiskLevel, string[]> = {
  safe: [
    "Keep drains clear around your home (small maintenance prevents problems).",
    "Store a basic emergency kit so you’re ready if conditions worsen.",
  ],
  watch: [
    "Check nearby roads before you travel. Avoid shortcuts through low streets.",
    "Move valuables and important documents higher, just in case water rises.",
    "Charge your phone and keep a torch/battery ready.",
  ],
  warning: [
    "If you can, move vehicles to higher ground before roads flood.",
    "Prepare emergency supplies for your household (water, food, medicine).",
    "Avoid flooded roads and underpasses; water can hide hazards.",
  ],
  danger: [
    "Go to higher ground now if your area is prone to sudden flooding.",
    "Do not drive through floodwater. Even shallow water can knock vehicles off balance.",
    "Keep children and pets away from fast-moving water.",
    "Follow local community instructions and emergency contact guidance.",
  ],
};

export const educationQuickLinesByRiskLevel: Record<RiskLevel, string> = {
  safe: "No major flood impacts expected today. Stay prepared.",
  watch: "Conditions may worsen. Be ready to act quickly.",
  warning: "Act now to reduce risk for your home and family.",
  danger: "Urgent conditions. Move to safety and avoid flooded roads.",
};

