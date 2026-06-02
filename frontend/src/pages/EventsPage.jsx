import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function useCountUp(target, duration = 1000) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!target) return
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target])
  return count
}

function EventCardAnimated({ event, index }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const isFull = parseInt(event.registered_count) >= parseInt(event.capacity)
  const pct = Math.min(100, Math.round((event.registered_count / event.capacity) * 100))

  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.5s ease ${index * 0.07}s, transform 0.5s ease ${index * 0.07}s`,
    }}>
      <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
        <div style={{
          background: '#fff',
          border: '1px solid #e0dbd3',
          borderRadius: 14,
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'transform 0.22s ease, box-shadow 0.22s ease',
        }}
          onMouseOver={e => {
            e.currentTarget.style.transform = 'translateY(-6px)'
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.13)'
          }}
          onMouseOut={e => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          {/* Poster */}
          {event.poster_url ? (
            <div style={{ position: 'relative', overflow: 'hidden', height: 180 }}>
              <img src={event.poster_url} alt={event.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
                onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
              />
              {isFull && (
                <div style={{
                  position: 'absolute', top: 10, right: 10,
                  background: '#e8462a', color: '#fff',
                  fontSize: '0.68rem', fontWeight: 800,
                  letterSpacing: '0.08em', padding: '4px 10px',
                  borderRadius: 6, textTransform: 'uppercase',
                }}>Full</div>
              )}
            </div>
          ) : (
            <div style={{
              height: 180, background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '3.5rem', position: 'relative', overflow: 'hidden',
            }}>
              🎓
              {isFull && (
                <div style={{
                  position: 'absolute', top: 10, right: 10,
                  background: '#e8462a', color: '#fff',
                  fontSize: '0.68rem', fontWeight: 800,
                  letterSpacing: '0.08em', padding: '4px 10px',
                  borderRadius: 6, textTransform: 'uppercase',
                }}>Full</div>
              )}
            </div>
          )}

          <div style={{ padding: '1rem 1.25rem 1.25rem' }}>
            {event.category_name && (
              <span style={{
                display: 'inline-block',
                background: event.category_color || '#4F46E5',
                color: '#fff', fontSize: '0.68rem', fontWeight: 700,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                padding: '3px 10px', borderRadius: 4, marginBottom: 8,
              }}>{event.category_name}</span>
            )}

            <div style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700, fontSize: '1rem',
              color: '#0d0d0d', marginBottom: 8, lineHeight: 1.3,
            }}>{event.title}</div>

            <div style={{ fontSize: '0.8rem', color: '#7a7a7a', display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 12 }}>
              <span>📅 {new Date(event.date).toLocaleDateString('en-ZM', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}{event.time ? ` · ${event.time}` : ''}</span>
              {event.location && <span>📍 {event.location}</span>}
            </div>

            {/* Capacity bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#7a7a7a', marginBottom: 4 }}>
                <span>{event.registered_count} registered</span>
                <span>{event.capacity} capacity</span>
              </div>
              <div style={{ height: 5, background: '#f0ede8', borderRadius: 10, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${pct}%`,
                  background: isFull ? '#e8462a' : pct > 75 ? '#f59e0b' : '#059669',
                  borderRadius: 10,
                  transition: 'width 1s ease',
                }} />
              </div>
            </div>
          </div>

          <div style={{
            padding: '0.75rem 1.25rem',
            borderTop: '1px solid #f0ede8',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{
              fontSize: '0.75rem', fontWeight: 600,
              color: isFull ? '#e8462a' : '#059669',
            }}>
              {isFull ? '● Fully Booked' : '● Open'}
            </span>
            <span style={{ color: '#e8462a', fontWeight: 700, fontSize: '0.85rem' }}>View →</span>
          </div>
        </div>
      </Link>
    </div>
  )
}

function ListRow({ event, index }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const isFull = parseInt(event.registered_count) >= parseInt(event.capacity)
  const pct = Math.min(100, Math.round((event.registered_count / event.capacity) * 100))

  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateX(0)' : 'translateX(-20px)',
      transition: `opacity 0.4s ease ${index * 0.05}s, transform 0.4s ease ${index * 0.05}s`,
    }}>
      <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
        <div style={{
          background: '#fff', border: '1px solid #e0dbd3',
          borderRadius: 12, padding: '1rem 1.25rem',
          display: 'flex', alignItems: 'center', gap: '1rem',
          transition: 'transform 0.15s, box-shadow 0.15s, border-color 0.15s',
        }}
          onMouseOver={e => {
            e.currentTarget.style.transform = 'translateX(5px)'
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'
            e.currentTarget.style.borderColor = '#e8462a'
          }}
          onMouseOut={e => {
            e.currentTarget.style.transform = 'translateX(0)'
            e.currentTarget.style.boxShadow = 'none'
            e.currentTarget.style.borderColor = '#e0dbd3'
          }}
        >
          {event.poster_url ? (
            <img src={event.poster_url} alt={event.title}
              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
          ) : (
            <div style={{
              width: 64, height: 64, borderRadius: 8, flexShrink: 0,
              background: 'linear-gradient(135deg, #1a1a2e, #0f3460)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
            }}>🎓</div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
              {event.category_name && (
                <span style={{
                  background: event.category_color || '#4F46E5',
                  color: '#fff', fontSize: '0.65rem', fontWeight: 700,
                  letterSpacing: '0.05em', textTransform: 'uppercase',
                  padding: '2px 7px', borderRadius: 4,
                }}>{event.category_name}</span>
              )}
              {isFull && (
                <span style={{ background: '#fee2e2', color: '#991b1b', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 4 }}>FULL</span>
              )}
            </div>
            <div style={{
              fontFamily: "'Syne', sans-serif", fontWeight: 700,
              fontSize: '0.95rem', color: '#0d0d0d',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>{event.title}</div>
            <div style={{ fontSize: '0.78rem', color: '#7a7a7a', marginTop: 2 }}>
              📅 {new Date(event.date).toLocaleDateString('en-ZM', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              {event.time && ` · 🕐 ${event.time}`}
              {event.location && ` · 📍 ${event.location}`}
            </div>
          </div>

          <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 90 }}>
            <div style={{ fontSize: '0.78rem', color: '#7a7a7a', marginBottom: 4 }}>
              <span style={{ fontWeight: 700, color: '#0d0d0d', fontSize: '0.9rem' }}>{event.registered_count}</span>
              <span> / {event.capacity}</span>
            </div>
            <div style={{ width: 90, height: 4, background: '#f0ede8', borderRadius: 2 }}>
              <div style={{
                width: `${pct}%`, height: '100%', borderRadius: 2,
                background: isFull ? '#e8462a' : pct > 75 ? '#f59e0b' : '#059669',
                transition: 'width 1s ease',
              }} />
            </div>
            <div style={{ fontSize: '0.68rem', color: isFull ? '#e8462a' : '#059669', fontWeight: 600, marginTop: 4 }}>
              {isFull ? 'Fully booked' : 'Open'}
            </div>
          </div>

          <span style={{ color: '#e8462a', fontSize: '1.2rem', flexShrink: 0 }}>→</span>
        </div>
      </Link>
    </div>
  )
}

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('all')
  const [view, setView] = useState('grid')
  const [sortBy, setSortBy] = useState('date_asc')
  const [headerVisible, setHeaderVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setHeaderVisible(true), 80)
    api.get('/users/categories/all').then(r => setCategories(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (search) params.search = search
    if (categoryFilter) params.category = categoryFilter
    api.get('/events', { params })
      .then(r => setEvents(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [search, categoryFilter])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const filtered = events
    .filter(e => {
      const d = new Date(e.date)
      if (dateFilter === 'upcoming') return d >= today
      if (dateFilter === 'past') return d < today
      if (dateFilter === 'today') return d.toDateString() === today.toDateString()
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date)
      if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'name') return a.title.localeCompare(b.title)
      return 0
    })

  const upcomingCount = events.filter(e => new Date(e.date) >= today).length
  const totalRegistrations = events.reduce((s, e) => s + parseInt(e.registered_count || 0), 0)
  const hasFilters = search || categoryFilter || dateFilter !== 'all'

  const clearAll = () => { setSearch(''); setCategoryFilter(''); setDateFilter('all'); setSortBy('date_asc') }

  const countEvents = useCountUp(events.length, 800)
  const countUpcoming = useCountUp(upcomingCount, 800)
  const countRegs = useCountUp(totalRegistrations, 1000)

  return (
    <>
      {/* ── Animated Header ── */}
      <div style={{
        background: '#0d0d0d',
        padding: '3rem 1.5rem 0',
        borderBottom: '3px solid #e8462a',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Animated grid background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          animation: 'gridMove 20s linear infinite',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', paddingBottom: '2rem' }}>

            <div style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.6s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{
                  display: 'inline-block', width: 8, height: 8,
                  borderRadius: '50%', background: '#e8462a',
                  animation: 'pulse 2s infinite',
                }} />
                <span style={{ color: '#e8462a', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Live</span>
              </div>
              <h1 style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 'clamp(2rem, 5vw, 3rem)',
                fontWeight: 800, color: '#fff',
                lineHeight: 1, margin: '0 0 0.5rem',
              }}>Campus Events</h1>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.9rem', margin: 0 }}>
                Discover, register, and experience campus life
              </p>
            </div>

            {/* View toggle */}
            <div style={{
              opacity: headerVisible ? 1 : 0,
              transition: 'opacity 0.6s ease 0.2s',
              display: 'flex', gap: 4,
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 10, padding: 4,
              alignSelf: 'flex-start',
            }}>
              {[{ key: 'grid', label: '⊞ Grid' }, { key: 'list', label: '☰ List' }].map(v => (
                <button key={v.key} onClick={() => setView(v.key)} style={{
                  padding: '0.45rem 1rem', borderRadius: 7,
                  border: 'none', cursor: 'pointer',
                  background: view === v.key ? '#e8462a' : 'transparent',
                  color: view === v.key ? '#fff' : 'rgba(255,255,255,0.45)',
                  fontSize: '0.82rem', fontWeight: 600,
                  transition: 'all 0.2s',
                }}>{v.label}</button>
              ))}
            </div>
          </div>

          {/* Stats bar */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1,
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '10px 10px 0 0',
            overflow: 'hidden',
            opacity: headerVisible ? 1 : 0,
            transform: headerVisible ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.6s ease 0.3s',
          }}>
            {[
              { label: 'Total Events', value: countEvents },
              { label: 'Upcoming', value: countUpcoming },
              { label: 'Registrations', value: countRegs },
            ].map(s => (
              <div key={s.label} style={{
                padding: '1rem 1.5rem',
                background: 'rgba(255,255,255,0.03)',
                textAlign: 'center',
              }}>
                <div style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: '1.6rem', fontWeight: 800,
                  color: '#fff', lineHeight: 1,
                }}>{s.value}</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* ── Filters ── */}
        <div style={{
          background: '#fff', border: '1px solid #e0dbd3',
          borderRadius: 12, padding: '1.25rem',
          marginBottom: '1rem',
          display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}>
          <input
            className="form-input"
            placeholder="🔍  Search events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 180 }}
          />
          <select className="form-select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ width: 'auto', minWidth: 150 }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="form-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)} style={{ width: 'auto', minWidth: 140 }}>
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past Events</option>
          </select>
          <select className="form-select" value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto', minWidth: 160 }}>
            <option value="date_asc">📅 Earliest First</option>
            <option value="date_desc">📅 Latest First</option>
            <option value="name">🔤 Name A→Z</option>
          </select>
          {hasFilters && (
            <button className="btn btn-outline btn-sm" onClick={clearAll}>✕ Clear all</button>
          )}
        </div>

        {/* Active filter tags */}
        {hasFilters && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1.25rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#7a7a7a', marginRight: 2 }}>Active:</span>
            {search && (
              <span style={tagStyle}>🔍 "{search}" <button onClick={() => setSearch('')} style={tagBtnStyle}>✕</button></span>
            )}
            {categoryFilter && (
              <span style={tagStyle}>🏷 {categories.find(c => String(c.id) === String(categoryFilter))?.name}
                <button onClick={() => setCategoryFilter('')} style={tagBtnStyle}>✕</button>
              </span>
            )}
            {dateFilter !== 'all' && (
              <span style={tagStyle}>📅 {dateFilter === 'today' ? 'Today' : dateFilter === 'upcoming' ? 'Upcoming' : 'Past'}
                <button onClick={() => setDateFilter('all')} style={tagBtnStyle}>✕</button>
              </span>
            )}
            <span style={{ fontSize: '0.78rem', color: '#7a7a7a', marginLeft: 'auto' }}>
              {filtered.length} event{filtered.length !== 1 ? 's' : ''} found
            </span>
          </div>
        )}

        {/* ── Results ── */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem', gap: '1rem' }}>
            <div style={{
              width: 40, height: 40,
              border: '3px solid #f0ede8',
              borderTopColor: '#e8462a',
              borderRadius: '50%',
              animation: 'spin 0.7s linear infinite',
            }} />
            <p style={{ color: '#7a7a7a', fontSize: '0.9rem' }}>Loading events...</p>
          </div>

        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: '1.2rem', marginBottom: '0.4rem' }}>No events found</h3>
            <p style={{ color: '#7a7a7a', fontSize: '0.9rem' }}>Try adjusting your filters or search terms</p>
            {hasFilters && (
              <button className="btn btn-primary" onClick={clearAll} style={{ marginTop: '1.25rem' }}>Clear filters</button>
            )}
          </div>

        ) : view === 'grid' ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.5rem',
          }}>
            {filtered.map((event, i) => (
              <EventCardAnimated key={event.id} event={event} index={i} />
            ))}
          </div>

        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {filtered.map((event, i) => (
              <ListRow key={event.id} event={event} index={i} />
            ))}
          </div>
        )}

        <div style={{ height: '3rem' }} />
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.85); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes gridMove { 0% { background-position: 0 0; } 100% { background-position: 50px 50px; } }
      `}</style>
    </>
  )
}

const tagStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 5,
  background: '#0d0d0d', color: '#fff',
  padding: '4px 10px', borderRadius: 100,
  fontSize: '0.76rem', fontWeight: 600,
}
const tagBtnStyle = {
  background: 'none', border: 'none',
  color: 'rgba(255,255,255,0.55)', cursor: 'pointer',
  padding: 0, fontSize: '0.75rem', lineHeight: 1,
}