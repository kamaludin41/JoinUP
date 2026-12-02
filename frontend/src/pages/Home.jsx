import { useMemo } from "react";
import EventCard from "../components/EventCard";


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

// Normalize text
function normalizeText(text) {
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

// Calculate spelling differences
function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let previous = Array.from(
    { length: b.length + 1 },
    (_, index) => index
  );

  for (let i = 1; i <= a.length; i++) {
    const current = [i];

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost
      );
    }

    previous = current;
  }

  return previous[b.length];
}

// Match words, including small spelling mistakes
function wordMatches(queryWord, eventWord) {
  if (queryWord.length <= 2) {
    return queryWord === eventWord;
  }

  if (eventWord.includes(queryWord)) {
    return true;
  }

  if (queryWord.length < 4 || eventWord.length < 4) {
    return false;
  }

  const distance = levenshteinDistance(queryWord, eventWord);
  const allowedErrors = queryWord.length >= 8 ? 2 : 1;

  return distance <= allowedErrors;
}

// Smart search
function smartSearch(event, search) {
  const query = normalizeText(search);

  if (!query) return true;

  const searchableText = normalizeText([
    event.title,
    event.name,
    event.description,
    event.location,
    event.place,
    event.category,
    event.subcategory,
  ].filter(Boolean).join(" "));

  if (searchableText.includes(query)) {
    return true;
  }

  const ignoredWords = ["ja", "and"];

  const queryWords = query
    .split(" ")
    .filter((word) => word && !ignoredWords.includes(word));

  const eventWords = searchableText
    .split(" ")
    .filter(Boolean);

  if (!queryWords.length) return true;

  return queryWords.every((queryWord) =>
    eventWords.some((eventWord) =>
      wordMatches(queryWord, eventWord)
    )
  );
}

function Home({
  events = [],
  onSelect,
  search = "",
  setSearch,
  setPage,
  setSelectedCategory,
}) {
  // Search results update automatically while typing
  const filteredEvents = useMemo(() => {
    if (!search.trim()) return [];

    return events
      .filter((event) => smartSearch(event, search))
      .slice(0, 3);
  }, [events, search]);

  // Open Events page with search results
  function handleSearch(e) {
    e?.preventDefault();

    setSelectedCategory("Kaikki");
    setPage("events");
  }

  // Open selected category
  function handleCategoryClick(category) {
    setSearch("");
    setSelectedCategory(category);
    setPage("events");
  }

  // Clear search
  function clearSearch() {
    setSearch("");
  }

  return (
    <main className="container home-page">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">

          <h1>
            Tervetuloa <span>JoinUPiin!</span>
          </h1>

          <form
            className="hero-search"
            onSubmit={handleSearch}
          >
            <span className="hero-search-icon">⌕</span>

            <input
              type="text"
              placeholder="Hae tapahtumia, paikkoja tai kategorioita..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Hae tapahtumia"
              autoComplete="off"
            />

            {search.trim() !== "" && (
              <button
                type="button"
                onClick={clearSearch}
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

          <p>Hakusana: {search}</p>

          {filteredEvents.length > 0 ? (
            <>
              <div className="event-grid">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onSelect={onSelect}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleSearch}
              >
                Näytä kaikki hakutulokset →
              </button>
            </>
          ) : (
            <div className="home-no-results">
              <span>🔎</span>

              <h3>Tapahtumia ei löytynyt</h3>

              <p>
                Kokeile toista hakusanaa tai tarkista kirjoitusasu.
              </p>

              <button
                type="button"
                onClick={clearSearch}
              >
                Tyhjennä haku
              </button>
            </div>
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
