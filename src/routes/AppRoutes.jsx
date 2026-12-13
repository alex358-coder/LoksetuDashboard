import { lazy, Suspense } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { EmptyState, Skeleton } from '../components/common/States'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/Login/Login'

const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'))
const Grievances = lazy(() => import('../pages/Grievances/Grievances'))
const GrievanceDetails = lazy(() => import('../pages/GrievanceDetails/GrievanceDetails'))
const SensitiveCases = lazy(() => import('../pages/SensitiveCases/SensitiveCases'))
const DuplicateIncidents = lazy(() => import('../pages/DuplicateIncidents/DuplicateIncidents'))
const DepartmentAssignment = lazy(() => import('../pages/DepartmentAssignment/DepartmentAssignment'))
const SLAMonitoring = lazy(() => import('../pages/SLAMonitoring/SLAMonitoring'))
const Escalations = lazy(() => import('../pages/Escalations/Escalations'))
const AuditLogs = lazy(() => import('../pages/AuditLogs/AuditLogs'))
const AIMonitoring = lazy(() => import('../pages/AIMonitoring/AIMonitoring'))
const OfficerProfile = lazy(() => import('../pages/OfficerProfile/OfficerProfile'))

const pages = [
  ['/', Dashboard],
  ['/grievances', Grievances],
  ['/grievances/:id', GrievanceDetails],
  ['/sensitive', SensitiveCases],
  ['/duplicates', DuplicateIncidents],
  ['/assignments', DepartmentAssignment],
  ['/sla', SLAMonitoring],
  ['/escalations', Escalations],
  ['/audit', AuditLogs],
  ['/ai-agents', AIMonitoring],
  ['/profile', OfficerProfile]
]

function Protected() {
  const { officer } = useAuth()
  const location = useLocation()
  if (!officer) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  return <Outlet />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}>
        <Route element={<AppLayout />}>
          {pages.map(([path, Page]) => (
            <Route key={path} path={path} element={<Suspense fallback={<Skeleton />}><Page /></Suspense>} />
          ))}
          <Route path="*" element={<EmptyState title="Page not found" message="The address does not match any page." action={<Link className="button" to="/">Go to dashboard</Link>} />} />
        </Route>
      </Route>
    </Routes>
  )
}
