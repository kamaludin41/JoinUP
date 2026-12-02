import { useMemo } from "react";
import EventCard from "../components/EventCard";

// Normalize search text
function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .trim();
}

// Calculate spelling differences
function levenshteinDistance(a, b) {
  const matrix = Array.from(
    { length: a.length + 1 },
    () => Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

// Smart search
function smartSearch(event, search) {
  const query = normalizeText(search);

  if (!query) return true;

  const text = normalizeText([
    event.title,
    event.name,
    event.description,
    event.location,
    event.place,
    event.category,
    event.subcategory,
  ].filter(Boolean).join(" "));

  if (text.includes(query)) return true;

  const queryWords = query.split(/\s+/);
  const eventWords = text.split(/[^a-z0-9]+/).filter(Boolean);

  return queryWords.every((word) =>
    eventWords.some((eventWord) => {
      if (eventWord.includes(word) || word.includes(eventWord)) {
        return true;
      }

      if (word.length < 4 || eventWord.length < 4) {
        return false;
      }

      return levenshteinDistance(word, eventWord) <=
        (word.length >= 7 ? 2 : 1);
    })
  );
}

// Three homepage categories
const HOME_CATEGORIES = [
  {
    name: "Urheilu",
    description: "Koe liikunnan riemu ja löydä uusia harrastuksia.",
    className: "sports",
  },
  {
    name: "AI & Teknologia",
    description: "Tutustu tekoälyyn, teknologiaan ja uusiin innovaatioihin.",
    className: "ai",
  },
  {
    name: "Vapaa-aika",
    description: "Löydä mukavaa tekemistä ja uusia kokemuksia.",
    className: "leisure",
  },
];

function Home({
  events = [],
  onSelect,
  search = "",
  setSearch,
  setPage,
  setSelectedCategory,
}) {
  const filteredEvents = useMemo(() => {
    if (!search.trim()) return [];

    return events
      .filter((event) => smartSearch(event, search))
      .slice(0, 3);
  }, [events, search]);

  // Search events
  function handleSearch(e) {
    e.preventDefault();
    setSelectedCategory("Kaikki");
    setPage("events");
  }

  // Open the selected category
  function handleCategoryClick(category) {
    setSelectedCategory(category);
    setSearch("");
    setPage("events");
  }

  return (
    <main className="container home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            Tervetuloa <span>JoinUPiin!</span>
          </h1>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="hero-search-icon">⌕</span>

            <input
              type="search"
              placeholder="Hae tapahtumia, paikkoja tai kategorioita..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Hae tapahtumia"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Tyhjennä haku"
              >
                ×
              </button>
            )}

            <button type="submit">
              Hae tapahtumia <span>→</span>
            </button>
          </form>
        </div>
      </section>

      {/* SEARCH RESULTS */}
      {search.trim() ? (
        <section className="section home-search-results">
          <h2>Hakutulokset</h2>

          <p>Hakutulokset: {search}</p>

          {filteredEvents.length > 0 ? (
            <div className="event-grid">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onSelect={onSelect}
                />
              ))}
            </div>
          ) : (
            <p className="home-no-results">
              Ei löytynyt tapahtumia tällä hakusanalla.
            </p>
          )}

          {filteredEvents.length > 0 && (
            <button
              type="button"
              onClick={handleSearch}
            >
              Näytä kaikki hakutulokset →
            </button>
          )}
        </section>
      ) : (

        /* CATEGORY SECTION */
        <section className="home-category-section">

          <div className="home-category-heading">
            <span className="category-heading-line"></span>

            <div>
              <h2>
                Selaa <span>kategorioita</span>
              </h2>

              <p>
                Löydä juuri sinua kiinnostavat elämykset.
              </p>
            </div>

            <span className="category-heading-line"></span>
          </div>

          <div className="home-category-grid">
            {HOME_CATEGORIES.map((category) => (
              <button
                type="button"
                key={category.name}
                className={`home-category-card ${category.className}`}
                onClick={() => handleCategoryClick(category.name)}
                aria-label={`Selaa ${category.name} tapahtumia`}
              >
                <div className="home-category-image">
                  <span className="home-category-icon">
                    {category.icon}
                  </span>

                  <span className="home-category-arrow">
                    →
                  </span>
                </div>

                <div className="home-category-info">
                  <h3>{category.name}</h3>

                  <p>{category.description}</p>

                  <span className="home-category-link">
                    Tutustu kategoriaan →
                  </span>
                </div>
              </button>
            ))}
          </div>

        </section>
      )}

    </main>
  );
}

export default Home;
