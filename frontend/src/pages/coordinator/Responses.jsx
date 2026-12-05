import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import Alert from '../../components/Alert.jsx'

// Coordinator: which donors responded to which blood request, with contact numbers.
export default function Responses() {
  const [responses, setResponses] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('responses.php')
      .then((data) => setResponses(data.responses))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <>
      <div className="page-head">
        <h1>Responses</h1>
        <p className="muted">Donors who said they can help with a blood request.</p>
      </div>

      <Alert>{error}</Alert>

      <div className="card">
        {!responses ? (
          !error && <p className="center muted">Loading…</p>
        ) : responses.length === 0 ? (
          <p className="empty">No responses yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Needs</th>
                  <th>Donor</th>
                  <th>Donor blood</th>
                  <th>Barangay</th>
                  <th>Contact</th>
                </tr>
              </thead>
              <tbody>
                {responses.map((r) => (
                  <tr key={r.id}>
                    <td>{r.patient_name}</td>
                    <td>
                      <span className="badge badge-blood">{r.request_blood_type}</span>
                    </td>
                    <td>{r.donor_name}</td>
                    <td>
                      <span className="badge">{r.donor_blood_type}</span>
                    </td>
                    <td>{r.barangay}</td>
                    <td>{r.contact_number}</td>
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
