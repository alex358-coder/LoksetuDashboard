import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { AiNotice, Fields, Panel, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { Dialog } from '../../components/dialogs/Dialog'
import { FilterBar } from '../../components/forms/FilterBar'
import { DataTable } from '../../components/tables/DataTable'
import { useApi } from '../../hooks/useApi'
import { useTable } from '../../hooks/useTable'
import { duplicateService } from '../../services/duplicateService'
import { formatDate, formatPercent, uniqueOptions } from '../../utils/format'

export default function DuplicateIncidents() {
  const query = useApi(duplicateService.list)
  return <Loadable query={query}>{(rows) => <IncidentTable rows={rows} />}</Loadable>
}

function IncidentTable({ rows }) {
  const [params, setParams] = useSearchParams()
  const selected = rows.find((row) => row.id === params.get('incident'))
  const open = (id) => setParams(id ? { incident: id } : {}, { replace: true })

  const fields = useMemo(() => [
    { key: 'q', label: 'Search', type: 'search', placeholder: 'Incident ID or title', get: (r) => `${r.id} ${r.title}` },
    { key: 'category', label: 'Category', options: uniqueOptions(rows, 'category'), get: (r) => r.category },
    { key: 'location', label: 'Location', options: uniqueOptions(rows, 'location'), get: (r) => r.location }
  ], [rows])

  const columns = [
    { key: 'id', header: 'Incident ID', sortValue: (r) => r.id, render: (r) => <span className="nowrap">{r.id}</span> },
    { key: 'title', header: 'Incident', sortValue: (r) => r.title, render: (r) => <span className="cell-title">{r.title}</span> },
    { key: 'count', header: 'Related grievances', sortValue: (r) => r.count, render: (r) => r.count },
    { key: 'location', header: 'Location', sortValue: (r) => r.location, render: (r) => r.location },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => r.category },
    { key: 'similarity', header: 'Similarity', sortValue: (r) => r.similarity, render: (r) => formatPercent(r.similarity) },
    { key: 'first', header: 'First reported', sortValue: (r) => r.firstReportedAt, render: (r) => <span className="nowrap">{formatDate(r.firstReportedAt)}</span> },
    { key: 'latest', header: 'Latest reported', sortValue: (r) => r.latestReportedAt, render: (r) => <span className="nowrap">{formatDate(r.latestReportedAt)}</span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <Badge value={r.status} tone={r.status === 'Open' ? 'warn' : 'info'} /> },
    { key: 'actions', header: 'Actions', render: (r) => <button type="button" className="button button-small" onClick={() => open(r.id)}>View related</button> }
  ]

  const table = useTable('duplicates', rows, fields, columns)

  return (
    <div className="stack">
      <p className="notice notice-info">Complaints are grouped only when category, semantic similarity, location and time window all match. No complaint is deleted: each citizen keeps an individual ID and status.</p>
      <Panel title="Incident groups">
        <FilterBar fields={fields} table={table} />
        <DataTable caption="Duplicate incident groups" columns={columns} table={table} onRowClick={(row) => open(row.id)} />
      </Panel>
      {selected && (
        <Dialog title={`${selected.id}: ${selected.title}`} variant="drawer" onClose={() => open(null)}>
          <Fields items={[['Common work order (sample)', selected.workOrder], ['Related grievances', selected.count], ['Location', selected.location], ['Category', selected.category]]} />
          <h3>Similarity information</h3>
          <AiNotice>
            <p>
              Required: similarity at least {formatPercent(selected.thresholds.similarity)}, within {selected.thresholds.distanceMetres} m and {selected.thresholds.windowHours} hours, same category. These thresholds are sample values.
            </p>
          </AiNotice>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {['Grievance', 'Status', 'Similarity', 'Distance', 'Hours after first', 'Officer'].map((heading) => <th key={heading} scope="col">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {selected.members.map((member, index) => (
                  <tr key={member.grievanceId}>
                    <td><Link className="nowrap" to={`/grievances/${member.grievanceId}`}>{member.grievanceId}</Link></td>
                    <td><Badge value={member.grievance.status} /></td>
                    <td>{index ? formatPercent(member.similarity) : 'Reference'}</td>
                    <td>{member.distanceMetres} m</td>
                    <td>{member.hoursApart}</td>
                    <td>{member.grievance.officerName || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Incident history</h3>
          <Timeline items={selected.history} />
        </Dialog>
      )}
    </div>
  )
}
