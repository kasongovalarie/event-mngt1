import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

export default function AdminEventForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({
    title: '', description: '', date: '', time: '',
    location: '', capacity: 100, category_id: '',
  })
  const [poster, setPoster] = useState(null)
  const [posterPreview, setPosterPreview] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/users/categories/all').then(r => setCategories(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isEdit) return
    api.get(`/events/${id}`)
      .then(r => {
        const e = r.data
        setForm({
          title: e.title || '',
          description: e.description || '',
          date: e.date ? e.date.split('T')[0] : '',
          time: e.time || '',
          location: e.location || '',
          capacity: e.capacity || 100,
          category_id: e.category_id || '',
        })
        if (e.poster_url) setPosterPreview(e.poster_url)
      })
      .catch(() => navigate('/admin'))
      .finally(() => setFetching(false))
  }, [id])

  const handleChange = e => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
  }

  const handlePosterChange = e => {
    const file = e.target.files[0]
    if (!file) return
    setPoster(file)
    setPosterPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.title || !form.date) return setError('Title and date are required')

    setLoading(true)
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) formData.append(k, v)
      })
      if (poster) formData.append('poster', poster)

      if (isEdit) {
        await api.put(`/events/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        await api.post('/events', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }

      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save event')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <div className="loading-wrap"><div className="spinner" /></div>

  return (
    <>
      <div className="page-header">
        <div className="page-header-inner">
          <h1>{isEdit ? 'Edit Event' : 'Create New Event'}</h1>
          <p>{isEdit ? 'Update the event details below' : 'Fill in the details to publish a new campus event'}</p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 720, paddingBottom: '3rem' }}>
        <Link to="/admin" className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
          ← Back to Dashboard
        </Link>

        <div className="card" style={{ padding: '2rem' }}>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Poster upload */}
          <div className="form-group">
            <label className="form-label">Event Poster (optional)</label>
            {posterPreview && (
              <img
                src={posterPreview}
                alt="Poster preview"
                style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 10, marginBottom: '0.75rem' }}
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handlePosterChange}
              style={{ fontSize: '0.9rem' }}
            />
            <span className="form-error" style={{ color: 'var(--ink-3)' }}>
              Max 5MB · JPEG, PNG, WebP, GIF
            </span>
          </div>

          <hr className="divider" />

          {/* Title */}
          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              className="form-input"
              name="title"
              placeholder="e.g. Annual Science & Technology Fair 2025"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              name="description"
              placeholder="Tell students what this event is about..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          {/* Date & Time */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                className="form-input"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Time</label>
              <input
                className="form-input"
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Location & Capacity */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                className="form-input"
                name="location"
                placeholder="e.g. Main Hall, Block A"
                value={form.location}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Capacity</label>
              <input
                className="form-input"
                type="number"
                name="capacity"
                min="1"
                value={form.capacity}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
            >
              <option value="">— Select a category —</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <hr className="divider" />

          <div className="flex gap-2">
            <button
              className="btn btn-accent-solid"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading
                ? (isEdit ? 'Saving...' : 'Publishing...')
                : (isEdit ? '💾 Save Changes' : '🚀 Publish Event')}
            </button>
            <Link to="/admin" className="btn btn-outline">Cancel</Link>
          </div>
        </div>
      </div>
    </>
  )
}
