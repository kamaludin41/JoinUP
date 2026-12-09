
import { useState, useEffect } from "react";

import Navbar from "./components/NavBar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import EventDetails from "./pages/Eventdetails";
import Favorites from "./pages/Favorites";
import Profile from "./pages/Profile";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Myevents from "./pages/Myevents";

import "./index.css";
import "./App.css";

const API_URL = "http://localhost:3001/api";
const EVENTS_URL = `${API_URL}/events`;

export default function App() {
  const [events, setEvents] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState("Kaikki");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [currentUser, setCurrentUser] = useState(null);

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    setToken("");
    setCurrentUser(null);
    setPage("home");
  }

  // Load all events
  async function loadEvents() {
    try {
      setError("");

      const response = await fetch(EVENTS_URL);

      if (!response.ok) {
        throw new Error("Tapahtumien hakeminen epäonnistui.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error(
          "Backend palautti virheelliset tapahtumatiedot."
        );
      }

      setEvents(data);

      // Update the currently selected event with fresh backend data
      setSelectedEvent((previous) => {
        if (!previous) return previous;

        return (
          data.find(
            (item) => String(item.id) === String(previous.id)
          ) || previous
        );
      });

      return data;
    } catch (err) {
      console.error("Tapahtumien haku epäonnistui:", err);

      setError(
        "Tapahtumia ei voitu hakea. Tarkista, että backend toimii portissa 3001."
      );

      return [];
    } finally {
      setLoading(false);
    }
  }

  // Load events when the app starts
  useEffect(() => {
    loadEvents();
  }, []);

  // Load logged-in user
  useEffect(() => {
    let cancelled = false;

    async function loadCurrentUser() {
      if (!token) {
        setCurrentUser(null);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          localStorage.removeItem("token");

          if (!cancelled) {
            setToken("");
            setCurrentUser(null);
          }

          return;
        }

        const data = await response.json();

        if (!cancelled) {
          setCurrentUser(data.user);
        }
      } catch (err) {
        console.error(
          "Käyttäjän hakeminen epäonnistui:",
          err
        );
      }
    }

    loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Toggle favorites
  function toggleFavorite(event) {
    setFavorites((current) =>
      current.some(
        (item) => String(item.id) === String(event.id)
      )
        ? current.filter(
            (item) => String(item.id) !== String(event.id)
          )
        : [...current, event]
    );
  }

  // Create event with image upload
  async function createEvent(newEvent) {
    try {
      setError("");

      if (!token) {
        throw new Error(
          "Kirjaudu sisään ennen tapahtuman luomista."
        );
      }

      const formData = new FormData();

      formData.append("title", newEvent.title || "");
      formData.append("category", newEvent.category || "");
      formData.append("subcategory", newEvent.subcategory || "");
      formData.append("description", newEvent.description || "");
      formData.append("location", newEvent.location || "");
      formData.append("date", newEvent.date || "");
      formData.append("time", newEvent.time || "");
      formData.append("endDate", newEvent.endDate || "");
      formData.append("endTime", newEvent.endTime || "");

      // Attach the actual image file
      if (newEvent.image instanceof File) {
        formData.append("image", newEvent.image);
      }

      const response = await fetch(EVENTS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Tapahtuman tallentaminen epäonnistui."
        );
      }

      // Refresh events from backend
      const updatedEvents = await loadEvents();

      // Select the newly created event if the backend returned it
      const createdEvent = data.event || data;

      if (createdEvent?.id) {
        const freshCreatedEvent =
          updatedEvents.find(
            (item) =>
              String(item.id) === String(createdEvent.id)
          ) || createdEvent;

        setSelectedEvent(freshCreatedEvent);
      }

      setSearch("");
      setSelectedCategory("Kaikki");
      setPage("events");

      return data;
    } catch (err) {
      console.error("Tapahtuman luominen epäonnistui:", err);
      throw err;
    }
  }

  // Login
  function handleLogin(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  return (
    <div className="app">
      <Navbar
        page={page}
        setPage={setPage}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {error && (
        <div className="container section" role="alert">
          <p>{error}</p>

          <button type="button" onClick={loadEvents}>
            Yritä uudelleen
          </button>
        </div>
      )}

      <main>
        {loading ? (
          <div className="container section">
            <p>Ladataan tapahtumia...</p>
          </div>
        ) : (
          <>
            {page === "login" && (
              <Login
                onLogin={handleLogin}
                setPage={setPage}
              />
            )}

            {page === "register" && (
              <Register
                onLogin={handleLogin}
                setPage={setPage}
              />
            )}

            {page === "home" && (
              <Home
                events={events}
                search={search}
                setSearch={setSearch}
                setPage={setPage}
                setSelectedCategory={setSelectedCategory}
                onSelect={(event) => {
                  setSelectedEvent(event);
                  setPage("details");
                }}
              />
            )}

            {page === "events" && (
              <Events
                events={events}
                search={search}
                setSearch={setSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onSelect={(event) => {
                  setSelectedEvent(event);
                  setPage("details");
                }}
              />
            )}

            {page === "create" && (
              <CreateEvent
                onCreate={createEvent}
                setPage={setPage}
              />
            )}

            {page === "details" && selectedEvent && (
              <EventDetails
                event={selectedEvent}
                token={token}
                currentUser={currentUser}
                onBack={async () => {
                  await loadEvents();
                  setPage("events");
                }}
              />
            )}

            {page === "favorites" && (
              <Favorites favorites={favorites} />
            )}

            {page === "profile" && (
              <Profile
                currentUser={currentUser}
                token={token}
                onUserUpdate={setCurrentUser}
              />
            )}

            {page === "myevents" && (
              <Myevents token={token} />
            )}

            {page === "contact" && <Contact />}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
