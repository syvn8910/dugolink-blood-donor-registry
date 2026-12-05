import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import { errorText, formatDate, today } from '../../utils.js'
import Alert from '../../components/Alert.jsx'

// Coordinator: record a donation (the API refuses it if the donor is not eligible yet),
// and edit or delete recorded donations.
export default function Donations() {
  const [donors, setDonors] = useState([])
  const [donations, setDonations] = useState(null)
  const [form, setForm] = useState({ donor_id: '', donation_date: today() })
  const [editId, setEditId] = useState(null)
  const [editDate, setEditDate] = useState('')
  const [message, setMessage] = useState({ type: 'error', text: '' })

  async function load() {
    try {
      const [donorData, donationData] = await Promise.all([api.get('donors.php'), api.get('donations.php')])
      setDonors(donorData.donors)
      setDonations(donationData.donations)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function record(e) {
    e.preventDefault()
    setMessage({ type: 'error', text: '' })
    try {
      const data = await api.post('donations.php', {
        donor_id: Number(form.donor_id),
        donation_date: form.donation_date,
      })
      setMessage({ type: 'ok', text: `Donation recorded. Next eligible date: ${formatDate(data.next_eligible_date)}.` })
      load()
    } catch (err) {
      // For a donor who is not eligible yet, this shows the date they can donate again.
      setMessage({ type: 'error', text: errorText(err) })
    }
  }

  async function saveEdit() {
    setMessage({ type: 'error', text: '' })
    try {
      await api.put('donations.php?id=' + editId, { donation_date: editDate })
      setEditId(null)
      setMessage({ type: 'ok', text: 'Donation updated.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: errorText(err) })
    }
  }

  async function remove(d) {
    if (!window.confirm(`Delete the ${formatDate(d.donation_date)} donation of ${d.donor_name}?`)) return
    try {
      await api.del('donations.php?id=' + d.id)
      setMessage({ type: 'ok', text: 'Donation deleted.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Donations</h1>
        <p className="muted">Record a donation. A donor cannot donate before their next eligible date.</p>
      </div>

      <Alert type={message.type}>{message.text}</Alert>

      <div className="card">
        <h2>Record a donation</h2>
        <form onSubmit={record}>
          <div className="form-row">
            <div>
              <label htmlFor="donor_id">Donor</label>
              <select
                id="donor_id"
                value={form.donor_id}
                onChange={(e) => setForm({ ...form, donor_id: e.target.value })}
                required
              >
                <option value="">Choose a donor…</option>
                {donors.map((d) => (
                  <option key={d.donor_id} value={d.donor_id}>
                    {d.full_name} ({d.blood_type})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="donation_date">Donation date</label>
              <input
                id="donation_date"
                type="date"
                max={today()}
                value={form.donation_date}
                onChange={(e) => setForm({ ...form, donation_date: e.target.value })}
                required
              />
            </div>
            <div>
              <button className="btn" type="submit">
                Record donation
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>All donations</h2>
        {!donations ? (
          <p className="center muted">Loading…</p>
        ) : donations.length === 0 ? (
          <p className="empty">No donations recorded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Blood</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td>{d.donor_name}</td>
                    <td>
                      <span className="badge badge-blood">{d.blood_type}</span>
                    </td>
                    <td>
                      {editId === d.id ? (
                        <input type="date" max={today()} value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                      ) : (
                        formatDate(d.donation_date)
                      )}
                    </td>
                    <td>
                      <div className="actions">
                        {editId === d.id ? (
                          <>
                            <button className="btn btn-small" onClick={saveEdit}>
                              Save
                            </button>
                            <button className="btn btn-outline btn-small" onClick={() => setEditId(null)}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn btn-outline btn-small"
                              onClick={() => {
                                setEditId(d.id)
                                setEditDate(d.donation_date)
                              }}
                            >
                              Edit
                            </button>
                            <button className="btn btn-outline btn-small" onClick={() => remove(d)}>
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
