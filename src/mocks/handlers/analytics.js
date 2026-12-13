import { db } from '../db'
import { agents, categories, departments } from '../reference'
import { serializeGrievance } from '../serializers'
import { STATUSES } from '../../utils/constants'
import { slaState } from '../../utils/format'

const HOUR = 3600000

const months = () => {
  const today = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1)
    return { year: date.getFullYear(), month: date.getMonth(), label: date.toLocaleString('en-IN', { month: 'short', year: '2-digit' }) }
  })
}

const inMonth = (value, period) => {
  if (!value) return false
  const date = new Date(value)
  return date.getFullYear() === period.year && date.getMonth() === period.month
}

const shortName = (name) => name.replace(' (Sample)', '')

const resolvedOnTime = (record) => record.resolvedAt && record.resolvedAt <= record.slaDeadline

const performance = () => {
  const resolved = db.grievances.filter((record) => record.resolvedAt)
  const onTime = resolved.filter(resolvedOnTime).length
  return [
    { name: 'On time', value: onTime },
    { name: 'Delayed', value: resolved.length - onTime }
  ]
}

const trend = (current, previous) => (previous ? Math.round(((current - previous) / previous) * 100) : null)

export const dashboard = ({ user }) => {
  const all = db.grievances
  const window = 30 * 24 * HOUR
  const inWindow = (value, offset) => {
    const age = Date.now() - new Date(value)
    return value !== null && age >= offset * window && age < (offset + 1) * window
  }
  const compare = (test, field = 'submittedAt') => {
    const count = (offset) => all.filter((record) => test(record) && inWindow(record[field], offset)).length
    return trend(count(0), count(1))
  }
  const metric = (key, label, description, test, link, change) => ({
    key,
    label,
    description,
    link,
    value: all.filter(test).length,
    trend: change
  })
  const view = (records) => records.map((record) => serializeGrievance(record, user))
  const open = all.filter((record) => record.status !== 'Resolved')
  const departmentData = departments.map((department) => ({ name: shortName(department.name), grievances: all.filter((record) => record.department === department.name).length }))
  const busiest = [...departmentData].sort((a, b) => b.grievances - a.grievances)[0]
  const highRisk = open.filter((record) => record.delayRisk === 'High' && slaState(record) !== 'Overdue')
  return {
    metrics: [
      metric('total', 'Total grievances', 'All records received', () => true, '/grievances', compare(() => true)),
      metric('pending', 'Pending', 'Waiting for assignment or review', (r) => r.status === 'Pending', '/grievances?status=Pending'),
      metric('assigned', 'Assigned', 'With an officer, work not started', (r) => r.status === 'Assigned', '/grievances?status=Assigned'),
      metric('resolved', 'Resolved', 'Closed out by an officer', (r) => r.status === 'Resolved', '/grievances?status=Resolved', compare((r) => r.status === 'Resolved', 'resolvedAt')),
      metric('sensitive', 'Sensitive', 'Protected, human review only', (r) => r.sensitive, '/sensitive', compare((r) => r.sensitive)),
      metric('overdue', 'Overdue', 'Open and past the SLA deadline', (r) => r.status !== 'Resolved' && slaState(r) === 'Overdue', '/sla?state=Overdue')
    ],
    trends: months().map((period) => ({
      month: period.label,
      received: all.filter((record) => inMonth(record.submittedAt, period)).length,
      resolved: all.filter((record) => inMonth(record.resolvedAt, period)).length
    })),
    statusDistribution: STATUSES.map((status) => ({ name: status, value: all.filter((record) => record.status === status).length })),
    departmentVolume: departmentData,
    categoryDistribution: categories.map((category) => ({ name: category.name, grievances: all.filter((record) => record.category === category.name).length })).sort((a, b) => b.grievances - a.grievances),
    slaPerformance: performance(),
    recent: view([...all].reverse().slice(0, 6)),
    critical: view(open.filter((record) => record.priority === 'Critical').sort((a, b) => a.slaDeadline.localeCompare(b.slaDeadline)).slice(0, 5)),
    reviewQueue: view(open.filter((record) => record.review && !record.review.decision).reverse().slice(0, 5)),
    upcoming: view(open.filter((record) => new Date(record.slaDeadline) > Date.now()).sort((a, b) => a.slaDeadline.localeCompare(b.slaDeadline)).slice(0, 5)),
    activity: db.auditLogs.filter((log) => log.actorType === 'Human Officer').sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 6),
    insights: [
      `${busiest.name} has the highest volume with ${busiest.grievances} grievances.`,
      `${highRisk.length} open grievances are predicted to be at high risk of delay.`,
      `${db.incidents.filter((incident) => incident.status === 'Open').length} incident groups are open and may suit a common work order.`
    ]
  }
}

export const sla = ({ user }) => {
  const resolved = db.grievances.filter((record) => record.resolvedAt)
  const records = db.grievances.filter((record) => record.status !== 'Resolved').map((record) => serializeGrievance(record, user))
  return {
    records,
    performance: performance(),
    byDepartment: departments.map((department) => {
      const rows = db.grievances.filter((record) => record.department === department.name)
      const count = (state) => rows.filter((record) => record.status !== 'Resolved' && slaState(record) === state).length
      return { name: shortName(department.name), onTime: count('On time'), atRisk: count('At risk'), overdue: count('Overdue') }
    }),
    resolutionByMonth: months().map((period) => {
      const rows = resolved.filter((record) => inMonth(record.resolvedAt, period))
      const onTime = rows.filter(resolvedOnTime).length
      return { month: period.label, onTime, delayed: rows.length - onTime }
    }),
    complianceTrend: months().map((period) => {
      const rows = resolved.filter((record) => inMonth(record.resolvedAt, period))
      return { month: period.label, compliance: rows.length ? Math.round((rows.filter(resolvedOnTime).length / rows.length) * 100) : 0 }
    })
  }
}

export const aiOverview = () => {
  const executions = [...db.executions].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  const summaries = agents.map((agent) => {
    const runs = executions.filter((run) => run.agentKey === agent.key)
    const scored = runs.filter((run) => run.confidence !== null)
    const failures = runs.filter((run) => run.status === 'Failed').length
    return {
      key: agent.key,
      name: agent.name,
      description: agent.description,
      model: agent.model,
      status: runs.slice(0, 10).some((run) => run.status === 'Failed') ? 'Degraded' : 'Idle',
      lastRunAt: runs[0]?.startedAt || null,
      averageMs: runs.length ? Math.round(runs.reduce((sum, run) => sum + run.durationMs, 0) / runs.length) : 0,
      confidence: scored.length ? scored.reduce((sum, run) => sum + run.confidence, 0) / scored.length : null,
      processed: new Set(runs.map((run) => run.grievanceId)).size,
      successful: runs.length - failures,
      failed: failures
    }
  })
  const short = (name) => name.split(' ')[0].replace('RAG', 'RAG')
  return {
    agents: summaries,
    activity: months().map((period) => ({ month: period.label, runs: executions.filter((run) => inMonth(run.startedAt, period)).length })),
    distribution: summaries.map((agent) => ({ name: short(agent.name), runs: agent.successful + agent.failed })),
    processingTime: summaries.map((agent) => ({ name: short(agent.name), milliseconds: agent.averageMs })),
    outcomes: summaries.map((agent) => ({ name: short(agent.name), successful: agent.successful, failed: agent.failed })),
    executions
  }
}
