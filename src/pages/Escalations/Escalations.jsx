import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Fields, Panel, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { Dialog } from '../../components/dialogs/Dialog'
import { FormDialog } from '../../components/dialogs/FormDialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { departmentService } from '../../services/departmentService'
import { escalationService } from '../../services/escalationService'
import { ESCALATION_LEVELS, ESCALATION_STATUSES } from '../../utils/constants'
import { formatDateTime, toOptions, uniqueOptions } from '../../utils/format'

const forms = {
  supervisor: (item, supervisors) => ({
    title: 'Assign to supervisor',
    fields: [{ name: 'supervisorId', label: 'Supervisor', type: 'select', required: true, initial: item.supervisorId, options: supervisors.map((entry) => ({ value: entry.id, label: entry.name })) }],
    submitLabel: 'Assign supervisor',
    confirmMessage: `Assign ${item.id} to this supervisor?`,
    successMessage: 'Supervisor assigned'
  }),
  remark: () => ({
    title: 'Add escalation remark',
    fields: [{ name: 'remark', label: 'Remark', type: 'textarea', required: true }],
    submitLabel: 'Add remark',
    successMessage: 'Remark added'
  }),
  status: (item) => ({
    title: 'Update escalation status',
    fields: [
      { name: 'status', label: 'New status', type: 'select', required: true, options: toOptions(ESCALATION_STATUSES.filter((value) => value !== item.status)) },
      { name: 'note', label: 'Note or resolution information', type: 'textarea' }
    ],
    submitLabel: 'Update status',
    confirmMessage: `Confirm the status change for ${item.id}? Resolving an escalation does not resolve the grievance.`,
    successMessage: 'Escalation updated'
  })
}

export default function Escalations() {
  const query = useApi(escalationService.list)
  return <Loadable query={query}>{(rows) => <EscalationTable rows={rows} />}</Loadable>
}

function EscalationTable({ rows }) {
  const reference = useApi(departmentService.reference)
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(null)
  const selected = rows.find((row) => row.id === selectedId)

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Escalation or grievance ID', get: (r) => `${r.id} ${r.grievanceId} ${r.reason}` },
    { key: 'level', label: 'Level', options: toOptions(ESCALATION_LEVELS), get: (r) => r.level },
    { key: 'department', label: 'Department', options: uniqueOptions(rows, 'department'), get: (r) => r.department },
    { key: 'status', label: 'Status', options: toOptions(ESCALATION_STATUSES), get: (r) => r.status }
  ], [rows])

  const columns = [
    { key: 'id', header: 'Escalation ID', sortValue: (r) => r.id, render: (r) => <span className="nowrap">{r.id}</span> },
    { key: 'grievance', header: 'Grievance ID', sortValue: (r) => r.grievanceId, render: (r) => <Link className="nowrap" to={`/grievances/${r.grievanceId}`}>{r.grievanceId}</Link> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="cell-title">{r.reason}</span> },
    { key: 'department', header: 'Department', sortValue: (r) => r.department, render: (r) => r.department },
    { key: 'officer', header: 'Officer', sortValue: (r) => r.officerName, render: (r) => r.officerName || <span className="muted">Unassigned</span> },
    { key: 'level', header: 'Level', sortValue: (r) => r.level, render: (r) => <span className="badge-row"><Badge value={r.level} />{r.overdue && <Badge value="Overdue" />}</span> },
    { key: 'date', header: 'Escalated', sortValue: (r) => r.escalatedAt, render: (r) => <span className="nowrap">{formatDateTime(r.escalatedAt)}</span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <Badge value={r.status} tone={r.status === 'Resolved' ? 'good' : undefined} /> },
    { key: 'resolution', header: 'Resolution', render: (r) => r.resolution || <span className="muted">Pending</span> },
    { key: 'actions', header: 'Actions', render: (r) => <button type="button" className="button button-small" onClick={() => setSelectedId(r.id)}>Open</button> }
  ]

  const table = useTable('escalations', rows, fields, columns)
  const critical = (row) => row.status !== 'Resolved' && (row.level === 'L3' || row.priority === 'Critical')

  return (
    <div className="stack">
      <Panel title="Escalations" note="Rows marked with a red edge are critical. New escalations are raised from a grievance record.">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Escalated grievances" columns={columns} table={table} onRowClick={(row) => setSelectedId(row.id)} rowClass={(row) => (critical(row) ? 'row-critical' : '')} />
      </Panel>
      {selected && (
        <Dialog title={`${selected.id} for ${selected.grievanceId}`} variant="drawer" onClose={() => setSelectedId(null)}>
          <Fields items={[['Reason', selected.reason], ['Level', selected.level], ['Status', selected.status], ['Department', selected.department], ['Officer', selected.officerName || 'Unassigned'], ['Supervisor', selected.supervisorName || 'Not assigned'], ['Escalated', formatDateTime(selected.escalatedAt)], ['Resolution', selected.resolution || 'Pending']]} />
          <div className="toolbar">
            <button type="button" className="button" disabled={!reference.data || selected.status === 'Resolved'} onClick={() => setForm('supervisor')}>Assign to supervisor</button>
            <button type="button" className="button" onClick={() => setForm('remark')}>Add remark</button>
            <button type="button" className="button button-primary" onClick={() => setForm('status')}>Update status</button>
            <Link className="button" to={`/grievances/${selected.grievanceId}`}>Open grievance</Link>
          </div>
          <h3>Escalation history</h3>
          <Timeline items={selected.history} />
          {form && (
            <FormDialog
              {...forms[form](selected, reference.data?.supervisors)}
              onSubmit={(values) => escalationService.update(selected.id, values)}
              onClose={() => setForm(null)}
            />
          )}
        </Dialog>
      )}
    </div>
  )
}
