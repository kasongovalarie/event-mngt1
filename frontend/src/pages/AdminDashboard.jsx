import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-ZM', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export default function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  const fetchEvents = () => {
    api.get('/events')
      .then(r => setEvents(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchEvents() }, [])

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    try {
      await api.delete(`/events/${id}`)
      setEvents(prev => prev.filter(e => e.id !== id))
      setMessage({ type: 'success', text: `"${title}" deleted.` })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Delete failed' })
    }
  }

  const totalRegistrations = events.reduce((sum, e) => sum + parseInt(e.registered_count || 0), 0)

  return (
    <>
      <div className="page-header">
        <div className="page-header-inner">
          <h1>Admin Dashboard</h1>
          <p>Manage all campus events</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '3rem' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            { label: 'Total Events', value: events.length, icon: '🗓️' },
            { label: 'Total Registrations', value: totalRegistrations, icon: '🎟️' },
            { label: 'Upcoming', value: events.filter(e => new Date(e.date) >= new Date()).length, icon: '📅' },
            { label: 'Past Events', value: events.filter(e => new Date(e.date) < new Date()).length, icon: '✅' },
          ].map(s => (
            <div key={s.label} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: '1.2rem' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '0.35rem' }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', fontWeight: 800, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-3)', marginTop: '0.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Header row */}
        <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.25rem' }}>All Events</h2>
          <Link to="/admin/events/new" className="btn btn-accent-solid">+ New Event</Link>
        </div>

        {message && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📭</div>
            <h3>No events yet</h3>
            <Link to="/admin/events/new" className="btn btn-accent-solid" style={{ marginTop: '1rem' }}>Create First Event</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Registrations</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => (
                  <tr key={event.id}>
                    <td style={{ fontWeight: 600, maxWidth: 220 }}>{event.title}</td>
                    <td>
                      {event.category_name ? (
                        <span className="card-category" style={{ background: event.category_color || '#4F46E5' }}>
                          {event.category_name}
                        </span>
                      ) : '—'}
                    </td>
                    <td>{formatDate(event.date)}</td>
                    <td className="text-muted">{event.location || '—'}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{event.registered_count}</span>
                      <span className="text-muted"> / {event.capacity}</span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Link to={`/events/${event.id}`} className="btn btn-outline btn-sm">View</Link>
                        <Link to={`/admin/events/${event.id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(event.id, event.title)}
                        >
                          Delete
                        </button>
                      </div>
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
