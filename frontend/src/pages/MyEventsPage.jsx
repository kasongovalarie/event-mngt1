import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-ZM', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  })
}

export default function MyEventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchMyEvents = () => {
    api.get('/registrations/my/events')
      .then(r => setEvents(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchMyEvents() }, [])

  const handleCancel = async (eventId) => {
    if (!confirm('Cancel your registration for this event?')) return
    try {
      await api.delete(`/registrations/${eventId}`)
      setEvents(prev => prev.filter(e => e.id !== eventId))
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel')
    }
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-inner">
          <h1>My Registrations</h1>
          <p>Events you have signed up for</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '3rem' }}>
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🎟️</div>
            <h3>No registrations yet</h3>
            <p>Browse campus events and register for ones that interest you</p>
            <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Events</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Registered On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => (
                  <tr key={event.id}>
                    <td>
                      <Link to={`/events/${event.id}`} style={{ fontWeight: 600, color: 'var(--accent-2)' }}>
                        {event.title}
                      </Link>
                    </td>
                    <td>
                      {event.category_name ? (
                        <span className="card-category" style={{ background: event.category_color || '#4F46E5' }}>
                          {event.category_name}
                        </span>
                      ) : '—'}
                    </td>
                    <td>{formatDate(event.date)}</td>
                    <td>{event.location || '—'}</td>
                    <td className="text-muted text-sm">
                      {new Date(event.registered_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(event.id)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
