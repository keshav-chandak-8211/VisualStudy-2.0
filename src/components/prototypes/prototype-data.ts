export interface PrototypeWorkspace {
  id: string;
  title: string;
  subject: string;
  documentCount: number;
  lastStudied: string;
  coveragePercent: number;
  recentChapter: string;
}

export interface PrototypeChapter {
  id: string;
  number: number;
  title: string;
  pageRange: string;
  topics: { id: string; title: string; status: "covered" | "partial" | "missing" }[];
}

export const PROTOTYPE_WORKSPACES: PrototypeWorkspace[] = [
  {
    id: "ws-bio",
    title: "Class 10 — Biology",
    subject: "CBSE Science",
    documentCount: 3,
    lastStudied: "2 hours ago",
    coveragePercent: 84,
    recentChapter: "Ch. 6: Life Processes",
  },
  {
    id: "ws-chem",
    title: "Class 10 — Chemistry",
    subject: "CBSE Science",
    documentCount: 2,
    lastStudied: "Yesterday",
    coveragePercent: 62,
    recentChapter: "Ch. 2: Acids, Bases and Salts",
  },
  {
    id: "ws-phys",
    title: "Class 10 — Physics",
    subject: "CBSE Science",
    documentCount: 4,
    lastStudied: "3 days ago",
    coveragePercent: 45,
    recentChapter: "Ch. 10: Light — Reflection and Refraction",
  },
];

export const PROTOTYPE_CHAPTERS: PrototypeChapter[] = [
  {
    id: "ch-6",
    number: 6,
    title: "Life Processes",
    pageRange: "pp. 93–113",
    topics: [
      { id: "t-1", title: "Autotrophic Nutrition & Photosynthesis", status: "covered" },
      { id: "t-2", title: "Stomatal Regulation (Guard Cells)", status: "partial" },
      { id: "t-3", title: "Heterotrophic Nutrition in Amoeba", status: "covered" },
      { id: "t-4", title: "Human Alimentary Canal", status: "missing" },
    ],
  },
  {
    id: "ch-7",
    number: 7,
    title: "Control and Coordination",
    pageRange: "pp. 114–126",
    topics: [
      { id: "t-5", title: "Reflex Arc Pathway", status: "covered" },
      { id: "t-6", title: "Human Brain Regions", status: "partial" },
    ],
  },
];

export const PHOTOSYNTHESIS_CONTENT = {
  topicTitle: "Autotrophic Nutrition & Photosynthesis",
  sourceRef: "NCERT Class 10 Science · Ch. 6, pp. 95–96",
  equation: "6CO₂ + 12H₂O  —(Chlorophyll, Sunlight)→  C₆H₁₂O₆ + 6O₂ + 6H₂O",
  stages: [
    {
      step: "1. Light Absorption",
      detail: "Chlorophyll in thylakoid membranes absorbs light energy.",
      tag: "Textbook Fact",
    },
    {
      step: "2. Photolysis & Reduction",
      detail:
        "Light energy converts to chemical energy; water molecules split into hydrogen and oxygen (O₂ released as by-product).",
      tag: "Examinable",
    },
    {
      step: "3. Carbon Reduction",
      detail: "Carbon dioxide is reduced to carbohydrates (glucose), stored as starch.",
      tag: "Examinable",
    },
  ],
  sourceExcerpt:
    "The following events occur during this process: (i) Absorption of light energy by chlorophyll. (ii) Conversion of light energy to chemical energy and splitting of water molecules into hydrogen and oxygen. (iii) Reduction of carbon dioxide to carbohydrates.",
  coverageNote:
    "3 of 3 core NCERT events represented. Guard cell turgidity mechanism is linked in the next topic.",
};
