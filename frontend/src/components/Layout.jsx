import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth, homePath } from '../auth.jsx'

// Links shown in the top bar for each role.
const DONOR_LINKS = [
  { to: '/donor', label: 'My Donations' },
  { to: '/donor/requests', label: 'Open Requests' },
]
const COORDINATOR_LINKS = [
  { to: '/coordinator/donors', label: 'Donors' },
  { to: '/coordinator/donations', label: 'Donations' },
  { to: '/coordinator/requests', label: 'Blood Requests' },
  { to: '/coordinator/responses', label: 'Responses' },
]

// Same check as the template: the staging site has "-dev." in its address.
const isStaging = window.location.hostname.includes('-dev.')

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  const links = !user ? [] : user.role === 'coordinator' ? COORDINATOR_LINKS : DONOR_LINKS

  return (
    <>
      {isStaging && <div className="staging">STAGING: this is your dev branch, not the released version</div>}
      <header className="topbar">
        <div className="topbar-inner">
          <Link to={user ? homePath(user) : '/login'} className="brand">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z" />
            </svg>
            DugoLink
          </Link>

          <nav className="nav">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end className={({ isActive }) => (isActive ? 'active' : '')}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {user && (
            <div className="who">
              <span>
                {user.full_name} ({user.role})
              </span>
              <button className="btn btn-small" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </>
  )
}
