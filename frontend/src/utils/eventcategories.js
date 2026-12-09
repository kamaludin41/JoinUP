
export const EVENT_CATEGORIES = [
  {
    name: "Urheilu",
    icon: "⚽",
    subcategories: [
      "Jalkapallo",
      "Koripallo",
      "Lentopallo",
      "Jääkiekko",
      "Sulkapallo",
      "Tennis",
      "Juoksu",
      "Kuntosali",
      "Sali",
      "Liikunta",
      "Fitness",
      "Jooga",
      "Uinti",
      "Pyöräily",
      "Tanssi",
      "Muu urheilu",
    ],
  },
  {
    name: "Pelit",
    icon: "🎮",
    subcategories: [
      "Videopelit",
      "Lautapelit",
      "E-urheilu",
      "Mobiilipelit",
      "Muu peli",
    ],
  },
  {
    name: "AI & Teknologia",
    icon: "💡",
    subcategories: [
      "AI-työpaja",
      "AI-projektit",
      "AI-opiskelu",
      "Koneoppiminen",
      "Ohjelmointi",
      "Robotiikka",
      "Web-kehitys",
      "Teknologiakerho",
      "Muu AI ja teknologia",
    ],
  },
  {
    name: "Opiskelu",
    icon: "📚",
    subcategories: [
      "Ryhmäopiskelu",
      "Kielten opiskelu",
      "Läksykerho",
      "Opiskeluryhmä",
      "Muu opiskelu",
    ],
  },
  {
    name: "Vapaa-aika",
    icon: "🎵",
    subcategories: [
      "Kahvittelu",
      "Retket",
      "Ystävät",
      "Tapaamiset",
      "Harrastukset",
      "Elokuvat",
      "Musiikki",
      "Konsertit",
      "Kulttuuri",
      "Muu viihde",
      "Muu vapaa-aika",
    ],
  },
];

// Normalize text for reliable category matching
export function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/å/g, "a")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// Get the main category of an event
export function getMainCategory(event) {
  const category = normalizeText(event?.category);
  const subcategory = normalizeText(event?.subcategory);

  // Handle sports and sports subcategories
  const sports = EVENT_CATEGORIES.find(
    (item) => item.name === "Urheilu"
  );

  const sportNames = [
    "urheilu",
    ...sports.subcategories.map(normalizeText),
  ];

  if (
    sportNames.includes(category) ||
    sportNames.includes(subcategory)
  ) {
    return "Urheilu";
  }

  // Handle old Viihde category
  if (category === "viihde") {
    return "Vapaa-aika";
  }

  // Handle old AI and technology category names
  if (
    [
      "tekoaly",
      "teknologia",
      "ai",
      "ai ja teknologia",
      "ai and teknologia",
      "ai teknologia",
    ].includes(category)
  ) {
    return "AI & Teknologia";
  }

  // Check direct main category
  const directCategory = EVENT_CATEGORIES.find(
    (item) => normalizeText(item.name) === category
  );

  if (directCategory) {
    return directCategory.name;
  }

  // Check subcategories
  const foundCategory = EVENT_CATEGORIES.find((item) =>
    item.subcategories.some(
      (sub) =>
        normalizeText(sub) === category ||
        normalizeText(sub) === subcategory
    )
  );

  return foundCategory?.name || event?.category || "";
}

// Get event subcategory
export function getSubcategory(event) {
  return event?.subcategory || "";
}
