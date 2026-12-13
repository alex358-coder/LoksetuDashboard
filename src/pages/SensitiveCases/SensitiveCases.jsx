import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Fields, Panel, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { CaseActionDialog } from '../../components/dialogs/CaseActionDialog'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { grievanceService } from '../../services/grievanceService'
import { PRIORITIES, REVIEW_STATUSES } from '../../utils/constants'
import { formatDate, toOptions, uniqueOptions } from '../../utils/format'

export default function SensitiveCases() {
  const query = useApi(grievanceService.list)
  return <Loadable query={query}>{(records) => <ReviewQueue records={records} />}</Loadable>
}

function ReviewQueue({ records }) {
  const { officer } = useAuth()
  const [historyId, setHistoryId] = useState(null)
  const [action, setAction] = useState(null)
  const rows = useMemo(() => records.filter((record) => record.review), [records])
  const locked = (record) => record.sensitive && !officer.canViewProtected

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'ID, category, reason, reviewer', get: (r) => `${r.id} ${r.category} ${r.review.reason} ${r.review.reviewerName || ''}` },
    { key: 'review', label: 'Review status', options: toOptions(REVIEW_STATUSES), get: (r) => r.review.status },
    { key: 'category', label: 'Category', options: uniqueOptions(rows, 'category'), get: (r) => r.category }
  ], [rows])

  const action$ = (record, type, label) => (
    <button type="button" className="button button-small" disabled={locked(record)} onClick={() => setAction({ type, record })}>{label}</button>
  )

  const columns = [
    { key: 'id', header: 'Grievance ID', sortValue: (r) => r.id, render: (r) => <Link className="nowrap" to={`/grievances/${r.id}`}>{r.id}</Link> },
    { key: 'citizen', header: 'Citizen', render: (r) => (r.identityProtected ? <Badge tone="ai" value="Protected" label="Protected identity" /> : r.citizen.name) },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => r.category },
    { key: 'submittedAt', header: 'Submitted', sortValue: (r) => r.submittedAt, render: (r) => <span className="nowrap">{formatDate(r.submittedAt)}</span> },
    { key: 'priority', header: 'Priority', sortValue: (r) => PRIORITIES.indexOf(r.priority), render: (r) => <Badge value={r.priority} /> },
    { key: 'review', header: 'Review status', sortValue: (r) => r.review.status, render: (r) => <Badge value={r.review.status} /> },
    { key: 'reviewer', header: 'Reviewing officer', sortValue: (r) => r.review.reviewerName, render: (r) => r.review.reviewerName || <span className="muted">Not assigned</span> },
    { key: 'reason', header: 'Reason for review', render: (r) => <span className="cell-title">{r.review.reason}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="row-actions">
          <Link className="button button-small" to={`/grievances/${r.id}`}>Open</Link>
          {action$(r, 'reviewer', 'Assign reviewer')}
          {action$(r, 'reviewRemark', 'Add remark')}
          {action$(r, 'decision', 'Record decision')}
          <button type="button" className="button button-small" onClick={() => setHistoryId(r.id)}>History</button>
        </div>
      )
    }
  ]

  const table = useTable('sensitive', rows, fields, columns)
  const selected = rows.find((record) => record.id === historyId)

  return (
    <div className="stack">
      <p className="notice notice-warn">
        Sensitive and uncertain cases are decided by officers only. Nothing here is closed or rejected automatically.
        {!officer.canViewProtected && ' Your account cannot act on protected cases.'}
      </p>
      <Panel title="Human review queue" note={`${rows.filter((r) => !r.review.decision).length} cases still need an officer decision`}>
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Cases requiring human review" columns={columns} table={table} />
      </Panel>
      {action && <CaseActionDialog type={action.type} record={action.record} onClose={() => setAction(null)} />}
      {selected && (
        <Dialog title={`Review history, ${selected.id}`} variant="drawer" onClose={() => setHistoryId(null)}>
          <h3>AI recommendation</h3>
          <Fields items={[['Suggested department', selected.recommendation.department], ['Why it needs review', selected.review.reason]]} />
          <h3>Officer decision</h3>
          <Fields items={[['Decision', selected.review.decision || 'No decision recorded yet'], ['Reviewing officer', selected.review.reviewerName || 'Not assigned']]} />
          <h3>History</h3>
          <Timeline items={selected.review.history} />
        </Dialog>
      )}
    </div>
  )
}
