import { db, notify, writeAudit } from '../db'
import { assert } from '../errors'
import { departments, officers, supervisors } from '../reference'
import { serializeGrievance } from '../serializers'
import { ESCALATION_LEVELS, REVIEW_DECISIONS, STATUSES } from '../../utils/constants'

const find = (id) => {
  const record = db.grievances.find((item) => item.id === id)
  assert(record, `Grievance ${id} was not found.`, 404)
  return record
}

const record$ = (record, user, title, note, action) => {
  const at = new Date().toISOString()
  record.timeline.push({ at, actor: user.name, actorType: 'Human Officer', title, note })
  writeAudit({ actor: user.name, action, grievanceId: record.id, explanation: `${title}. ${note}` })
  return at
}

const requireClearance = (record, user) => assert(!record.sensitive || user.canViewProtected, 'You are not authorised to act on this protected case.', 403)

export const list = ({ user }) => db.grievances.map((record) => serializeGrievance(record, user)).reverse()

export const detail = ({ params, user }) => serializeGrievance(find(params.id), user)

export const assign = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(record.status !== 'Resolved', 'Resolved grievances cannot be reassigned. Reopen the grievance first.')
  assert(departments.some((item) => item.name === body.department), 'Choose a valid department.')
  const officer = body.officerId ? officers.find((item) => item.id === body.officerId) : null
  assert(!officer || officer.department === body.department, 'The officer must belong to the selected department.')
  assert(!officer || !record.sensitive || officer.canViewProtected, 'This officer is not authorised for protected cases.', 403)
  const reassigned = Boolean(record.officerId)
  record.department = body.department
  record.officerId = officer?.id || null
  record.officerName = officer?.name || null
  record.assignmentSource = 'Human Officer'
  record.assignmentStatus = officer ? 'Confirmed' : 'Unassigned'
  record.assignedAt = new Date().toISOString()
  if (!officer) record.status = 'Pending'
  else if (record.status === 'Pending') record.status = 'Assigned'
  const note = `${body.department}, ${officer?.name || 'no officer yet'}.${body.note ? ` ${body.note}` : ''}`
  record$(record, user, reassigned ? 'Grievance reassigned' : 'Assignment confirmed', note, reassigned ? 'Reassignment' : 'Assignment')
  notify('Assignment', 'Assignment updated', `${record.id} assigned to ${officer?.name || body.department}.`, `/grievances/${record.id}`)
  return serializeGrievance(record, user)
}

export const updateStatus = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(STATUSES.includes(body.status), 'Choose a valid status.')
  assert(body.status !== record.status, `The grievance is already ${body.status}.`)
  assert(body.status === 'Pending' || record.officerId, 'Assign an officer before changing the status.')
  if (body.status === 'Resolved') {
    assert(!record.review || record.review.decision, 'A human review decision is required before this case can be resolved.')
    assert(body.note?.trim(), 'Add a resolution note.')
  }
  record.status = body.status
  record.resolvedAt = body.status === 'Resolved' ? new Date().toISOString() : null
  if (body.status !== 'Resolved') record.dispute = null
  record$(record, user, `Status changed to ${body.status}`, body.note || 'No note added.', 'Status update')
  return serializeGrievance(record, user)
}

export const addRemark = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(body.text?.trim(), 'Enter a remark.')
  record.remarks.unshift({ at: new Date().toISOString(), actor: user.name, text: body.text.trim() })
  record$(record, user, 'Internal remark added', 'Visible to officers only.', 'Internal remark')
  return serializeGrievance(record, user)
}

export const escalate = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(record.status !== 'Resolved', 'Resolved grievances cannot be escalated.')
  assert(ESCALATION_LEVELS.includes(body.level), 'Choose an escalation level.')
  assert(body.reason?.trim(), 'Enter the reason for escalation.')
  assert(!db.escalations.some((item) => item.grievanceId === record.id && item.status !== 'Resolved'), 'This grievance already has an open escalation.')
  const at = record$(record, user, `Escalated at ${body.level}`, body.reason, 'Escalation')
  record.escalated = true
  db.escalations.push({
    id: `ESC-${String(++db.sequence.escalation).padStart(5, '0')}`,
    grievanceId: record.id,
    reason: body.reason,
    department: record.department || record.recommendation.department,
    officerName: record.officerName,
    level: body.level,
    escalatedAt: at,
    status: 'Open',
    supervisorId: null,
    supervisorName: null,
    resolution: '',
    history: [{ at, actor: user.name, actorType: 'Human Officer', title: `Escalated at ${body.level}`, note: body.reason }]
  })
  notify('Escalation', 'Grievance escalated', `${record.id} escalated at ${body.level}.`, '/escalations')
  return serializeGrievance(record, user)
}

export const assignReviewer = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(record.review, 'This grievance is not in the review queue.')
  const reviewer = officers.find((item) => item.id === body.reviewerId)
  assert(reviewer, 'Choose a reviewing officer.')
  assert(!record.sensitive || reviewer.canViewProtected, 'This officer is not authorised for protected cases.', 403)
  record.review.reviewerId = reviewer.id
  record.review.reviewerName = reviewer.name
  if (record.review.status === 'Awaiting review') record.review.status = 'Under review'
  record.review.history.push({ at: new Date().toISOString(), actor: user.name, actorType: 'Human Officer', note: `Reviewing officer set to ${reviewer.name}.` })
  record$(record, user, 'Reviewing officer assigned', reviewer.name, 'Reviewer assignment')
  return serializeGrievance(record, user)
}

export const reviewRemark = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(record.review, 'This grievance is not in the review queue.')
  assert(body.text?.trim(), 'Enter a remark.')
  record.review.history.push({ at: new Date().toISOString(), actor: user.name, actorType: 'Human Officer', note: body.text.trim() })
  record$(record, user, 'Review remark added', 'Recorded in review history.', 'Review remark')
  return serializeGrievance(record, user)
}

export const reviewDecision = ({ params, body, user }) => {
  const record = find(params.id)
  requireClearance(record, user)
  assert(record.review, 'This grievance is not in the review queue.')
  assert(REVIEW_DECISIONS.includes(body.decision), 'Choose a review decision.')
  assert(body.reason?.trim(), 'Record the reason for your decision.')
  record.review.decision = body.decision
  record.review.status = 'Decision recorded'
  record.review.reviewerId = user.id
  record.review.reviewerName = user.name
  record.review.history.push({ at: new Date().toISOString(), actor: user.name, actorType: 'Human Officer', note: `${body.decision}: ${body.reason.trim()}` })
  record$(record, user, `Review decision: ${body.decision}`, body.reason.trim(), 'Review decision')
  return serializeGrievance(record, user)
}

export const reveal = ({ params, body, user }) => {
  const record = find(params.id)
  assert(user.canViewProtected, 'You are not authorised to view protected identity.', 403)
  assert(body.purpose?.trim(), 'State why you need to view the identity.')
  writeAudit({ actor: user.name, action: 'Protected identity viewed', grievanceId: record.id, rule: 'Identity protection', explanation: body.purpose.trim() })
  return structuredClone(record.citizen)
}

export const updateEscalation = ({ params, body, user }) => {
  const escalation = db.escalations.find((item) => item.id === params.id)
  assert(escalation, 'Escalation was not found.', 404)
  const grievance = find(escalation.grievanceId)
  requireClearance(grievance, user)
  let title
  let note
  if (body.supervisorId) {
    const supervisor = supervisors.find((item) => item.id === body.supervisorId)
    assert(supervisor, 'Choose a supervisor.')
    escalation.supervisorId = supervisor.id
    escalation.supervisorName = supervisor.name
    if (escalation.status === 'Open') escalation.status = 'Under review'
    title = 'Supervisor assigned'
    note = supervisor.name
  } else if (body.status) {
    assert(body.status !== 'Resolved' || escalation.supervisorId, 'Assign a supervisor before resolving the escalation.')
    assert(body.status !== 'Resolved' || body.note?.trim(), 'Add resolution information.')
    escalation.status = body.status
    if (body.note?.trim()) escalation.resolution = body.note.trim()
    grievance.escalated = body.status !== 'Resolved'
    title = `Escalation ${body.status.toLowerCase()}`
    note = body.note || 'No note added.'
  } else {
    assert(body.remark?.trim(), 'Enter a remark.')
    title = 'Escalation remark'
    note = body.remark.trim()
  }
  escalation.history.push({ at: new Date().toISOString(), actor: user.name, actorType: 'Human Officer', title, note })
  record$(grievance, user, title, note, 'Escalation update')
  return structuredClone(escalation)
}
