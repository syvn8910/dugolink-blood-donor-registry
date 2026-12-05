import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import Alert from '../../components/Alert.jsx'

// Donor: open blood requests, with a button to respond.
export default function OpenRequests() {
  const [requests, setRequests] = useState(null)
  const [responded, setResponded] = useState([]) // ids of requests I already answered
  const [message, setMessage] = useState({ type: 'error', text: '' })

  useEffect(() => {
    api.get('requests.php')
      .then((data) => setRequests(data.requests))
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  }, [])

  async function respond(id) {
    setMessage({ type: 'error', text: '' })
    try {
      await api.post('responses.php', { request_id: id })
      setResponded([...responded, id])
      setMessage({ type: 'ok', text: 'Response sent. The coordinator will contact you.' })
    } catch (err) {
      if (err.status === 409) setResponded([...responded, id]) // already responded or closed
      setMessage({ type: 'error', text: err.message })
    }
  }

  if (!requests) {
    return message.text ? <Alert>{message.text}</Alert> : <p className="center muted">Loading…</p>
  }

  return (
    <>
      <div className="page-head">
        <h1>Open Blood Requests</h1>
        <p className="muted">Patients who need blood right now. Respond if you can help.</p>
      </div>

      <Alert type={message.type}>{message.text}</Alert>

      {requests.length === 0 ? (
        <div className="card">
          <p className="empty">There are no open requests right now.</p>
        </div>
      ) : (
        <div className="grid">
          {requests.map((r) => (
            <div className="card" key={r.id}>
              <div>
                <span className="badge badge-blood">{r.blood_type}</span>
              </div>
              <h2>{r.patient_name}</h2>
              <p className="muted">Barangay {r.barangay}</p>
              {responded.includes(r.id) ? (
                <button className="btn btn-outline" disabled>
                  Responded ✓
                </button>
              ) : (
                <button className="btn" onClick={() => respond(r.id)}>
                  I can help
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
