import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { NotificationProvider } from '../../context/NotificationContext'
import { navigation } from '../../routes/navigation'
import { usingMocks } from '../../services/api/client'
import { IconSlot } from '../common/Placeholder'
import { NotificationMenu, ProfileMenu } from './HeaderMenus'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { preferences, updatePreferences, setTable } = useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const section = navigation.find((item) => item.path !== '/' && pathname.startsWith(item.path)) || navigation[0]
  const recordId = pathname.startsWith('/grievances/') ? decodeURIComponent(pathname.split('/')[2]) : null
  const title = recordId ? 'Grievance details' : section.label

  useEffect(() => {
    document.title = `${title} | Loksetu`
    window.scrollTo(0, 0)
  }, [title, pathname])

  const submitSearch = (event) => {
    event.preventDefault()
    setTable('grievances', () => ({ filters: { q: search }, sort: null, page: 1 }))
    navigate('/grievances')
    setSearch('')
  }

  return (
    <NotificationProvider>
      <div className={`app ${preferences.sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Sidebar
          collapsed={preferences.sidebarCollapsed}
          open={drawerOpen}
          onNavigate={() => setDrawerOpen(false)}
          onToggle={() => updatePreferences({ sidebarCollapsed: !preferences.sidebarCollapsed })}
        />
        {drawerOpen && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />}
        <div className="workspace">
          <header className="header">
            <button type="button" className="header-button menu-button" aria-label="Open menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)}>
              <IconSlot name="menu" />
              <span className="trigger-text">Menu</span>
            </button>
            <div className="header-title">
              <h1>{title}</h1>
              <nav className="breadcrumbs" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                {section.path !== '/' && <Link to={section.path}>{section.label}</Link>}
                {recordId && <span aria-current="page">{recordId}</span>}
              </nav>
            </div>
            <form className="global-search" onSubmit={submitSearch} role="search">
              <input type="search" aria-label="Search all grievances" placeholder="Search all grievances" value={search} onChange={(event) => setSearch(event.target.value)} />
              <button type="submit" className="button button-small">Search</button>
            </form>
            <NotificationMenu />
            <ProfileMenu />
          </header>
          {usingMocks && <p className="demo-strip">Demonstration environment. All people, cases, departments, rules and AI results are sample data. Changes reset when the page is reloaded.</p>}
          <main id="main">
            <Outlet />
          </main>
        </div>
      </div>
    </NotificationProvider>
  )
}
