import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Panel, SlaMeter } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApp } from '../../context/AppContext'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { grievanceService } from '../../services/grievanceService'
import { PRIORITIES, STATUSES } from '../../utils/constants'
import { downloadCsv, formatDate, toOptions, uniqueOptions } from '../../utils/format'

const columns = [
  { key: 'id', header: 'Grievance ID', sortValue: (r) => r.id, render: (r) => <Link to={`/grievances/${r.id}`} className="nowrap">{r.id}</Link> },
  { key: 'citizen', header: 'Citizen', sortValue: (r) => r.citizen.name, render: (r) => (r.identityProtected ? <Badge tone="ai" value="Protected" label="Protected identity" /> : r.citizen.name) },
  { key: 'title', header: 'Title', sortValue: (r) => r.title, render: (r) => <span className="cell-title">{r.title}{r.dispute && <Badge tone="bad" value="Disputed" />}</span> },
  { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => r.category },
  { key: 'department', header: 'Department', sortValue: (r) => r.department, render: (r) => r.department || <span className="muted">Not assigned</span> },
  { key: 'priority', header: 'Priority', sortValue: (r) => PRIORITIES.indexOf(r.priority), render: (r) => <Badge value={r.priority} /> },
  { key: 'submittedAt', header: 'Submitted', sortValue: (r) => r.submittedAt, render: (r) => <span className="nowrap">{formatDate(r.submittedAt)}</span> },
  { key: 'officer', header: 'Assigned officer', sortValue: (r) => r.officerName, render: (r) => r.officerName || <span className="muted">Unassigned</span> },
  { key: 'status', header: 'Status', sortValue: (r) => STATUSES.indexOf(r.status), render: (r) => <Badge value={r.status} /> },
  { key: 'sla', header: 'SLA deadline', sortValue: (r) => r.slaDeadline, render: (r) => <><span className="nowrap">{formatDate(r.slaDeadline)}</span><SlaMeter record={r} /></> },
  { key: 'actions', header: 'Actions', render: (r) => <Link className="button button-small" to={`/grievances/${r.id}`}>View</Link> }
]

const exportColumns = [
  { label: 'Grievance ID', value: (r) => r.id },
  { label: 'Citizen', value: (r) => r.citizen.name },
  { label: 'Title', value: (r) => r.title },
  { label: 'Category', value: (r) => r.category },
  { label: 'Department', value: (r) => r.department || 'Not assigned' },
  { label: 'Priority', value: (r) => r.priority },
  { label: 'Submitted', value: (r) => r.submittedAt },
  { label: 'Officer', value: (r) => r.officerName || 'Unassigned' },
  { label: 'Status', value: (r) => r.status },
  { label: 'SLA deadline', value: (r) => r.slaDeadline }
]

export default function Grievances() {
  const query = useApi(grievanceService.list)
  return <Loadable query={query} rows={12}>{(rows) => <GrievanceTable rows={rows} />}</Loadable>
}

function GrievanceTable({ rows }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { toast } = useApp()

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Title, citizen, officer, place', get: (r) => `${r.id} ${r.title} ${r.citizen.name} ${r.officerName || ''} ${r.location.locality}` },
    { key: 'id', label: 'Grievance ID', type: 'search', placeholder: 'LS-2026-', get: (r) => r.id },
    { key: 'category', label: 'Category', options: uniqueOptions(rows, 'category'), get: (r) => r.category },
    { key: 'department', label: 'Department', options: uniqueOptions(rows, 'department'), get: (r) => r.department },
    { key: 'status', label: 'Status', options: toOptions(STATUSES), get: (r) => r.status },
    { key: 'priority', label: 'Priority', options: toOptions(PRIORITIES), get: (r) => r.priority },
    { key: 'from', label: 'Submitted from', type: 'from', get: (r) => r.submittedAt },
    { key: 'to', label: 'Submitted to', type: 'to', get: (r) => r.submittedAt }
  ], [rows])

  const status = params.get('status')
  const table = useTable('grievances', rows, fields, columns, status ? { status } : null)

  const exportReport = () => {
    downloadCsv('loksetu-demo-grievances.csv', exportColumns, table.allRows)
    toast(`Exported ${table.total} sample records`)
  }

  return (
    <Panel
      title="All grievances"
      note="Select a row to open the full record."
      actions={<button type="button" className="button" onClick={exportReport} disabled={!table.total}>Export demo report (CSV)</button>}
    >
      <FilterBar fields={fields} table={table} />
      <DataTable caption="Citizen grievances" columns={columns} table={table} onRowClick={(row) => navigate(`/grievances/${row.id}`)} />
    </Panel>
  )
}
