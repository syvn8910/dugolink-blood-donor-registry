import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import { BLOOD_TYPES, formatDate, isEligible } from '../../utils.js'
import Alert from '../../components/Alert.jsx'

// Coordinator: view donors, search eligible donors, edit and delete donors.
export default function Donors() {
  const [donors, setDonors] = useState(null)
  const [barangays, setBarangays] = useState([]) // choices for the barangay filter
  const [filters, setFilters] = useState({ blood_type: '', barangay: '', eligibleOnly: false })
  const [editId, setEditId] = useState(null) // donor being edited
  const [editForm, setEditForm] = useState({})
  const [message, setMessage] = useState({ type: 'error', text: '' })

  // Loads the donor list. The "eligible" search is done by the PHP API, not here.
  async function load(f = filters) {
    try {
      let path = 'donors.php'
      if (f.eligibleOnly) {
        const params = new URLSearchParams({ eligible: '1' })
        if (f.blood_type) params.set('blood_type', f.blood_type)
        if (f.barangay) params.set('barangay', f.barangay)
        path += '?' + params.toString()
      }
      const data = await api.get(path)
      let list = data.donors
      // Without the eligible search, narrow the list on this page.
      if (!f.eligibleOnly) {
        if (f.blood_type) list = list.filter((d) => d.blood_type === f.blood_type)
        if (f.barangay) list = list.filter((d) => d.barangay === f.barangay)
      }
      setDonors(list)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  // First load: also collect the barangay names from the full list.
  useEffect(() => {
    api.get('donors.php')
      .then((data) => {
        setBarangays([...new Set(data.donors.map((d) => d.barangay))].sort())
        setDonors(data.donors)
      })
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  }, [])

  function changeFilter(e) {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    const next = { ...filters, [e.target.name]: value }
    setFilters(next)
    load(next)
  }

  function startEdit(d) {
    setEditId(d.donor_id)
    setEditForm({
      full_name: d.full_name,
      email: d.email,
      blood_type: d.blood_type,
      barangay: d.barangay,
      contact_number: d.contact_number,
    })
  }

  async function saveEdit() {
    try {
      await api.put('donors.php?id=' + editId, editForm)
      setEditId(null)
      setMessage({ type: 'ok', text: 'Donor updated.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  async function remove(d) {
    if (!window.confirm(`Delete ${d.full_name}? Their account, donations and responses will be deleted too.`)) return
    try {
      await api.del('donors.php?id=' + d.donor_id)
      setMessage({ type: 'ok', text: 'Donor deleted.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Donors</h1>
        <p className="muted">Find donors who can donate right now by blood type and barangay.</p>
      </div>

      <Alert type={message.type}>{message.text}</Alert>

      <div className="card">
        <div className="form-row">
          <div>
            <label htmlFor="blood_type">Blood type</label>
            <select id="blood_type" name="blood_type" value={filters.blood_type} onChange={changeFilter}>
              <option value="">Any</option>
              {BLOOD_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="barangay">Barangay</label>
            <select id="barangay" name="barangay" value={filters.barangay} onChange={changeFilter}>
              <option value="">Any</option>
              {barangays.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <label className="check">
            <input type="checkbox" name="eligibleOnly" checked={filters.eligibleOnly} onChange={changeFilter} />
            Eligible to donate now
          </label>
        </div>
      </div>

      <div className="card">
        {!donors ? (
          <p className="center muted">Loading…</p>
        ) : donors.length === 0 ? (
          <p className="empty">No donors found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Blood</th>
                  <th>Barangay</th>
                  <th>Contact</th>
                  <th>Last donation</th>
                  <th>Next eligible</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d) =>
                  editId === d.donor_id ? (
                    <tr key={d.donor_id}>
                      <td>
                        <input value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />
                      </td>
                      <td>
                        <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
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
                      <td>
                        <input value={editForm.contact_number} onChange={(e) => setEditForm({ ...editForm, contact_number: e.target.value })} />
                      </td>
                      <td colSpan={2}></td>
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
                    <tr key={d.donor_id}>
                      <td>{d.full_name}</td>
                      <td>{d.email}</td>
                      <td>
                        <span className="badge badge-blood">{d.blood_type}</span>
                      </td>
                      <td>{d.barangay}</td>
                      <td>{d.contact_number}</td>
                      <td>{formatDate(d.last_donation_date)}</td>
                      <td>
                        {isEligible(d.next_eligible_date) ? (
                          <span className="badge badge-ok">Eligible now</span>
                        ) : (
                          formatDate(d.next_eligible_date)
                        )}
                      </td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-outline btn-small" onClick={() => startEdit(d)}>
                            Edit
                          </button>
                          <button className="btn btn-outline btn-small" onClick={() => remove(d)}>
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
