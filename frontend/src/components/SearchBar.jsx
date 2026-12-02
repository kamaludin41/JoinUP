
export default function SearchBar({ search = "", setSearch }) {
  return (
    <div className="search-bar">
      <span className="search-icon">🔍</span>

      <input
        type="text"
        placeholder="Etsi tapahtumia, harrastuksia..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Etsi tapahtumia"
        autoComplete="off"
      />

      {search.trim() !== "" && (
        <button
          type="button"
          className="clear-search"
          onClick={() => setSearch("")}
          aria-label="Tyhjennä haku"
        >
          ×
        </button>
      )}
    </div>
  );
}
