import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-ZM', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })
}

export default function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [registered, setRegistered] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(r => setEvent(r.data))
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!user) return
    api.get('/registrations/my/events')
      .then(r => setRegistered(r.data.some(e => String(e.id) === String(id))))
      .catch(() => {})
  }, [id, user])

  const handleRegister = async () => {
    setActionLoading(true)
    setMessage(null)
    try {
      await api.post(`/registrations/${id}`)
      setRegistered(true)
      setEvent(prev => ({ ...prev, registered_count: parseInt(prev.registered_count) + 1 }))
      setMessage({ type: 'success', text: '✅ Successfully registered!' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Registration failed' })
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!confirm('Cancel your registration?')) return
    setActionLoading(true)
    try {
      await api.delete(`/registrations/${id}`)
      setRegistered(false)
      setEvent(prev => ({ ...prev, registered_count: Math.max(0, parseInt(prev.registered_count) - 1) }))
      setMessage({ type: 'success', text: 'Registration cancelled.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to cancel' })
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this event? This cannot be undone.')) return
    try {
      await api.delete(`/events/${id}`)
      navigate('/events')
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Delete failed' })
    }
  }

  if (loading) return <div className="loading-wrap"><div className="spinner" /></div>
  if (!event) return null

  const isFull = parseInt(event.registered_count) >= parseInt(event.capacity)

  return (
    <div className="container" style={{ maxWidth: 780, paddingTop: '2.5rem', paddingBottom: '3rem' }}>
      <Link to="/events" className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
        ← Back to Events
      </Link>

      <div className="card" style={{ overflow: 'visible' }}>
        {event.poster_url ? (
          <img
            src={event.poster_url}
            alt={event.title}
            style={{ width: '100%', height: 320, objectFit: 'cover', borderRadius: '14px 14px 0 0' }}
          />
        ) : (
          <div style={{ height: 200, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem', borderRadius: '14px 14px 0 0' }}>
            🎓
          </div>
        )}

        <div style={{ padding: '2rem' }}>
          {event.category_name && (
            <span className="card-category" style={{ background: event.category_color || '#4F46E5' }}>
              {event.category_name}
            </span>
          )}

          <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', margin: '0.5rem 0 1.5rem' }}>
            {event.title}
          </h1>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { icon: '📅', label: 'Date', value: formatDate(event.date) },
              { icon: '🕐', label: 'Time', value: event.time || 'TBA' },
              { icon: '📍', label: 'Location', value: event.location || 'TBA' },
              { icon: '👥', label: 'Capacity', value: `${event.registered_count} / ${event.capacity} registered` },
              { icon: '🧑‍💼', label: 'Organizer', value: event.organizer || 'University' },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ padding: '0.85rem', background: 'var(--surface)', borderRadius: 10 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-3)', fontWeight: 600, marginBottom: '0.2rem' }}>{icon} {label}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{value}</div>
              </div>
            ))}
          </div>

          {event.description && (
            <>
              <hr className="divider" />
              <h3 style={{ marginBottom: '0.75rem', fontFamily: 'var(--font-head)' }}>About this event</h3>
              <p style={{ color: 'var(--ink-2)', lineHeight: 1.8 }}>{event.description}</p>
            </>
          )}

          <hr className="divider" />

          {message && (
            <div className={`alert alert-${message.type}`}>{message.text}</div>
          )}

          <div className="flex gap-2 items-center" style={{ flexWrap: 'wrap' }}>
            {user ? (
              registered ? (
                <button onClick={handleCancel} disabled={actionLoading} className="btn btn-danger">
                  {actionLoading ? 'Cancelling...' : '✕ Cancel Registration'}
                </button>
              ) : isFull ? (
                <span className="badge badge-full" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Event Fully Booked</span>
              ) : (
                <button onClick={handleRegister} disabled={actionLoading} className="btn btn-accent-solid">
                  {actionLoading ? 'Registering...' : '✓ Register for Event'}
                </button>
              )
            ) : (
              <Link to="/login" className="btn btn-accent-solid">Login to Register</Link>
            )}

            {isAdmin && (
              <div className="flex gap-1" style={{ marginLeft: 'auto' }}>
                <Link to={`/admin/events/${id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                <button onClick={handleDelete} className="btn btn-danger btn-sm">Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
