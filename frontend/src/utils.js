export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

// Today as YYYY-MM-DD in the local time zone (the format the API and <input type="date"> use).
export function today() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// 2026-11-20  ->  Nov 20, 2026
export function formatDate(value) {
  if (!value) return '—'
  return new Date(value + 'T00:00:00').toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// A donor can donate if they never donated, or the next eligible date is today or earlier.
export function isEligible(nextEligibleDate) {
  return !nextEligibleDate || nextEligibleDate <= today()
}

// Message for an API error. The "not eligible yet" error also carries the next eligible date.
export function errorText(error) {
  if (error.data && error.data.next_eligible_date) {
    return `${error.message} Next eligible date: ${formatDate(error.data.next_eligible_date)}.`
  }
  return error.message
}
