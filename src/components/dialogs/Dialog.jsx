import { useEffect, useId, useRef } from 'react'

export function Dialog({ title, onClose, children, variant = 'modal' }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const node = ref.current
    if (!node.open) node.showModal()
    return () => node.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialog dialog-${variant}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => event.target === ref.current && onClose()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="button button-small" onClick={onClose}>Close</button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
