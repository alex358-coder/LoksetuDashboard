import { useState } from 'react'
import { Panel } from '../common/Display'
import { EmptyState } from '../common/States'

export function ChartCard({ title, note, data, xKey, series, className, children }) {
  const [asTable, setAsTable] = useState(false)
  const empty = !data?.length || data.every((row) => series.every((item) => !row[item.key]))
  return (
    <Panel
      title={title}
      note={note}
      className={className}
      actions={!empty && (
        <button type="button" className="button button-small button-quiet" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {asTable ? 'Show chart' : 'Show table'}
        </button>
      )}
    >
      {empty && <EmptyState title="No data yet" message="This chart fills in when records are available." />}
      {!empty && !asTable && <div className="chart">{children}</div>}
      {!empty && asTable && (
        <div className="table-scroll chart-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Label</th>
                {series.map((item) => <th key={item.key} scope="col">{item.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row[xKey]}>
                  <th scope="row">{row[xKey]}</th>
                  {series.map((item) => <td key={item.key}>{row[item.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
