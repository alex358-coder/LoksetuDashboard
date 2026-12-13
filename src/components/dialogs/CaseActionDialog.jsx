import { useApi } from '../../hooks/useApi'
import { assignmentService } from '../../services/assignmentService'
import { departmentService } from '../../services/departmentService'
import { escalationService } from '../../services/escalationService'
import { grievanceService } from '../../services/grievanceService'
import { sensitiveService } from '../../services/sensitiveService'
import { ESCALATION_LEVELS, REVIEW_DECISIONS, STATUSES } from '../../utils/constants'
import { toOptions } from '../../utils/format'
import { Loadable } from '../common/States'
import { Dialog } from './Dialog'
import { FormDialog } from './FormDialog'

const officerOptions = (officers) => officers.map((item) => ({ value: item.id, label: `${item.name}, ${item.designation}` }))

const permitted = (officers, record) => officers.filter((item) => !record.sensitive || item.canViewProtected)

const note = (name, label, required = false) => ({ name, label, required, type: 'textarea' })

const assignment = (title, record, reference) => ({
  title,
  description: `AI recommendation: ${record.recommendation.department}. This is a suggestion until an officer confirms it.${record.sensitive ? ' This is a protected case, so only authorised officers are listed.' : ''}`,
  fields: [
    { name: 'department', label: 'Department', type: 'select', required: true, initial: record.department, options: toOptions(reference.departments.map((item) => item.name)) },
    { name: 'officerId', label: 'Officer', type: 'select', dependsOn: 'department', required: title !== 'Assign department', initial: record.officerId, options: (values) => officerOptions(permitted(reference.officers, record).filter((item) => item.department === values.department)) },
    note('note', 'Reason or note')
  ],
  submitLabel: title,
  confirmMessage: `Confirm this assignment for ${record.id}?`,
  successMessage: 'Assignment saved',
  onSubmit: (values) => assignmentService.assign(record.id, values)
})

const actions = {
  department: (record, reference) => assignment('Assign department', record, reference),
  officer: (record, reference) => assignment('Assign officer', record, reference),
  reassign: (record, reference) => assignment('Reassign grievance', record, reference),
  status: (record) => ({
    title: 'Update status',
    description: `Current status: ${record.status}. The system never closes or rejects a grievance on its own.`,
    fields: [{ name: 'status', label: 'New status', type: 'select', required: true, options: toOptions(STATUSES.filter((item) => item !== record.status)) }, note('note', 'Note (required when resolving)')],
    submitLabel: 'Update status',
    confirmMessage: `Confirm the status change for ${record.id}?`,
    successMessage: 'Status updated',
    onSubmit: (values) => grievanceService.updateStatus(record.id, values)
  }),
  remark: (record) => ({
    title: 'Add internal remark',
    fields: [note('text', 'Remark', true)],
    submitLabel: 'Add remark',
    successMessage: 'Remark added',
    onSubmit: (values) => grievanceService.addRemark(record.id, values)
  }),
  escalate: (record) => ({
    title: 'Escalate grievance',
    fields: [{ name: 'level', label: 'Escalation level', type: 'select', required: true, options: toOptions(ESCALATION_LEVELS) }, note('reason', 'Reason', true)],
    submitLabel: 'Escalate',
    confirmMessage: `Escalate ${record.id}? A supervisor will need to act on it.`,
    successMessage: 'Grievance escalated',
    onSubmit: (values) => escalationService.create(record.id, values)
  }),
  reviewer: (record, reference) => ({
    title: 'Assign reviewing officer',
    fields: [{ name: 'reviewerId', label: 'Reviewing officer', type: 'select', required: true, initial: record.review?.reviewerId, options: officerOptions(permitted(reference.officers, record)) }],
    submitLabel: 'Assign reviewer',
    confirmMessage: 'This officer will be able to work on a protected case. Confirm?',
    successMessage: 'Reviewer assigned',
    onSubmit: (values) => sensitiveService.assignReviewer(record.id, values)
  }),
  reviewRemark: (record) => ({
    title: 'Add review remark',
    fields: [note('text', 'Remark', true)],
    submitLabel: 'Add remark',
    successMessage: 'Review remark added',
    onSubmit: (values) => sensitiveService.addRemark(record.id, values)
  }),
  decision: (record) => ({
    title: 'Record review decision',
    description: 'This is your decision as an officer. It does not close the grievance or decide legal liability.',
    fields: [{ name: 'decision', label: 'Decision', type: 'select', required: true, options: toOptions(REVIEW_DECISIONS) }, note('reason', 'Reason for decision', true)],
    submitLabel: 'Record decision',
    confirmMessage: 'The decision will be written to the audit log under your name. Confirm?',
    successMessage: 'Review decision recorded',
    onSubmit: (values) => sensitiveService.recordDecision(record.id, values)
  })
}

export function CaseActionDialog({ type, record, onClose }) {
  const query = useApi(departmentService.reference)
  if (!query.data) {
    return (
      <Dialog title="Loading form" onClose={onClose}>
        <Loadable query={query} rows={3}>{() => null}</Loadable>
      </Dialog>
    )
  }
  return <FormDialog {...actions[type](record, query.data)} onClose={onClose} />
}
