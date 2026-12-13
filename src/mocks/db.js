import { agents, categories, citizenNames, localities, officers, supervisors } from './reference'

const HOUR = 3600000
const DAY = 24 * HOUR
const NOW = Date.now()

let seed = 41
const random = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const between = (min, max) => min + random() * (max - min)
const pick = (list) => list[Math.floor(random() * list.length)]
const iso = (time) => new Date(Math.min(time, NOW)).toISOString()
const round = (value) => Math.round(value * 100) / 100
const officersOf = (department) => officers.filter((item) => item.department === department)

const weightedCategory = () => {
  let target = random() * categories.reduce((sum, item) => sum + item.weight, 0)
  return categories.find((item) => (target -= item.weight) < 0) || categories[0]
}

export const db = {
  grievances: [],
  incidents: [],
  escalations: [],
  auditLogs: [],
  executions: [],
  notifications: [],
  sequence: { audit: 0, execution: 0, escalation: 0, notification: 0 }
}

const nextId = (kind, prefix) => `${prefix}-${String(++db.sequence[kind]).padStart(5, '0')}`

export const writeAudit = (entry) => {
  db.auditLogs.push({
    id: nextId('audit', 'LOG'),
    timestamp: new Date().toISOString(),
    actorType: 'Human Officer',
    agent: null,
    model: null,
    confidence: null,
    rule: 'Officer authority (demo)',
    result: 'Success',
    ...entry
  })
}

export const notify = (type, title, message, link, time = Date.now(), read = false) => {
  db.notifications.unshift({ id: nextId('notification', 'NTF'), type, title, message, link, createdAt: new Date(time).toISOString(), read })
}

const runAgent = (agent, record, time, explanation, rule, confidence) => {
  const failed = random() < 0.025
  const durationMs = Math.round(agent.baseMs * between(0.7, 1.8))
  const execution = {
    id: nextId('execution', 'RUN'),
    agentKey: agent.key,
    agentName: agent.name,
    grievanceId: record.id,
    startedAt: iso(time),
    durationMs,
    status: failed ? 'Failed' : 'Success',
    confidence: failed ? null : confidence,
    error: failed ? pick(['Model response timed out (demo)', 'Retrieval index unavailable (demo)', 'Schema validation failed (demo)']) : null,
    traceId: `demo-trace-${db.sequence.execution.toString(16).padStart(6, '0')}`,
    spans: [
      { name: 'load-input', durationMs: Math.round(durationMs * 0.12) },
      { name: 'model-call', durationMs: Math.round(durationMs * 0.7) },
      { name: 'validate-output', durationMs: Math.round(durationMs * 0.18) }
    ]
  }
  db.executions.push(execution)
  writeAudit({
    timestamp: execution.startedAt,
    actorType: 'AI_SYSTEM',
    actor: agent.name,
    agent: agent.name,
    model: agent.model,
    confidence: execution.confidence,
    action: `${agent.name.replace(' Agent', '')} run`,
    grievanceId: record.id,
    rule,
    result: execution.status,
    explanation: failed ? `${execution.error}. The case was left for manual handling.` : explanation
  })
}

const buildGrievance = (index, options) => {
  const category = options.category || weightedCategory()
  const issue = options.issue || pick(category.issues)
  const submitted = options.submitted
  const age = (NOW - submitted) / DAY
  const sensitive = Boolean(category.sensitive)
  const confidence = round(random() < 0.07 ? between(0.48, 0.68) : between(0.76, 0.97))
  const priority = sensitive ? pick(['Critical', 'High']) : pick(['Critical', 'High', 'High', 'Medium', 'Medium', 'Medium', 'Low', 'Low'])
  const needsReview = sensitive || confidence < 0.7
  const deadline = submitted + category.slaHours * HOUR
  const reviewedEarlier = needsReview && age > 20
  const awaitingReview = needsReview && !reviewedEarlier
  const resolved = !awaitingReview && !options.open && random() < (age > 25 ? 0.96 : age > 7 ? 0.84 : age > 2 ? 0.42 : 0.12)
  const resolvedAt = resolved ? Math.min(submitted + category.slaHours * HOUR * between(0.3, 1.3), NOW - HOUR) : null
  let status = 'Pending'
  if (resolved) status = 'Resolved'
  else if (!awaitingReview) status = pick(['Pending', 'Assigned', 'Assigned', 'In Progress', 'In Progress'])
  const assignee = status === 'Pending' && !reviewedEarlier ? null : pick(officersOf(category.department))
  const assignedByAi = Boolean(assignee) && !needsReview && random() < 0.65
  if (reviewedEarlier && status === 'Pending') status = 'Assigned'
  const locality = options.locality || pick(localities)
  const delayProbability = resolved ? null : round(deadline < NOW + 2 * DAY ? between(0.55, 0.93) : between(0.08, 0.6))
  const citizen = pick(citizenNames)
  return {
    id: `LS-2026-${String(1000 + index)}`,
    title: issue[1],
    description: issue[2],
    originalText: issue[3] && random() < 0.5 ? issue[3] : null,
    category: category.name,
    subcategory: issue[0],
    department: status === 'Pending' && awaitingReview ? null : category.department,
    priority,
    urgency: priority === 'Critical' ? 'Immediate' : priority === 'High' ? 'Urgent' : 'Routine',
    status,
    sensitive,
    identityProtected: sensitive,
    citizen: {
      name: citizen,
      phone: `98XXXXXX${Math.floor(between(10, 99))}`,
      channel: pick(['Mobile app', 'Mobile app', 'Web portal', 'Voice note'])
    },
    location: {
      address: `${Math.floor(between(2, 180))}, ${locality}, Demo District`,
      locality,
      ward: `Ward ${localities.indexOf(locality) + 3}`,
      pincode: '000000'
    },
    submittedAt: iso(submitted),
    slaDeadline: new Date(deadline).toISOString(),
    resolvedAt: resolvedAt ? iso(resolvedAt) : null,
    officerId: assignee?.id || null,
    officerName: assignee?.name || null,
    assignmentSource: assignee ? (assignedByAi ? 'AI_SYSTEM' : 'Human Officer') : null,
    assignmentStatus: assignee ? 'Confirmed' : awaitingReview ? 'Awaiting confirmation' : 'Unassigned',
    assignedAt: assignee ? iso(submitted + between(1, 5) * HOUR) : null,
    recommendation: { department: category.department, confidence },
    confidence,
    delayProbability,
    delayRisk: delayProbability === null ? null : delayProbability > 0.65 ? 'High' : delayProbability > 0.35 ? 'Medium' : 'Low',
    summary: `${issue[1]} in ${locality}. ${category.slaHours <= 72 ? 'Short resolution window applies.' : 'Standard resolution window applies.'}`,
    policy: {
      rule: `DEMO-${category.name.split(' ')[0].toUpperCase()}-${category.slaHours}H`,
      explanation: sensitive
        ? 'Sample rule: sensitive category. Identity is protected, automatic assignment is blocked and a human officer must review the case.'
        : `Sample rule: route to ${category.department} with a ${category.slaHours} hour resolution window.`
    },
    incidentId: null,
    escalated: false,
    dispute: null,
    review: needsReview
      ? {
          status: 'Awaiting review',
          reason: sensitive ? `Sensitive category: ${issue[0].toLowerCase()}` : 'Low AI confidence in classification',
          reviewerId: null,
          reviewerName: null,
          decision: null,
          history: [{ at: iso(submitted + HOUR / 4), actor: 'Policy & Safety Agent', actorType: 'AI_SYSTEM', note: 'Sent to the human review queue.' }]
        }
      : null,
    remarks: [],
    timeline: []
  }
}

const addHistory = (record) => {
  const start = new Date(record.submittedAt).getTime()
  const reviewed = record.review && record.officerId
  const event = (offset, actor, actorType, title, note) => record.timeline.push({ at: iso(start + offset * HOUR), actor, actorType, title, note })
  const [intake, rag, policy, duplicate, predictive, action] = agents
  event(0, 'Citizen', 'Citizen', 'Complaint submitted', `Received through ${record.citizen.channel.toLowerCase()}.`)
  event(0.02, intake.name, 'AI_SYSTEM', 'Details extracted', `Category ${record.category}, urgency ${record.urgency.toLowerCase()}.`)
  event(0.08, 'Citizen', 'Citizen', 'Details confirmed by citizen', 'Citizen reviewed the extracted details before submission.')
  event(0.09, 'Loksetu system', 'System', 'Reference created', record.id)
  event(0.1, rag.name, 'AI_SYSTEM', 'Historical cases retrieved', 'Related past cases attached for reference.')
  event(0.12, duplicate.name, 'AI_SYSTEM', 'Duplicate check completed', 'Similarity, location and time window compared.')
  event(0.14, policy.name, 'AI_SYSTEM', 'Policy and safety check', record.policy.explanation)
  runAgent(intake, record, start + 0.02 * HOUR, 'Extracted category, location and urgency.', 'Intake schema', record.confidence)
  runAgent(rag, record, start + 0.1 * HOUR, 'Retrieved related historical cases.', 'Retrieval scope', round(between(0.7, 0.95)))
  runAgent(duplicate, record, start + 0.12 * HOUR, 'Compared similarity, location and time window.', 'DEMO-DUP-MATCH', round(between(0.6, 0.96)))
  runAgent(policy, record, start + 0.14 * HOUR, record.review ? 'Human review required.' : 'Assignment permitted by sample rule.', record.policy.rule, record.confidence)
  if (record.assignmentSource === 'AI_SYSTEM') {
    event(0.2, action.name, 'AI_SYSTEM', 'Assigned by permitted rule', `${record.department}, ${record.officerName}`)
    runAgent(action, record, start + 0.2 * HOUR, `Assigned to ${record.officerName} under a permitted rule.`, record.policy.rule, record.confidence)
  } else if (record.review) {
    event(0.2, 'Loksetu system', 'System', 'Placed in human review queue', record.review.reason)
  }
  event(0.25, 'Loksetu system', 'System', 'Notification sent', 'Citizen informed of the grievance reference.')
  if (reviewed) {
    const at = iso(start + 0.8 * HOUR)
    Object.assign(record.review, { status: 'Decision recorded', decision: 'Proceed with assignment', reviewerId: 'OFF-101', reviewerName: 'Ananya Sharma' })
    record.review.history.push({ at, actor: 'Ananya Sharma', actorType: 'Human Officer', note: 'Proceed with assignment: details verified by the reviewing officer.' })
    record.timeline.push({ at, actor: 'Ananya Sharma', actorType: 'Human Officer', title: 'Review decision: Proceed with assignment', note: 'Details verified.' })
    writeAudit({ timestamp: at, actor: 'Ananya Sharma', action: 'Review decision', grievanceId: record.id, explanation: 'Proceed with assignment.' })
  }
  if (!record.resolvedAt) runAgent(predictive, record, Math.min(NOW - between(0.2, 40) * HOUR, NOW), `SLA delay risk estimated as ${record.delayRisk}. Prediction only.`, 'Risk monitoring', round(between(0.6, 0.9)))
  if (record.officerId) {
    const offset = (new Date(record.assignedAt).getTime() - start) / HOUR
    if (record.assignmentSource === 'Human Officer') {
      event(offset, 'Ananya Sharma', 'Human Officer', 'Officer assigned', `${record.department}, ${record.officerName}`)
      writeAudit({ timestamp: record.assignedAt, actor: 'Ananya Sharma', action: 'Assignment', grievanceId: record.id, explanation: `Assigned to ${record.officerName}.` })
    }
    if (record.status === 'In Progress' || record.resolvedAt) {
      event(offset + 3, record.officerName, 'Human Officer', 'Work started', 'Field verification initiated.')
      writeAudit({ timestamp: iso(start + (offset + 3) * HOUR), actor: record.officerName, action: 'Status update', grievanceId: record.id, explanation: 'Status changed to In Progress.' })
    }
  }
  if (record.resolvedAt) {
    record.timeline.push({ at: record.resolvedAt, actor: record.officerName, actorType: 'Human Officer', title: 'Marked resolved', note: 'Resolution recorded. The citizen may dispute it.' })
    writeAudit({ timestamp: record.resolvedAt, actor: record.officerName, action: 'Status update', grievanceId: record.id, explanation: 'Status changed to Resolved.' })
  }
  record.timeline.sort((a, b) => a.at.localeCompare(b.at))
}

const incidentSpecs = [
  { category: 'Water Supply', issue: 1, locality: 'Old Market', size: 5, hoursAgo: 40 },
  { category: 'Sanitation', issue: 0, locality: 'Gandhi Nagar', size: 4, hoursAgo: 90 },
  { category: 'Electricity', issue: 0, locality: 'Station Road', size: 3, hoursAgo: 60 },
  { category: 'Roads', issue: 0, locality: 'Civil Lines', size: 4, hoursAgo: 200 },
  { category: 'Public Health', issue: 0, locality: 'Lake View Colony', size: 3, hoursAgo: 130 }
]

const seedDatabase = () => {
  const planned = []
  for (let index = 0; index < 210; index += 1) {
    planned.push({ submitted: NOW - (random() * 178 * DAY + 2 * HOUR) })
  }
  const sensitiveCategory = categories.find((item) => item.sensitive)
  for (let index = 0; index < 6; index += 1) {
    planned.push({ category: sensitiveCategory, submitted: NOW - between(3, 260) * HOUR })
  }
  incidentSpecs.forEach((spec, position) => {
    const category = categories.find((item) => item.name === spec.category)
    const first = NOW - spec.hoursAgo * HOUR
    for (let member = 0; member < spec.size; member += 1) {
      planned.push({ category, issue: category.issues[spec.issue], locality: spec.locality, submitted: first + member * between(2, 6) * HOUR, open: true, group: position })
    }
  })
  planned.sort((a, b) => a.submitted - b.submitted)
  const groups = incidentSpecs.map(() => [])
  planned.forEach((options, index) => {
    const record = buildGrievance(index, options)
    if (options.group !== undefined) groups[options.group].push(record)
    db.grievances.push(record)
  })

  groups.forEach((members, position) => {
    const spec = incidentSpecs[position]
    const id = `INC-${String(301 + position)}`
    const matches = members.map((record, index) => {
      record.incidentId = id
      return {
        grievanceId: record.id,
        similarity: index === 0 ? 1 : round(between(0.83, 0.97)),
        distanceMetres: index === 0 ? 0 : Math.round(between(20, 420)),
        hoursApart: Math.round((new Date(record.submittedAt) - new Date(members[0].submittedAt)) / HOUR)
      }
    })
    db.incidents.push({
      id,
      title: `${members[0].title} (${spec.locality})`,
      category: spec.category,
      location: spec.locality,
      similarity: round(matches.slice(1).reduce((sum, item) => sum + item.similarity, 0) / (matches.length - 1)),
      firstReportedAt: members[0].submittedAt,
      latestReportedAt: members[members.length - 1].submittedAt,
      status: position === 3 ? 'Monitoring' : 'Open',
      workOrder: `DEMO-WO-${7001 + position}`,
      thresholds: { similarity: 0.8, distanceMetres: 500, windowHours: 72 },
      matches,
      history: [
        { at: members[0].submittedAt, actor: 'Loksetu system', actorType: 'System', title: 'First report received', note: members[0].id },
        { at: members[1].submittedAt, actor: 'Duplicate Detection & Grouping Agent', actorType: 'AI_SYSTEM', title: 'Incident group created', note: 'Similarity, location, time window and category all matched.' },
        { at: members[members.length - 1].submittedAt, actor: 'Duplicate Detection & Grouping Agent', actorType: 'AI_SYSTEM', title: 'Latest complaint linked', note: 'Each complaint keeps its own ID and status.' }
      ]
    })
  })

  db.grievances.forEach(addHistory)

  db.grievances.forEach((record) => {
    record.similarCases = db.grievances
      .filter((other) => other.id !== record.id && other.subcategory === record.subcategory && other.resolvedAt)
      .slice(-3)
      .map((other) => ({ id: other.id, title: other.title, locality: other.location.locality, similarity: round(between(0.68, 0.9)), resolutionDays: Math.max(1, Math.round((new Date(other.resolvedAt) - new Date(other.submittedAt)) / DAY)) }))
  })

  const reviewCases = db.grievances.filter((record) => record.review)
  reviewCases.forEach((record, index) => {
    if (record.review.decision || index % 3 === 0) return
    record.review.status = 'Under review'
    record.review.reviewerId = 'OFF-101'
    record.review.reviewerName = 'Ananya Sharma'
    record.review.history.push({ at: iso(new Date(record.submittedAt).getTime() + 3 * HOUR), actor: 'Ananya Sharma', actorType: 'Human Officer', note: 'Review opened.' })
  })

  const disputed = db.grievances.filter((record) => record.status === 'Resolved').slice(-3, -1)
  disputed.forEach((record) => {
    record.dispute = { at: iso(NOW - between(3, 20) * HOUR), reason: 'Citizen reports the problem is still present.' }
    record.timeline.push({ at: record.dispute.at, actor: 'Citizen', actorType: 'Citizen', title: 'Resolution disputed', note: record.dispute.reason })
  })

  db.grievances
    .filter((record) => !record.resolvedAt && !record.review && new Date(record.slaDeadline) < NOW && record.officerId)
    .slice(0, 14)
    .forEach((record, index) => {
      const at = iso(Math.max(new Date(record.slaDeadline).getTime(), NOW - between(1, 200) * HOUR))
      const level = record.priority === 'Critical' ? 'L3' : index % 3 === 0 ? 'L2' : 'L1'
      const status = ['Open', 'Under review', 'Action taken'][index % 3]
      const supervisor = status === 'Open' ? null : supervisors[index % supervisors.length]
      record.escalated = true
      db.escalations.push({
        id: nextId('escalation', 'ESC'),
        grievanceId: record.id,
        reason: 'SLA deadline passed without resolution',
        department: record.department,
        officerName: record.officerName,
        level,
        escalatedAt: at,
        status,
        supervisorId: supervisor?.id || null,
        supervisorName: supervisor?.name || null,
        resolution: '',
        history: [{ at, actor: 'Loksetu system', actorType: 'System', title: `Escalated at ${level}`, note: 'SLA deadline passed.' }]
      })
      record.timeline.push({ at, actor: 'Loksetu system', actorType: 'System', title: `Escalated at ${level}`, note: 'SLA deadline passed without resolution.' })
    })

  db.auditLogs.sort((a, b) => a.timestamp.localeCompare(b.timestamp))

  const latest = [...db.grievances].reverse()
  const sensitive = latest.find((record) => record.sensitive)
  const overdue = db.escalations[0]
  notify('Assignment', 'Assignment confirmed', `${latest.find((r) => r.officerId).id} was assigned.`, '/assignments', NOW - 30 * HOUR, true)
  if (overdue) notify('Escalation', 'Grievance escalated', `${overdue.grievanceId} escalated at ${overdue.level}.`, '/escalations', NOW - 9 * HOUR)
  const risky = latest.find((record) => !record.resolvedAt && record.delayRisk === 'High')
  if (risky) notify('SLA warning', 'SLA at risk', `${risky.id} may miss its deadline.`, `/grievances/${risky.id}`, NOW - 4 * HOUR)
  if (sensitive) notify('Sensitive grievance', 'Human review needed', `${sensitive.id} is waiting in the review queue.`, `/grievances/${sensitive.id}`, NOW - 2 * HOUR)
  notify('New grievance', 'New grievance received', `${latest[0].id}: ${latest[0].title}`, `/grievances/${latest[0].id}`, NOW - HOUR / 3)
}

seedDatabase()
