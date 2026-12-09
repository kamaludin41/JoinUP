
import { useEffect, useState } from "react";
import { getEventEmoji } from "../utils/eventEmoji";
import "./Myevents.css";

const API_URL = "http://localhost:3001/api";

function Myevents({ token }) {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [cancellingId, setCancellingId] = useState(null);

  // Confirmation modal
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  function formatEventDate(dateString) {
    const date = new Date(dateString);

    return {
      day: date.getDate() + "." + (date.getMonth() + 1),
      weekday: date.toLocaleDateString("fi-FI", {
        weekday: "long",
      }),
    };
  }

  // Notification disappears after 3 seconds
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  // Load registrations
  useEffect(() => {
    let cancelled = false;

    async function loadRegistrations() {
      if (!token) {
        setError("Kirjaudu sisään nähdäksesi ilmoittautumisesi.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/my-registrations`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Tapahtumien hakeminen epäonnistui."
          );
        }

        if (!cancelled) {
          setRegistrations(data);
          setError("");
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRegistrations();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Open confirmation popup
  function openCancelModal(event) {
    setSelectedEvent(event);
    setMessage("");
    setError("");
    setShowCancelModal(true);
  }

  // Cancel registration after confirmation
  async function confirmCancelRegistration() {
    if (!selectedEvent || cancellingId) return;

    const event = selectedEvent;

    setCancellingId(event.id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/events/${event.id}/register`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Ilmoittautumisen peruminen epäonnistui."
        );
      }

      // Remove cancelled registration immediately
      setRegistrations((previous) =>
        previous.filter(
          (registration) =>
            String(registration.event?.id) !== String(event.id)
        )
      );

      setShowCancelModal(false);
      setSelectedEvent(null);
      setMessage("Ilmoittautuminen peruttu onnistuneesti!");
    } catch (error) {
      setError(error.message || "Palvelimeen ei saatu yhteyttä.");
      setShowCancelModal(false);
      setSelectedEvent(null);
    } finally {
      setCancellingId(null);
    }
  }

  // Today's date
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Upcoming events
  const upcomingEvents = registrations.filter((registration) => {
    const eventDate = new Date(registration.event.date);
    return !isNaN(eventDate.getTime()) && eventDate >= today;
  });

  // Past events
  const pastEvents = registrations.filter((registration) => {
    const eventDate = new Date(registration.event.date);
    return !isNaN(eventDate.getTime()) && eventDate < today;
  });

  // Selected tab events
  const displayedEvents =
    activeTab === "upcoming" ? upcomingEvents : pastEvents;

  const groupedEvents = displayedEvents.reduce((groups, registration) => {
    const date = registration.event.date;

    if (!groups[date]) {
      groups[date] = [];
    }

    groups[date].push(registration);

    return groups;
  }, {});

  const sortedDates = Object.keys(groupedEvents).sort((a, b) => {
    return activeTab === "upcoming"
      ? new Date(a) - new Date(b)
      : new Date(b) - new Date(a);
  });

  if (loading) {
    return (
      <main className="container section my-events-page">
        Ladataan ilmoittautumisia...
      </main>
    );
  }

  return (
    <main className="container section my-events-page">
      <h1>My Events</h1>
      <p>Tapahtumat, joihin olet ilmoittautunut.</p>

      {/* NOTIFICATION */}
      {message && (
        <div
          className={`event-toast ${
            message.includes("onnist")
              ? "event-toast-success"
              : "event-toast-error"
          }`}
          role="status"
        >
          <span className="event-toast-icon">
            {message.includes("onnist") ? "✓" : "!"}
          </span>
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="event-toast event-toast-error" role="alert">
          <span className="event-toast-icon">!</span>
          <span>{error}</span>
        </div>
      )}

      {/* TABS */}
      <div className="my-events-tabs">
        <button
          className={activeTab === "upcoming" ? "active" : ""}
          onClick={() => setActiveTab("upcoming")}
        >
          Upcoming ({upcomingEvents.length})
        </button>

        <button
          className={activeTab === "past" ? "active" : ""}
          onClick={() => setActiveTab("past")}
        >
          Past ({pastEvents.length})
        </button>
      </div>

      {!error && registrations.length === 0 && (
        <p>Et ole vielä ilmoittautunut yhteenkään tapahtumaan.</p>
      )}

      {!error && registrations.length > 0 && displayedEvents.length === 0 && (
        <p>
          {activeTab === "upcoming"
            ? "Ei tulevia tapahtumia."
            : "Ei menneitä tapahtumia."}
        </p>
      )}

      {/* EVENTS */}
      <div className="events-by-date">
        {sortedDates.map((date) => {
          const formatted = formatEventDate(date);

          return (
            <section className="event-date-group" key={date}>
              <div className="event-date-heading">
                <h2>{formatted.day}</h2>
                <p>{formatted.weekday}</p>
              </div>

              <div className="events-grid">
                {groupedEvents[date].map((registration) => {
                  const event = registration.event;

                  if (!event) return null;

                  return (
                    <article className="event-card" key={registration.id}>
                      {event.image ? (
                        <img
                          src={`http://localhost:3001${event.image}`}
                          alt={event.title}
                          className="event-card-image"
                        />
                      ) : (
                        <div className="event-emoji">
                          {getEventEmoji(event)}
                        </div>
                      )}

                      <h2>{event.title}</h2>

                      <p>📍 {event.location}</p>
                      <p>🕒 {event.time}</p>

                      {activeTab === "upcoming" ? (
                        <>
                          <p>✓ Olet ilmoittautunut tähän tapahtumaan</p>

                          <button
                            type="button"
                            className="cancel-registration-button"
                            onClick={() => openCancelModal(event)}
                            disabled={cancellingId === event.id}
                          >
                            Peru ilmoittautuminen
                          </button>
                        </>
                      ) : (
                        <p>✓ Tapahtuma on päättynyt</p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* CANCEL REGISTRATION MODAL - SAME AS EVENT DETAILS */}
      {showCancelModal && selectedEvent && (
        <div
          className="joinup-modal-overlay"
          onClick={() => {
            if (!cancellingId) {
              setShowCancelModal(false);
              setSelectedEvent(null);
            }
          }}
        >
          <div
            className="joinup-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="joinup-modal-icon">✕</div>

            <h2 id="cancel-modal-title">
              Peru ilmoittautuminen?
            </h2>

            <p>
              Haluatko varmasti perua ilmoittautumisesi tapahtumaan{" "}
              <strong>{selectedEvent.title}</strong>?
            </p>

            <div className="joinup-modal-actions">
              <button
                type="button"
                className="joinup-modal-back"
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedEvent(null);
                }}
                disabled={!!cancellingId}
              >
                Takaisin
              </button>

              <button
                type="button"
                className="joinup-modal-confirm"
                onClick={confirmCancelRegistration}
                disabled={!!cancellingId}
              >
                {cancellingId ? "Perutaan..." : "Kyllä, peru"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default Myevents;
