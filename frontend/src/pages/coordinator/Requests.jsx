import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import { BLOOD_TYPES } from '../../utils.js'
import Alert from '../../components/Alert.jsx'

const EMPTY_FORM = { patient_name: '', blood_type: 'O+', barangay: '' }

// Coordinator: post, edit, close/reopen and delete blood requests.
export default function Requests() {
  const [requests, setRequests] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [message, setMessage] = useState({ type: 'error', text: '' })

  async function load() {
    try {
      const data = await api.get('requests.php')
      setRequests(data.requests)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function post(e) {
    e.preventDefault()
    setMessage({ type: 'error', text: '' })
    try {
      await api.post('requests.php', form)
      setForm(EMPTY_FORM)
      setMessage({ type: 'ok', text: 'Blood request posted.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  async function saveEdit() {
    try {
      await api.put('requests.php?id=' + editId, editForm)
      setEditId(null)
      setMessage({ type: 'ok', text: 'Request updated.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  // Closing a request stops donors from responding to it.
  async function toggleStatus(r) {
    const status = r.status === 'open' ? 'closed' : 'open'
    try {
      await api.put('requests.php?id=' + r.id, { status })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  async function remove(r) {
    if (!window.confirm(`Delete the request for ${r.patient_name}? Its responses will be deleted too.`)) return
    try {
      await api.del('requests.php?id=' + r.id)
      setMessage({ type: 'ok', text: 'Request deleted.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Blood Requests</h1>
        <p className="muted">Post a request so donors can see it and respond.</p>
      </div>

      <Alert type={message.type}>{message.text}</Alert>

      <div className="card">
        <h2>Post a blood request</h2>
        <form onSubmit={post}>
          <div className="form-row">
            <div>
              <label htmlFor="patient_name">Patient name</label>
              <input
                id="patient_name"
                value={form.patient_name}
                onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="blood_type">Blood type needed</label>
              <select id="blood_type" value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })}>
                {BLOOD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="barangay">Barangay</label>
              <input
                id="barangay"
                value={form.barangay}
                onChange={(e) => setForm({ ...form, barangay: e.target.value })}
                required
              />
            </div>
            <div>
              <button className="btn" type="submit">
                Post request
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>All requests</h2>
        {!requests ? (
          <p className="center muted">Loading…</p>
        ) : requests.length === 0 ? (
          <p className="empty">No blood requests yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Blood</th>
                  <th>Barangay</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) =>
                  editId === r.id ? (
                    <tr key={r.id}>
                      <td>
                        <input value={editForm.patient_name} onChange={(e) => setEditForm({ ...editForm, patient_name: e.target.value })} />
                      </td>
                      <td>
                        <select value={editForm.blood_type} onChange={(e) => setEditForm({ ...editForm, blood_type: e.target.value })}>
                          {BLOOD_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input value={editForm.barangay} onChange={(e) => setEditForm({ ...editForm, barangay: e.target.value })} />
                      </td>
                      <td></td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-small" onClick={saveEdit}>
                            Save
                          </button>
                          <button className="btn btn-outline btn-small" onClick={() => setEditId(null)}>
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr key={r.id}>
                      <td>{r.patient_name}</td>
                      <td>
                        <span className="badge badge-blood">{r.blood_type}</span>
                      </td>
                      <td>{r.barangay}</td>
                      <td>
                        <span className={r.status === 'open' ? 'badge badge-ok' : 'badge'}>{r.status}</span>
                      </td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-outline btn-small" onClick={() => toggleStatus(r)}>
                            {r.status === 'open' ? 'Close' : 'Reopen'}
                          </button>
                          <button
                            className="btn btn-outline btn-small"
                            onClick={() => {
                              setEditId(r.id)
                              setEditForm({ patient_name: r.patient_name, blood_type: r.blood_type, barangay: r.barangay })
                            }}
                          >
                            Edit
                          </button>
                          <button className="btn btn-outline btn-small" onClick={() => remove(r)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
