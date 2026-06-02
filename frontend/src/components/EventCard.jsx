import { Link } from 'react-router-dom'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-ZM', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  })
}

export default function EventCard({ event }) {
  const isFull = parseInt(event.registered_count) >= parseInt(event.capacity)

  return (
    <div className="card">
      {event.poster_url ? (
        <img
          src={event.poster_url}
          alt={event.title}
          className="card-poster"
          style={{ display: 'block' }}
        />
      ) : (
        <div className="card-poster">🎓</div>
      )}

      <div className="card-body">
        {event.category_name && (
          <span
            className="card-category"
            style={{ background: event.category_color || '#4F46E5' }}
          >
            {event.category_name}
          </span>
        )}
        <div className="card-title">{event.title}</div>
        <div className="card-meta">
          <span>📅 {formatDate(event.date)}{event.time ? ` · ${event.time}` : ''}</span>
          {event.location && <span>📍 {event.location}</span>}
          <span>👤 {event.registered_count || 0} / {event.capacity} registered</span>
        </div>
      </div>

      <div className="card-footer">
        {isFull
          ? <span className="badge badge-full">Fully Booked</span>
          : <span className="badge badge-open">Open</span>
        }
        <Link to={`/events/${event.id}`} className="btn btn-sm btn-primary">
          View →
        </Link>
      </div>
    </div>
  )
}
