import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, homePath } from '../auth.jsx'
import Alert from '../components/Alert.jsx'

// Test accounts for every role (these exist in database.sql).
const DEMO_ACCOUNTS = [
  { role: 'Coordinator', email: 'coordinator@dugolink.test', password: 'Coordinator123!' },
  { role: 'Donor 1 (not eligible yet)', email: 'donor1@dugolink.test', password: 'Donor123!' },
  { role: 'Donor 2 (eligible)', email: 'donor2@dugolink.test', password: 'Donor123!' },
  { role: 'Donor 3 (never donated)', email: 'donor3@dugolink.test', password: 'Donor123!' },
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Already logged in? Go straight to the home page of this role.
  if (user) return <Navigate to={homePath(user)} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const loggedIn = await login(email, password)
      navigate(homePath(loggedIn))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card narrow">
      <h1>Log in to DugoLink</h1>
      <p className="muted">Blood Donor Registry for Sta. Lumina</p>

      {location.state && location.state.registered && (
        <Alert type="ok">Registered! You can log in now.</Alert>
      )}
      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className="btn" type="submit" disabled={busy} style={{ width: '100%' }}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        New donor?{' '}
        <Link className="link" to="/register">
          Register here
        </Link>
      </p>

      {/* Required by the activity: test accounts for every role, below the form. */}
      <div className="demo">
        <h3>Demo accounts</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Email</th>
                <th>Password</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_ACCOUNTS.map((a) => (
                <tr key={a.email}>
                  <td>{a.role}</td>
                  <td>{a.email}</td>
                  <td>{a.password}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-small"
          style={{ marginTop: '0.6rem' }}
          onClick={() => {
            setEmail(DEMO_ACCOUNTS[0].email)
            setPassword(DEMO_ACCOUNTS[0].password)
          }}
        >
          Fill in the coordinator account
        </button>
      </div>
    </div>
  )
}
