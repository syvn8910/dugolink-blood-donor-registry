import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { BLOOD_TYPES } from '../utils.js'
import Alert from '../components/Alert.jsx'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    blood_type: 'O+',
    barangay: '',
    contact_number: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Update one field of the form without touching the others.
  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api.post('auth/register.php', form)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card narrow">
      <h1>Register as a donor</h1>
      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="full_name">Full name</label>
          <input id="full_name" name="full_name" value={form.full_name} onChange={change} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password (at least 8 characters)</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            value={form.password}
            onChange={change}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="blood_type">Blood type</label>
          <select id="blood_type" name="blood_type" value={form.blood_type} onChange={change}>
            {BLOOD_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="barangay">Barangay</label>
          <input id="barangay" name="barangay" value={form.barangay} onChange={change} required />
        </div>
        <div className="field">
          <label htmlFor="contact_number">Contact number</label>
          <input
            id="contact_number"
            name="contact_number"
            value={form.contact_number}
            onChange={change}
            required
          />
        </div>
        <button className="btn" type="submit" disabled={busy} style={{ width: '100%' }}>
          {busy ? 'Registering…' : 'Register'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        Already registered?{' '}
        <Link className="link" to="/login">
          Log in
        </Link>
      </p>
    </div>
  )
}
