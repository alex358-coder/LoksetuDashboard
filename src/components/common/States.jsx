export function Skeleton({ rows = 6 }) {
  return (
    <div className="skeleton" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  )
}

export function EmptyState({ title = 'Nothing to show', message, action }) {
  return (
    <div className="state">
      <strong>{title}</strong>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <strong>Could not load this page</strong>
      <p>{message}</p>
      <button type="button" className="button" onClick={onRetry}>Try again</button>
    </div>
  )
}

export function Loadable({ query, children, rows }) {
  if (query.error) return <ErrorState message={query.error} onRetry={query.retry} />
  if (query.loading) return <Skeleton rows={rows} />
  return children(query.data)
}
