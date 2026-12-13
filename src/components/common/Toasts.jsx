import { useApp } from '../../context/AppContext'

export function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((item) => (
        <div key={item.id} className={`toast toast-${item.tone}`}>
          <span>{item.message}</span>
          <button type="button" className="button button-small button-quiet" onClick={() => dismissToast(item.id)}>Dismiss</button>
        </div>
      ))}
    </div>
  )
}
