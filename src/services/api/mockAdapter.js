import { AxiosError } from 'axios'
import * as analytics from '../../mocks/handlers/analytics'
import * as grievances from '../../mocks/handlers/grievances'
import * as system from '../../mocks/handlers/system'
import { endpoints } from '../endpoints'
import { simulation } from './simulation'

const toPattern = (builder) => {
  const path = typeof builder === 'function' ? builder(':id') : builder
  return new RegExp(`^${path.replace('%3Aid', '([^/]+)')}$`)
}

const routes = [
  ['post', endpoints.auth.login, system.login, true],
  ['post', endpoints.auth.logout, system.logout],
  ['get', endpoints.grievances.list, grievances.list],
  ['get', endpoints.grievances.detail, grievances.detail],
  ['patch', endpoints.grievances.status, grievances.updateStatus],
  ['post', endpoints.grievances.remarks, grievances.addRemark],
  ['get', endpoints.departments.reference, system.reference],
  ['put', endpoints.assignments.assign, grievances.assign],
  ['put', endpoints.sensitive.reviewer, grievances.assignReviewer],
  ['post', endpoints.sensitive.remarks, grievances.reviewRemark],
  ['post', endpoints.sensitive.decision, grievances.reviewDecision],
  ['post', endpoints.sensitive.reveal, grievances.reveal],
  ['get', endpoints.duplicates.list, system.incidents],
  ['get', endpoints.sla.overview, analytics.sla],
  ['get', endpoints.escalations.list, system.escalations],
  ['post', endpoints.escalations.create, grievances.escalate],
  ['patch', endpoints.escalations.update, grievances.updateEscalation],
  ['get', endpoints.audit.list, system.auditLogs],
  ['get', endpoints.ai.overview, analytics.aiOverview],
  ['get', endpoints.notifications.list, system.notifications],
  ['patch', endpoints.notifications.readAll, system.markAllRead],
  ['patch', endpoints.notifications.read, system.markRead],
  ['get', endpoints.analytics.dashboard, analytics.dashboard]
].map(([method, path, handler, open]) => ({ method, pattern: toPattern(path), handler, open }))

export const mockAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, config.method === 'get' ? 300 : 450))
  const respond = (status, data) => ({ status, statusText: String(status), data, headers: {}, config, request: {} })
  const reject = (status, message) => {
    throw new AxiosError(message, 'ERR_MOCK', config, {}, respond(status, { message }))
  }
  const route = routes.find((item) => item.method === config.method && item.pattern.test(config.url))
  if (!route) reject(404, `No mock handler for ${config.method.toUpperCase()} ${config.url}`)
  if (simulation.failRequests && !route.open) reject(503, 'Simulated service failure. Turn it off in Officer profile.')
  const token = String(config.headers.Authorization || '').replace('Bearer ', '')
  const user = system.userFromToken(token)
  if (!route.open && !user) reject(401, 'Your session has ended. Sign in again.')
  const [, id] = config.url.match(route.pattern)
  try {
    const body = config.data ? JSON.parse(config.data) : {}
    return respond(200, structuredClone(route.handler({ params: { id: id && decodeURIComponent(id) }, body, user })))
  } catch (error) {
    return reject(error.status || 500, error.message)
  }
}
