import { db } from '../db'
import { assert } from '../errors'
import { categories, demoAccounts, departments, officers, supervisors } from '../reference'
import { serializeGrievance } from '../serializers'

const profileOf = (account) => ({ ...officers.find((item) => item.id === account.officerId) })

export const userFromToken = (token) => {
  const account = demoAccounts.find((item) => token === `demo-token-${item.officerId}`)
  return account ? profileOf(account) : null
}

export const login = ({ body }) => {
  const account = demoAccounts.find((item) => item.username === body.username.trim().toLowerCase() && item.password === body.password)
  assert(account, 'Invalid credentials. Check the username and password and try again.', 401)
  return { token: `demo-token-${account.officerId}`, officer: profileOf(account) }
}

export const logout = () => ({ ok: true })

export const reference = () => ({
  departments,
  officers,
  supervisors,
  categories: categories.map(({ name, department, slaHours }) => ({ name, department, slaHours }))
})

export const incidents = ({ user }) =>
  db.incidents.map((incident) => ({
    ...structuredClone(incident),
    count: incident.matches.length,
    members: incident.matches.map((match) => ({ ...match, grievance: serializeGrievance(db.grievances.find((record) => record.id === match.grievanceId), user) }))
  }))

export const escalations = () =>
  db.escalations
    .map((escalation) => {
      const grievance = db.grievances.find((record) => record.id === escalation.grievanceId)
      return { ...structuredClone(escalation), priority: grievance.priority, overdue: grievance.status !== 'Resolved' && new Date(grievance.slaDeadline) < Date.now() }
    })
    .reverse()

export const auditLogs = ({ user }) => {
  const restricted = new Set(user.canViewProtected ? [] : db.grievances.filter((record) => record.sensitive).map((record) => record.id))
  return db.auditLogs
    .map((log) => (restricted.has(log.grievanceId) ? { ...log, explanation: 'Restricted' } : log))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
}

export const notifications = () => structuredClone(db.notifications).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export const markRead = ({ params }) => {
  const item = db.notifications.find((entry) => entry.id === params.id)
  assert(item, 'Notification was not found.', 404)
  item.read = true
  return { ok: true }
}

export const markAllRead = () => {
  db.notifications.forEach((item) => {
    item.read = true
  })
  return { ok: true }
}
