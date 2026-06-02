import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/events" className="navbar-logo">
          Uni<span>Events</span>
        </NavLink>

        <div className="navbar-nav">
          <NavLink to="/events">Browse Events</NavLink>

          {user && <NavLink to="/my-events">My Events</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}

          {user ? (
            <>
              <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', padding: '0 0.25rem' }}>
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-sm"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register" className="btn-accent">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
