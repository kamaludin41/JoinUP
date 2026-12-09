import { EVENT_CATEGORIES, getMainCategory } from "./eventcategories.js";

const eventEmojiRules = [
  // Jalkapallo
  [/\b(jalkapallo|football|soccer)\b/, "⚽"],

  // Muut urheilulajit
  [/\b(koripallo|basketball)\b/, "🏀"],
  [/\b(lentopallo|volleyball)\b/, "🏐"],
  [/\b(jääkiekko|ice hockey|hockey)\b/, "🏒"],
  [/\b(tennis)\b/, "🎾"],
  [/\b(sulkapallo|badminton)\b/, "🏸"],
  [/\b(juoksu|lenkki|running|jogging)\b/, "🏃"],
  [/\b(kuntosali|gym|fitness|treeni|workout)\b/, "🏋️"],
  [/\b(urheilu|liikunta|sport|sports)\b/, "🏅"],

  // Autot ja moottoriurheilu
  [/\b(formula 1|f1|moottoriurheilu|race|kilpa-ajo)\b/, "🏎️"],
  [/\b(auto|autot|car|cars|bmw|ajelu)\b/, "🚗"],
  [/\b(moottoripyörä|motorcycle|motorbike)\b/, "🏍️"],

  // Juhlat
  [/\b(syntymäpäivä|birthday|bileet|bile|party|juhla)\b/, "🎉"],
  [/\b(häät|wedding)\b/, "💍"],
  [/\b(illallinen|dinner|gaala|gala)\b/, "🍽️"],

  // Pelit
  [/\b(lautapeli|board game)\b/, "🎲"],
  [/\b(videopeli|gaming|pelaaminen|pelailu|game|peli)\b/, "🎮"],

  // Opiskelu ja työ
  [/\b(opiskelu|opiskelija|koulutus|study|learning|kurssi)\b/, "📚"],
  [/\b(työpaja|workshop|seminaar|luento)\b/, "📝"],
  [/\b(ura|career|verkostoitum|networking|työelämä)\b/, "💼"],
  [/\b(työ|work|meeting|palaveri|kokous)\b/, "👔"],

  // Kahvi ja ruoka
  [/\b(kahvi|kahvittelu|coffee|café|cafe)\b/, "☕"],
  [/\b(kokka|ruuanlaitto|ruoanlaitto|cooking|kokkaus)\b/, "🍳"],
  [/\b(leivonta|leipo|baking)\b/, "🧁"],
  [/\b(piknik|picnic)\b/, "🧺"],
  [/\b(ravintola|restaurant|ruoka|food|brunch)\b/, "🍴"],

  // Kulttuuri ja vapaa-aika
  [/\b(elokuva|movie|film|leffa|cinema)\b/, "🎬"],
  [/\b(musiikki|music|konsertti|concert|keikka)\b/, "🎵"],
  [/\b(tanssi|dance|dancing)\b/, "💃"],
  [/\b(taide|art|maalaus|painting|piirtäminen)\b/, "🎨"],
  [/\b(valokuvaus|photography|photo)\b/, "📸"],
  [/\b(teatteri|theatre|theater|näytelmä)\b/, "🎭"],
  [/\b(kirja|lukeminen|reading|book club)\b/, "📖"],

  // Hyvinvointi
  [/\b(jooga|yoga)\b/, "🧘"],
  [/\b(meditaatio|meditation|mindfulness)\b/, "🧘"],
  [/\b(sauna|saunailta)\b/, "🧖"],
  [/\b(retkeily|vaellus|hiking|hike|retket)\b/, "🥾"],
  [/\b(matkailu|matka|travel|trip)\b/, "✈️"],
  [/\b(uiminen|uinti|swimming|pool)\b/, "🏊"],

  // AI & Teknologia
  [/\b(ai|tekoäly|artificial intelligence|teknologia|technology|tech|koodaus|coding|programming|robotiikka|robotics)\b/, "💡"],

  // Tapaamiset
  [/\b(tapaaminen|tutustuminen|meetup|ystävät|friends)\b/, "🤝"],
];

export function getEventEmoji(event = {}) {
  // Keep manually selected emoji
  if (event.emoji && event.emoji !== "🎉") {
    return event.emoji;
  }

  // Check event title, subcategory and description first
  const eventText = [
    event.title,
    event.subcategory,
    event.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .normalize("NFC")
    .replace(/\s+/g, " ");

  const matchingRule = eventEmojiRules.find(([pattern]) =>
    pattern.test(eventText)
  );

  if (matchingRule) {
    return matchingRule[1];
  }

  // Use the main category's emoji as fallback
  const mainCategory = getMainCategory(event);

  const category = EVENT_CATEGORIES.find(
    (item) => item.name === mainCategory
  );

  return category?.icon || "🎉";
}
