import type { EducationSection } from "@/lib/types";

export const educationSections: EducationSection[] = [
  {
    id: "edu-before",
    title: "Before flooding",
    cards: [
      {
        id: "edu-before-1",
        heading: "Prepare your home",
        bullets: [
          "Move important items to higher shelves (documents, phones, medicines).",
          "Clear drains near your house so water can flow out.",
          "Keep torches, batteries, and bottled water accessible.",
        ],
      },
      {
        id: "edu-before-2",
        heading: "Plan your safety",
        bullets: [
          "Identify a safe meeting point outside low-risk streets.",
          "Decide how you will contact family if mobile networks are busy.",
          "Keep shoes and a small bag ready in case you must leave quickly.",
        ],
      },
    ],
  },
  {
    id: "edu-during",
    title: "During a flood",
    cards: [
      {
        id: "edu-during-1",
        heading: "What to do",
        bullets: [
          "Avoid walking or driving through floodwater.",
          "Stay away from underpasses and drainage outlets.",
          "If you must move, follow community instructions and use higher routes.",
        ],
      },
      {
        id: "edu-during-2",
        heading: "How to stay safe",
        bullets: [
          "Keep children and pets away from fast-moving water.",
          "Use torch light, not candles, if power is out.",
          "Listen for local updates and report blocked drains or unsafe areas.",
        ],
      },
    ],
  },
  {
    id: "edu-avoid",
    title: "What to avoid",
    cards: [
      {
        id: "edu-avoid-1",
        heading: "Common risky actions",
        bullets: [
          "Do not drive through water when you cannot measure depth.",
          "Do not assume water is “just rain” if it is moving.",
          "Avoid using water as a shortcut route.",
        ],
      },
    ],
  },
  {
    id: "edu-kit",
    title: "Emergency kit checklist",
    cards: [
      {
        id: "edu-kit-1",
        heading: "Keep these ready",
        bullets: [
          "Drinking water (2-3 days) and simple ready-to-eat food.",
          "Torch/flashlight, spare batteries, and a power bank.",
          "Basic first-aid items and essential medicines.",
          "Copies of important documents (or stored on your phone).",
        ],
      },
    ],
  },
  {
    id: "edu-areas",
    title: "Recognizing high-risk areas",
    cards: [
      {
        id: "edu-areas-1",
        heading: "Look for these clues",
        bullets: [
          "Low streets, road edges, and canal-side communities.",
          "Underpasses, drainage outlets, and choke points where water collects.",
          "Areas where people report frequent pooling or recurring flooding.",
        ],
      },
    ],
  },
];

