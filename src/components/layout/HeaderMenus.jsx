import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { formatDateTime } from '../../utils/format'
import { IconSlot } from '../common/Placeholder'
import { EmptyState } from '../common/States'
import photo from '../../assets/officer.png'

function Dropdown({ label, trigger, className, children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const location = useLocation()

  useEffect(() => setOpen(false), [location])

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !ref.current.contains(event.target))) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="dropdown" ref={ref}>
      <button type="button" className="header-button" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && <div className={`dropdown-panel ${className || ''}`}>{children}</div>}
    </div>
  )
}

export function NotificationMenu() {
  const { notifications, unread, error, markRead, markAllRead } = useNotifications()
  return (
    <Dropdown
      label={`Notifications, ${unread} unread`}
      className="notification-panel"
      trigger={
        <>
          <IconSlot name="bell" />
          <span className="trigger-text">Notifications</span>
          {unread > 0 && <span className="count">{unread}</span>}
        </>
      }
    >
      <header className="dropdown-head">
        <strong>Notifications</strong>
        <button type="button" className="button button-small" onClick={markAllRead} disabled={!unread}>Mark all as read</button>
      </header>
      {error && <p className="notice notice-bad">{error}</p>}
      {!error && !notifications.length && <EmptyState message="You have no notifications." />}
      <ul>
        {notifications.map((item) => (
          <li key={item.id} className={item.read ? '' : 'is-unread'}>
            <Link to={item.link} onClick={() => !item.read && markRead(item.id)}>
              <span className="muted">{item.type}{item.read ? '' : ', unread'}</span>
              <strong>{item.title}</strong>
              <span>{item.message}</span>
              <time className="muted">{formatDateTime(item.createdAt)}</time>
            </Link>
            {!item.read && (
              <button type="button" className="button button-small button-quiet" onClick={() => markRead(item.id)}>Mark as read</button>
            )}
          </li>
        ))}
      </ul>
    </Dropdown>
  )
}

export function ProfileMenu() {
  const { officer, logout } = useAuth()
  return (
    <Dropdown
      label="Officer account menu"
      trigger={
        <>
          <img className="avatar" src={photo} alt="" style={{ objectFit: 'cover', border: 'none' }} />
          <span className="trigger-text">{officer.name}</span>
        </>
      }
    >
      <div className="dropdown-head profile-head">
        <strong>{officer.name}</strong>
        <span className="muted">{officer.designation}</span>
      </div>
      <Link className="menu-item" to="/profile">Profile settings</Link>
      <button type="button" className="menu-item" onClick={logout}>Log out</button>
    </Dropdown>
  )
}
