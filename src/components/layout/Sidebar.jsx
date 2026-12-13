import { NavLink } from 'react-router-dom'
import { navigation } from '../../routes/navigation'
import { IconSlot, LogoSlot } from '../common/Placeholder'

export function Sidebar({ collapsed, open, onNavigate, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${open ? 'is-open' : ''}`}>
      <div className="brand">
        <LogoSlot />
        <div className="brand-text">
          <strong>Loksetu</strong>
          <span>Officer Dashboard</span>
        </div>
      </div>
      <nav aria-label="Main">
        {navigation.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={onNavigate} title={item.label}>
            <IconSlot name={item.icon} />
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <button type="button" className="sidebar-toggle" onClick={onToggle} aria-pressed={collapsed}>
        <IconSlot name={collapsed ? 'expand' : 'collapse'} />
        <span className="nav-label">Collapse menu</span>
      </button>
    </aside>
  )
}
