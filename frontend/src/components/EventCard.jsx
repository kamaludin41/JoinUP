
import "./eventCard.css";
import { getEventEmoji } from "../utils/eventEmoji";

const BACKEND_URL = "http://localhost:3001";

function getEventImageUrl(event) {
  const image =
    event?.image ||
    event?.image_url ||
    event?.imageUrl ||
    "";

  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${BACKEND_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

function EventCard({ event, onSelect }) {
  const imageUrl = getEventImageUrl(event);

  return (
    <article className="event-card">
      <div className="event-card-image">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={event.title || "Tapahtumakuva"}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.parentElement.classList.add("no-image");
            }}
          />
        ) : null}

        {!imageUrl && (
          <div className="event-card-no-image">
            <span className="event-card-emoji">
              {getEventEmoji(event)}
            </span>
          </div>
        )}
      </div>

      <div className="event-info">
        <span className="category">{event.category}</span>

        <h3>{event.title}</h3>

        <p>📍 {event.location}</p>

        <p>📅 {event.date} · {event.time}</p>

        <button type="button" onClick={() => onSelect(event)}>
          Katso tapahtuma
        </button>
      </div>
    </article>
  );
}

export default EventCard;
