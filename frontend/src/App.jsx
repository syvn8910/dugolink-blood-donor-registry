import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth, homePath } from './auth.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import MyDonations from './pages/donor/MyDonations.jsx'
import OpenRequests from './pages/donor/OpenRequests.jsx'
import Donors from './pages/coordinator/Donors.jsx'
import Donations from './pages/coordinator/Donations.jsx'
import Requests from './pages/coordinator/Requests.jsx'
import Responses from './pages/coordinator/Responses.jsx'

// Only lets the right role open a page. Everyone else is sent away.
function RequireRole({ role, children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="center muted">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={homePath(user)} replace />
  return children
}

// The first page: go to the right home page, or to login.
function Home() {
  const { user, loading } = useAuth()
  if (loading) return <p className="center muted">Loading…</p>
  return <Navigate to={user ? homePath(user) : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Donor pages */}
        <Route path="/donor" element={<RequireRole role="donor"><MyDonations /></RequireRole>} />
        <Route path="/donor/requests" element={<RequireRole role="donor"><OpenRequests /></RequireRole>} />

        {/* Coordinator pages */}
        <Route path="/coordinator/donors" element={<RequireRole role="coordinator"><Donors /></RequireRole>} />
        <Route path="/coordinator/donations" element={<RequireRole role="coordinator"><Donations /></RequireRole>} />
        <Route path="/coordinator/requests" element={<RequireRole role="coordinator"><Requests /></RequireRole>} />
        <Route path="/coordinator/responses" element={<RequireRole role="coordinator"><Responses /></RequireRole>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
