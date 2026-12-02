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
    icon: "🤖",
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
    name: "Viihde",
    icon: "🎬",
    subcategories: [
      "Elokuvat",
      "Musiikki",
      "Konsertit",
      "Kulttuuri",
      "Muu viihde",
    ],
  },
  {
    name: "Vapaa-aika",
    icon: "🎉",
    subcategories: [
      "Kahvittelu",
      "Retket",
      "Ystävät",
      "Tapaamiset",
      "Harrastukset",
      "Muu vapaa-aika",
    ],
  },
];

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

export function getMainCategory(event) {
  const category = normalizeText(event?.category);
  const subcategory = normalizeText(event?.subcategory);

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

  const directCategory = EVENT_CATEGORIES.find(
    (item) => normalizeText(item.name) === category
  );

  if (directCategory) {
    return directCategory.name;
  }

  // Older event category names
  if (
    ["tekoaly", "teknologia", "ai", "ai ja teknologia"].includes(category)
  ) {
    return "AI & Teknologia";
  }

  const foundCategory = EVENT_CATEGORIES.find((item) =>
    item.subcategories.some(
      (sub) =>
        normalizeText(sub) === category ||
        normalizeText(sub) === subcategory
    )
  );

  return foundCategory?.name || event?.category || "";
}

export function getSubcategory(event) {
  return event?.subcategory || "";
}
