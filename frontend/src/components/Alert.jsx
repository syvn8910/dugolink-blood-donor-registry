// A small message box. Shows nothing when there is no message.
// type: 'error' (crimson) or 'ok' (green)
export default function Alert({ type = 'error', children }) {
  if (!children) return null
  return <div className={`alert alert-${type}`}>{children}</div>
}
