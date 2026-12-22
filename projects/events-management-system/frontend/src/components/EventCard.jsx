import { Link } from 'react-router-dom';

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Date not available';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function EventCard({ event }) {
  return (
    <article className="event-card">
      <div className="event-card-body">
        <p className="event-card-date">{formatDate(event.date)}</p>
        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-location">
          <span className="label">Location:</span> {event.location}
        </p>
        {event.organizer && (
          <p className="event-card-organizer">
            <span className="label">Organizer:</span> {event.organizer.name}
          </p>
        )}
      </div>
      <div className="event-card-footer">
        <Link to={`/events/${event.id}`} className="btn btn-outline btn-small">
          View Details
        </Link>
      </div>
    </article>
  );
}

export default EventCard;
