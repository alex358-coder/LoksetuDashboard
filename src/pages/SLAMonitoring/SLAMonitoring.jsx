import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BarsChart, DonutChart, TrendChart } from '../../components/charts/Charts'
import { Badge } from '../../components/common/Badge'
import { Panel, SlaMeter, StatCard, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { slaService } from '../../services/slaService'
import { CHART_COLORS, RISK_LEVELS, SLA_STATES } from '../../utils/constants'
import { formatDate, formatDateTime, formatPercent, slaState, toOptions, uniqueOptions } from '../../utils/format'

export default function SLAMonitoring() {
  const query = useApi(slaService.overview)
  return <Loadable query={query} rows={10}>{(data) => <SlaView data={data} />}</Loadable>
}

const slaHistory = (record) => {
  const events = [
    { at: record.submittedAt, actor: 'Loksetu system', actorType: 'System', title: 'SLA clock started', note: `Deadline set to ${formatDateTime(record.slaDeadline)} using sample rule ${record.policy.rule}.` },
    ...record.timeline.filter((item) => /assign|status|work|escalat|disput/i.test(item.title))
  ]
  if (new Date(record.slaDeadline) < Date.now()) events.push({ at: record.slaDeadline, actor: 'Loksetu system', actorType: 'System', title: 'Deadline passed', note: 'The grievance stays open until an officer resolves it.' })
  return events.sort((a, b) => a.at.localeCompare(b.at))
}

function SlaView({ data }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [historyId, setHistoryId] = useState(null)
  const rows = useMemo(() => [...data.records].sort((a, b) => a.slaDeadline.localeCompare(b.slaDeadline)), [data.records])

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Grievance ID or officer', get: (r) => `${r.id} ${r.officerName || ''}` },
    { key: 'department', label: 'Department', options: uniqueOptions(rows, 'department'), get: (r) => r.department },
    { key: 'state', label: 'SLA state', options: toOptions(SLA_STATES), get: slaState },
    { key: 'risk', label: 'Predicted risk', options: toOptions(RISK_LEVELS), get: (r) => r.delayRisk },
    { key: 'before', label: 'Deadline on or before', type: 'to', get: (r) => r.slaDeadline }
  ], [rows])

  const columns = [
    { key: 'id', header: 'Grievance ID', sortValue: (r) => r.id, render: (r) => <Link className="nowrap" to={`/grievances/${r.id}`}>{r.id}</Link> },
    { key: 'department', header: 'Department', sortValue: (r) => r.department, render: (r) => r.department || <span className="muted">Not assigned</span> },
    { key: 'officer', header: 'Officer', sortValue: (r) => r.officerName, render: (r) => r.officerName || <span className="muted">Unassigned</span> },
    { key: 'submittedAt', header: 'Submitted', sortValue: (r) => r.submittedAt, render: (r) => <span className="nowrap">{formatDate(r.submittedAt)}</span> },
    { key: 'deadline', header: 'SLA deadline', sortValue: (r) => r.slaDeadline, render: (r) => <span className="nowrap">{formatDateTime(r.slaDeadline)}</span> },
    { key: 'remaining', header: 'Remaining time', sortValue: (r) => new Date(r.slaDeadline).getTime(), render: (r) => <SlaMeter record={r} /> },
    { key: 'state', header: 'SLA state', sortValue: (r) => SLA_STATES.indexOf(slaState(r)), render: (r) => <Badge value={slaState(r)} /> },
    { key: 'risk', header: 'Predicted delay risk (AI)', sortValue: (r) => r.delayProbability, render: (r) => <Badge value={r.delayRisk} tone={r.delayRisk === 'High' ? 'bad' : r.delayRisk === 'Medium' ? 'warn' : 'neutral'} label={`${r.delayRisk}, ${formatPercent(r.delayProbability)}`} /> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    { key: 'actions', header: 'Actions', render: (r) => <div className="row-actions"><Link className="button button-small" to={`/grievances/${r.id}`}>Open</Link><button type="button" className="button button-small" onClick={() => setHistoryId(r.id)}>History</button></div> }
  ]

  const state = params.get('state')
  const table = useTable('sla', rows, fields, columns, state ? { state } : null)
  const count = (value) => rows.filter((record) => slaState(record) === value).length
  const selected = rows.find((record) => record.id === historyId)
  const filterState = (value) => () => table.setFilter('state', value)

  return (
    <div className="stack">
      <div className="stats stats-4">
        <StatCard label="Active SLA records" value={rows.length} description="Open grievances" icon="records" onClick={filterState('')} />
        <StatCard label="On time" value={count('On time')} description="Comfortably within deadline" icon="on-time" tone="good" onClick={filterState('On time')} />
        <StatCard label="At risk" value={count('At risk')} description="Due within 48 hours or predicted late" icon="at-risk" tone="warn" onClick={filterState('At risk')} />
        <StatCard label="Overdue" value={count('Overdue')} description="Past the deadline" icon="overdue" tone="bad" onClick={filterState('Overdue')} />
      </div>
      <div className="grid grid-2">
        <DonutChart title="SLA performance" note="Resolved cases against their deadline" data={data.performance} colors={[CHART_COLORS.green, CHART_COLORS.red]} valueLabel="Resolved" />
        <BarsChart title="Department-wise SLA comparison" note="Open grievances by SLA state" data={data.byDepartment} xKey="name" xLabel="Grievances" horizontal stacked series={[{ key: 'onTime', label: 'On time', color: CHART_COLORS.green }, { key: 'atRisk', label: 'At risk', color: CHART_COLORS.orange }, { key: 'overdue', label: 'Overdue', color: CHART_COLORS.red }]} />
        <BarsChart title="On time versus delayed resolution" note="By month of resolution" data={data.resolutionByMonth} xKey="month" xLabel="Month" yLabel="Resolved" series={[{ key: 'onTime', label: 'On time', color: CHART_COLORS.green }, { key: 'delayed', label: 'Delayed', color: CHART_COLORS.red }]} />
        <TrendChart title="Monthly SLA trend" note="Share of resolutions that met the deadline" data={data.complianceTrend} xKey="month" xLabel="Month" yLabel="Compliance %" area series={[{ key: 'compliance', label: 'Compliance %', color: CHART_COLORS.blue }]} />
      </div>
      <Panel title="Open SLA records" note="Delay risk is an AI prediction, not a verified outcome.">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Open SLA records" columns={columns} table={table} onRowClick={(row) => navigate(`/grievances/${row.id}`)} rowClass={(row) => (slaState(row) === 'Overdue' ? 'row-critical' : '')} />
      </Panel>
      {selected && (
        <Dialog title={`SLA history, ${selected.id}`} variant="drawer" onClose={() => setHistoryId(null)}>
          <Timeline items={slaHistory(selected)} />
        </Dialog>
      )}
    </div>
  )
}
