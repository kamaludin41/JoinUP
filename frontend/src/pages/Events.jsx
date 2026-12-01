import { useMemo, useState, useEffect } from "react";
import EventCard from "../components/EventCard";
import SearchBar from "../components/SearchBar";

import {
  EVENT_CATEGORIES,
  getMainCategory,
} from "../utils/eventCategories";

// Normalize text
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

  for (let i = 0; i <= a.length; i++) {
    matrix[i][0] = i;
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[0][j] = j;
  }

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
      if (
        eventWord.includes(word) ||
        word.includes(eventWord)
      ) {
        return true;
      }

      if (word.length < 4 || eventWord.length < 4) {
        return false;
      }

      const distance = levenshteinDistance(word, eventWord);
      const allowedErrors = word.length >= 7 ? 2 : 1;

      return distance <= allowedErrors;
    })
  );
}

// Check whether an event has ended
function isPastEvent(event) {
  const date = String(event.date || "").slice(0, 10);
  const time = String(event.time || "00:00").slice(0, 5);

  const eventDate = new Date(`${date}T${time}:00`);

  if (Number.isNaN(eventDate.getTime())) {
    return false;
  }

  return eventDate.getTime() <= Date.now();
}

function Events({
  events = [],
  onSelect,
  search = "",
  setSearch,
  selectedCategory = "Kaikki",
  setSelectedCategory,
}) {
  const [category, setCategory] = useState(selectedCategory);

  // Update category when coming from homepage
  useEffect(() => {
    setCategory(selectedCategory);
  }, [selectedCategory]);

  // Change category
  function handleCategoryChange(value) {
    setCategory(value);

    if (setSelectedCategory) {
      setSelectedCategory(value);
    }
  }

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const mainCategory = getMainCategory(event);

      const matchesCategory =
        category === "Kaikki" || mainCategory === category;

      const matchesSearch = smartSearch(event, search);

      return matchesCategory && matchesSearch;
    });
  }, [events, category, search]);

  // Show only upcoming events
  const upcomingEvents = filteredEvents.filter(
    (event) => !isPastEvent(event)
  );

  return (
    <main className="container section">

      {/* HEADER */}
      <div className="events-header">
        <div className="events-heading">
          <h1>Tapahtumat</h1>
          <p>
            Löydä kiinnostavaa tekemistä ja uusia kavereita.
          </p>
        </div>

        <SearchBar
          search={search}
          setSearch={setSearch}
        />
      </div>

      {/* CATEGORY FILTERS */}
      <div className="filters">

        <button
          type="button"
          className={category === "Kaikki" ? "active" : ""}
          onClick={() => handleCategoryChange("Kaikki")}
        >
          ✨ Kaikki
        </button>

        {EVENT_CATEGORIES.map((item) => (
          <button
            key={item.name}
            type="button"
            className={category === item.name ? "active" : ""}
            onClick={() => handleCategoryChange(item.name)}
          >
            {item.icon} {item.name}
          </button>
        ))}

      </div>

      {/* UPCOMING EVENTS */}
      <section className="events-list-section">

        <div className="events-section-heading">
          <h2>
            {category === "Kaikki"
              ? "Tulevat tapahtumat"
              : `Tulevat tapahtumat – ${category}`}
          </h2>

          <span>{upcomingEvents.length}</span>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="event-grid">
            {upcomingEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onSelect={onSelect}
              />
            ))}
          </div>
        ) : (
          <p className="events-section-empty">
            Ei tulevia tapahtumia tässä kategoriassa.
          </p>
        )}

      </section>

      {/* NO SEARCH RESULTS */}
      {filteredEvents.length === 0 && (
        <div className="events-empty">
          <span>🔎</span>

          <h3>Tapahtumia ei löytynyt</h3>

          <p>
            Kokeile toista kategoriaa tai hakusanaa.
          </p>

          <button
            type="button"
            onClick={() => {
              handleCategoryChange("Kaikki");
              setSearch("");
            }}
          >
            Näytä kaikki tapahtumat
          </button>
        </div>
      )}

    </main>
  );
}

export default Events;
