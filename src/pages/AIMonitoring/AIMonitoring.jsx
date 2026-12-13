import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarsChart, DonutChart, TrendChart } from '../../components/charts/Charts'
import { Badge } from '../../components/common/Badge'
import { Fields, Panel } from '../../components/common/Display'
import { IconSlot } from '../../components/common/Placeholder'
import { EmptyState, Loadable } from '../../components/common/States'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { aiService } from '../../services/aiService'
import { CHART_COLORS } from '../../utils/constants'
import { formatDateTime, formatPercent, toOptions, uniqueOptions } from '../../utils/format'

const distributionColors = ['#2a78d6', '#d0700d', '#1f8a5b', '#c2418f', '#6b5bb5', '#8a6d1d']

export default function AIMonitoring() {
  const query = useApi(aiService.overview)
  return <Loadable query={query} rows={10}>{(data) => <Monitoring data={data} />}</Loadable>
}

function Trace({ run }) {
  return (
    <div className="trace">
      <h3>Mock Langfuse trace</h3>
      <Fields items={[['Trace ID', run.traceId], ['Grievance', run.grievanceId], ['Started', formatDateTime(run.startedAt)], ['Total time', `${run.durationMs} ms`], ['Confidence', run.confidence === null ? 'Not available' : formatPercent(run.confidence)], ['Error', run.error || 'None']]} />
      <ul className="spans">
        {run.spans.map((span) => (
          <li key={span.name}>
            <span>{span.name}</span>
            <span className="span-track"><span style={{ width: `${(span.durationMs / run.durationMs) * 100}%` }} /></span>
            <span>{span.durationMs} ms</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Monitoring({ data }) {
  const [agentKey, setAgentKey] = useState(null)
  const [run, setRun] = useState(null)
  const agent = data.agents.find((item) => item.key === agentKey)
  const history = data.executions.filter((item) => item.agentKey === agentKey)
  const errors = history.filter((item) => item.error)

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Run or grievance ID', get: (r) => `${r.id} ${r.grievanceId}` },
    { key: 'agent', label: 'Agent', options: uniqueOptions(data.executions, 'agentName'), get: (r) => r.agentName },
    { key: 'status', label: 'Result', options: toOptions(['Success', 'Failed']), get: (r) => r.status },
    { key: 'from', label: 'From date', type: 'from', get: (r) => r.startedAt },
    { key: 'to', label: 'To date', type: 'to', get: (r) => r.startedAt }
  ], [data.executions])

  const columns = [
    { key: 'id', header: 'Run ID', sortValue: (r) => r.id, render: (r) => <span className="nowrap">{r.id}</span> },
    { key: 'agent', header: 'Agent', sortValue: (r) => r.agentName, render: (r) => r.agentName },
    { key: 'grievance', header: 'Grievance ID', sortValue: (r) => r.grievanceId, render: (r) => <Link className="nowrap" to={`/grievances/${r.grievanceId}`}>{r.grievanceId}</Link> },
    { key: 'started', header: 'Started', sortValue: (r) => r.startedAt, render: (r) => <span className="nowrap">{formatDateTime(r.startedAt)}</span> },
    { key: 'duration', header: 'Processing time', sortValue: (r) => r.durationMs, render: (r) => `${r.durationMs} ms` },
    { key: 'confidence', header: 'Confidence', sortValue: (r) => r.confidence, render: (r) => (r.confidence === null ? 'Not available' : formatPercent(r.confidence)) },
    { key: 'status', header: 'Result', sortValue: (r) => r.status, render: (r) => <Badge value={r.status} /> },
    { key: 'error', header: 'Error', render: (r) => r.error || <span className="muted">None</span> },
    { key: 'actions', header: 'Actions', render: (r) => <button type="button" className="button button-small" onClick={() => setRun(r)}>View trace</button> }
  ]

  const table = useTable('executions', data.executions, fields, columns)

  return (
    <div className="stack">
      <p className="notice notice-warn">Simulated monitoring data. No AI agents are running and Langfuse is not connected.</p>
      <div className="agents">
        {data.agents.map((item) => (
          <article key={item.key} className="panel agent">
            <header>
              <IconSlot name={`agent-${item.key}`} size="lg" />
              <h2>{item.name}</h2>
              <Badge value={item.status} label={`${item.status} (simulated)`} />
            </header>
            <p>{item.description}</p>
            <Fields items={[
              ['Last execution', formatDateTime(item.lastRunAt)],
              ['Average processing time', `${item.averageMs} ms`],
              ['Average confidence', formatPercent(item.confidence)],
              ['Grievances processed', item.processed],
              ['Successful runs', item.successful],
              ['Failed runs', item.failed]
            ]} />
            <button type="button" className="button button-block" onClick={() => setAgentKey(item.key)}>View details</button>
          </article>
        ))}
      </div>
      <div className="grid grid-2">
        <TrendChart title="Agent activity overview" note="Runs per month across all agents" data={data.activity} xKey="month" xLabel="Month" yLabel="Runs" area series={[{ key: 'runs', label: 'Runs', color: CHART_COLORS.blue }]} />
        <DonutChart title="Execution distribution" data={data.distribution.map((item) => ({ name: item.name, value: item.runs }))} colors={distributionColors} valueLabel="Runs" />
        <BarsChart title="Average processing time" data={data.processingTime} xKey="name" xLabel="Agent" yLabel="Milliseconds" series={[{ key: 'milliseconds', label: 'Milliseconds', color: CHART_COLORS.blue }]} />
        <BarsChart title="Successful versus failed runs" data={data.outcomes} xKey="name" xLabel="Agent" yLabel="Runs" stacked series={[{ key: 'successful', label: 'Successful', color: CHART_COLORS.green }, { key: 'failed', label: 'Failed', color: CHART_COLORS.red }]} />
      </div>
      <Panel title="Recent agent activity">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Agent execution records" columns={columns} table={table} onRowClick={setRun} />
      </Panel>
      {agent && (
        <Dialog title={agent.name} variant="drawer" onClose={() => setAgentKey(null)}>
          <p>{agent.description}</p>
          <Fields items={[['Model (placeholder)', agent.model], ['Success rate', formatPercent(agent.successful / Math.max(1, agent.successful + agent.failed))], ['Total runs', history.length], ['Average time', `${agent.averageMs} ms`]]} />
          <h3>Execution errors</h3>
          {errors.length ? (
            <ul className="bullets">
              {errors.slice(0, 6).map((item) => <li key={item.id}>{formatDateTime(item.startedAt)}: {item.error} on {item.grievanceId}</li>)}
            </ul>
          ) : <EmptyState message="No errors recorded." />}
          <h3>Execution history, latest 15</h3>
          <ul className="case-list">
            {history.slice(0, 15).map((item) => (
              <li key={item.id}>
                <div>
                  <span className="case-title">{item.grievanceId}</span>
                  <span className="muted">{formatDateTime(item.startedAt)}, {item.durationMs} ms</span>
                </div>
                <Badge value={item.status} />
                <button type="button" className="button button-small" onClick={() => setRun(item)}>Trace</button>
              </li>
            ))}
          </ul>
        </Dialog>
      )}
      {run && (
        <Dialog title={`${run.agentName}, ${run.id}`} onClose={() => setRun(null)}>
          <Trace run={run} />
        </Dialog>
      )}
    </div>
  )
}
