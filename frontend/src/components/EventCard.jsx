import { getEventEmoji } from "../utils/eventEmoji";
import "./EventCard.css";

const IMAGE_URL = "http://localhost:3001";

function EventCard({ event, onSelect }) {
  return (
    <article className="event-card">
      {event.image ? (
        <img
          src={`${IMAGE_URL}${event.image}`}
          alt={event.title}
          className="event-card-image"
        />
      ) : (
        <div className="event-card-image-placeholder">
          {getEventEmoji(event)}
        </div>
      )}

      <div className="event-info">
        <span className="category">{event.category}</span>

        <h3>{event.title}</h3>

        <p>{event.description}</p>
        <p>📍 {event.location}</p>

        <p>
          📅 {event.date} · {event.time}
        </p>

        <button onClick={() => onSelect(event)}>Katso tapahtuma</button>
      </div>
    </article>
  );
}

export default EventCard;
