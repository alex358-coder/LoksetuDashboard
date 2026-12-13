import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Fields, Panel, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { auditService } from '../../services/auditService'
import { ACTOR_TYPES } from '../../utils/constants'
import { formatDateTime, formatPercent, toOptions, uniqueOptions } from '../../utils/format'

export default function AuditLogs() {
  const query = useApi(auditService.list)
  return <Loadable query={query} rows={12}>{(rows) => <LogTable rows={rows} />}</Loadable>
}

const optional = (value) => value || <span className="muted">None</span>

function LogTable({ rows }) {
  const [params] = useSearchParams()
  const [selected, setSelected] = useState(null)

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Log ID, explanation, rule', get: (r) => `${r.id} ${r.action} ${r.explanation} ${r.rule}` },
    { key: 'actorType', label: 'Actor type', options: toOptions(ACTOR_TYPES), get: (r) => r.actorType },
    { key: 'actor', label: 'Actor', options: uniqueOptions(rows, 'actor'), get: (r) => r.actor },
    { key: 'action', label: 'Action', options: uniqueOptions(rows, 'action'), get: (r) => r.action },
    { key: 'grievance', label: 'Grievance ID', type: 'search', placeholder: 'LS-2026-', get: (r) => r.grievanceId },
    { key: 'from', label: 'From date', type: 'from', get: (r) => r.timestamp },
    { key: 'to', label: 'To date', type: 'to', get: (r) => r.timestamp }
  ], [rows])

  const columns = [
    { key: 'id', header: 'Log ID', sortValue: (r) => r.id, render: (r) => <span className="nowrap">{r.id}</span> },
    { key: 'timestamp', header: 'Timestamp', sortValue: (r) => r.timestamp, render: (r) => <span className="nowrap">{formatDateTime(r.timestamp)}</span> },
    { key: 'actor', header: 'Actor', sortValue: (r) => r.actor, render: (r) => r.actor },
    { key: 'actorType', header: 'Actor type', sortValue: (r) => r.actorType, render: (r) => <Badge value={r.actorType} /> },
    { key: 'agent', header: 'AI agent', sortValue: (r) => r.agent, render: (r) => optional(r.agent) },
    { key: 'model', header: 'Model', sortValue: (r) => r.model, render: (r) => optional(r.model) },
    { key: 'confidence', header: 'Confidence', sortValue: (r) => r.confidence, render: (r) => (r.confidence === null ? optional(null) : formatPercent(r.confidence)) },
    { key: 'action', header: 'Action', sortValue: (r) => r.action, render: (r) => r.action },
    { key: 'grievance', header: 'Grievance ID', sortValue: (r) => r.grievanceId, render: (r) => <Link className="nowrap" to={`/grievances/${r.grievanceId}`}>{r.grievanceId}</Link> },
    { key: 'rule', header: 'Policy rule', sortValue: (r) => r.rule, render: (r) => r.rule },
    { key: 'result', header: 'Result', sortValue: (r) => r.result, render: (r) => <Badge value={r.result} /> },
    { key: 'explanation', header: 'Explanation', render: (r) => <span className="cell-title">{r.explanation}</span> },
    { key: 'actions', header: 'Actions', render: (r) => <button type="button" className="button button-small" onClick={() => setSelected(r)}>Details</button> }
  ]

  const grievance = params.get('grievance')
  const table = useTable('audit', rows, fields, columns, grievance ? { grievance } : null)

  return (
    <div className="stack">
      <Panel title="Audit trail" note="AI actions and officer decisions are recorded separately. Only short explanations are stored, never private model reasoning.">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Audit log entries" columns={columns} table={table} onRowClick={setSelected} />
      </Panel>
      {selected && (
        <Dialog title={selected.id} variant="drawer" onClose={() => setSelected(null)}>
          <Fields items={[
            ['Timestamp', formatDateTime(selected.timestamp)],
            ['Actor', selected.actor],
            ['Actor type', selected.actorType],
            ['AI agent', selected.agent || 'Not applicable'],
            ['Model', selected.model || 'Not applicable'],
            ['Confidence', selected.confidence === null ? 'Not available' : formatPercent(selected.confidence)],
            ['Action', selected.action],
            ['Grievance ID', selected.grievanceId],
            ['Policy rule applied', selected.rule],
            ['Execution result', selected.result],
            ['Decision explanation', selected.explanation]
          ]} />
          <h3>Action history for {selected.grievanceId}</h3>
          <Timeline items={rows.filter((row) => row.grievanceId === selected.grievanceId).map((row) => ({ at: row.timestamp, title: row.action, note: row.explanation, actor: row.actor, actorType: row.actorType })).reverse()} />
        </Dialog>
      )}
    </div>
  )
}
