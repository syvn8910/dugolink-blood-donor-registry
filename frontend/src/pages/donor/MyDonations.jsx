import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import { formatDate, isEligible } from '../../utils.js'
import Alert from '../../components/Alert.jsx'

// Donor: my own donations and the date I can donate again.
export default function MyDonations() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('donations.php?me=1')
      .then(setData)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <Alert>{error}</Alert>
  if (!data) return <p className="center muted">Loading…</p>

  const eligible = isEligible(data.next_eligible_date)

  return (
    <>
      <div className="page-head">
        <h1>My Donations</h1>
      </div>

      <div className={eligible ? 'banner ok' : 'banner'}>
        {eligible ? (
          <strong>You can donate now. Thank you for helping!</strong>
        ) : (
          <>
            <div>Next eligible donation date</div>
            <strong>{formatDate(data.next_eligible_date)}</strong>
          </>
        )}
      </div>

      <div className="card">
        <h2>Donation history</h2>
        {data.donations.length === 0 ? (
          <p className="empty">You have no recorded donations yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.donations.map((d) => (
                  <tr key={d.id}>
                    <td>{formatDate(d.donation_date)}</td>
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
