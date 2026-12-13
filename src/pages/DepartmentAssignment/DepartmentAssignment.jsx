import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Panel, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { CaseActionDialog } from '../../components/dialogs/CaseActionDialog'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { grievanceService } from '../../services/grievanceService'
import { formatDate, formatPercent, toOptions, uniqueOptions } from '../../utils/format'

export default function DepartmentAssignment() {
  const query = useApi(grievanceService.list)
  return <Loadable query={query}>{(rows) => <AssignmentTable rows={rows} />}</Loadable>
}

function AssignmentTable({ rows }) {
  const { officer } = useAuth()
  const [historyId, setHistoryId] = useState(null)
  const [action, setAction] = useState(null)

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Grievance ID, category, officer', get: (r) => `${r.id} ${r.category} ${r.officerName || ''}` },
    { key: 'department', label: 'Department', options: uniqueOptions(rows, 'department'), get: (r) => r.department },
    { key: 'assignmentStatus', label: 'Assignment status', options: toOptions(['Unassigned', 'Awaiting confirmation', 'Confirmed']), get: (r) => r.assignmentStatus }
  ], [rows])

  const button = (record, type, label, disabled) => (
    <button type="button" className="button button-small" disabled={disabled || record.status === 'Resolved' || (record.sensitive && !officer.canViewProtected)} onClick={() => setAction({ type, record })}>{label}</button>
  )

  const columns = [
    { key: 'id', header: 'Grievance ID', sortValue: (r) => r.id, render: (r) => <Link className="nowrap" to={`/grievances/${r.id}`}>{r.id}</Link> },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => r.category },
    { key: 'recommended', header: 'AI recommendation', sortValue: (r) => r.recommendation.department, render: (r) => <div className="recommendation">{r.recommendation.department}<span>{formatPercent(r.recommendation.confidence)} confidence, suggestion only</span></div> },
    { key: 'department', header: 'Assigned department', sortValue: (r) => r.department, render: (r) => r.department || <span className="muted">Not assigned</span> },
    { key: 'officer', header: 'Assigned officer', sortValue: (r) => r.officerName, render: (r) => r.officerName || <span className="muted">Unassigned</span> },
    { key: 'source', header: 'Source', sortValue: (r) => r.assignmentSource, render: (r) => (r.assignmentSource ? <Badge value={r.assignmentSource} /> : <span className="muted">None</span>) },
    { key: 'date', header: 'Assigned on', sortValue: (r) => r.assignedAt, render: (r) => <span className="nowrap">{r.assignedAt ? formatDate(r.assignedAt) : 'Not yet'}</span> },
    { key: 'assignmentStatus', header: 'Assignment status', sortValue: (r) => r.assignmentStatus, render: (r) => <Badge value={r.assignmentStatus} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          {button(r, 'department', r.department ? 'Reassign department' : 'Assign department')}
          {button(r, 'officer', r.officerId ? 'Reassign officer' : 'Assign officer')}
          <button type="button" className="button button-small" onClick={() => setHistoryId(r.id)}>History</button>
        </div>
      )
    }
  ]

  const table = useTable('assignments', rows, fields, columns)
  const selected = rows.find((record) => record.id === historyId)

  return (
    <div className="stack">
      <p className="notice notice-info">Department names, officer mappings and SLA settings are sample data. Official values must come from the category master data.</p>
      <Panel title="Assignments">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Department and officer assignments" columns={columns} table={table} />
      </Panel>
      {action && <CaseActionDialog type={action.type} record={action.record} onClose={() => setAction(null)} />}
      {selected && (
        <Dialog title={`Assignment history, ${selected.id}`} variant="drawer" onClose={() => setHistoryId(null)}>
          <Timeline items={selected.timeline.filter((item) => /assign|review queue/i.test(item.title))} />
        </Dialog>
      )}
    </div>
  )
}
