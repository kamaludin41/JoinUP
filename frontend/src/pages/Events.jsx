
import { useMemo, useEffect } from "react";

import EventCard from "../components/EventCard";
import SearchBar from "../components/SearchBar";

import {
  EVENT_CATEGORIES,
  getMainCategory,
  normalizeText,
} from "../utils/eventcategories";

// Calculate spelling differences efficiently
function levenshteinDistance(a, b) {
  if (a === b) return 0;

  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let previous = Array.from(
    { length: b.length + 1 },
    (_, i) => i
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

// Check whether a word matches, including small spelling mistakes
function wordMatches(queryWord, eventWord) {
  if (eventWord.includes(queryWord)) return true;

  // Very short words should match exactly
  if (queryWord.length < 4 || eventWord.length < 4) {
    return false;
  }

  const distance = levenshteinDistance(
    queryWord,
    eventWord
  );

  const allowedErrors =
    queryWord.length >= 8 ? 2 : 1;

  return distance <= allowedErrors;
}

// Smart event search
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
    getMainCategory(event),
  ].filter(Boolean).join(" "));

  // Exact phrase match
  if (searchableText.includes(query)) {
    return true;
  }

  // Ignore common connecting words
  const ignoredWords = ["ja", "and"];

  const queryWords = query
    .split(" ")
    .filter((word) => word && !ignoredWords.includes(word));

  const eventWords = searchableText
    .split(" ")
    .filter(Boolean);

  if (queryWords.length === 0) return true;

  // Every important search word must match
  return queryWords.every((queryWord) =>
    eventWords.some((eventWord) =>
      wordMatches(queryWord, eventWord)
    )
  );
}

// Check whether event has ended
function isPastEvent(event) {
  const date = String(event.date || "").slice(0, 10);
  const time = String(event.time || "00:00").slice(0, 5);

  if (!date) return false;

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
  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const mainCategory = getMainCategory(event);

      const matchesCategory =
        selectedCategory === "Kaikki" ||
        mainCategory === selectedCategory;

      const matchesSearch = smartSearch(event, search);

      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, search]);

  // Show only upcoming events
  const upcomingEvents = useMemo(
    () => filteredEvents.filter((event) => !isPastEvent(event)),
    [filteredEvents]
  );

  function handleCategoryChange(value) {
    if (setSelectedCategory) {
      setSelectedCategory(value);
    }
  }

  function clearFilters() {
    setSearch("");
    handleCategoryChange("Kaikki");
  }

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
          className={
            selectedCategory === "Kaikki" ? "active" : ""
          }
          onClick={() => handleCategoryChange("Kaikki")}
        >
          ✨ Kaikki
        </button>

        {EVENT_CATEGORIES.map((item) => (
          <button
            key={item.name}
            type="button"
            className={
              selectedCategory === item.name ? "active" : ""
            }
            onClick={() => handleCategoryChange(item.name)}
          >
            {item.icon} {item.name}
          </button>
        ))}

      </div>

      {/* RESULTS */}
      <section className="events-list-section">

        <div className="events-section-heading">
          <h2>
            {selectedCategory === "Kaikki"
              ? "Tulevat tapahtumat"
              : `Tulevat tapahtumat – ${selectedCategory}`}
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
          <div className="events-empty">
            <span>🔎</span>

            <h3>Tapahtumia ei löytynyt</h3>

            <p>
              Kokeile toista hakusanaa tai kategoriaa.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Näytä kaikki tapahtumat
            </button>
          </div>
        )}

      </section>

    </main>
  );
}

export default Events;
