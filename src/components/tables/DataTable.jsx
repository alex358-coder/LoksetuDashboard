import { EmptyState } from '../common/States'

export function Pagination({ table }) {
  const { page, pageCount, pageSize, total, setPage } = table
  return (
    <nav className="pagination" aria-label="Pagination">
      <span>
        {total ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}` : '0 records'}
      </span>
      <div className="actions">
        <button type="button" className="button button-small" onClick={() => setPage(1)} disabled={page === 1}>First</button>
        <button type="button" className="button button-small" onClick={() => setPage(page - 1)} disabled={page === 1}>Previous</button>
        <span>Page {page} of {pageCount}</span>
        <button type="button" className="button button-small" onClick={() => setPage(page + 1)} disabled={page === pageCount}>Next</button>
        <button type="button" className="button button-small" onClick={() => setPage(pageCount)} disabled={page === pageCount}>Last</button>
      </div>
    </nav>
  )
}

export function DataTable({ columns, table, rowKey = (row) => row.id, onRowClick, rowClass, caption }) {
  return (
    <>
      <div className="table-scroll data-table" tabIndex={0}>
        <table>
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const sorted = table.sort?.key === column.key ? table.sort.direction : null
                return (
                  <th key={column.key} scope="col" aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {column.sortValue ? (
                      <button type="button" className="sort-button" onClick={() => table.toggleSort(column.key)}>
                        {column.header}
                        <span className={`sort-mark ${sorted || ''}`} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={rowKey(row)}
                className={`${onRowClick ? 'is-clickable' : ''} ${rowClass?.(row) || ''}`}
                onClick={onRowClick ? (event) => !event.target.closest('button, a, dialog') && onRowClick(row) : undefined}
              >
                {columns.map((column) => (
                  <td key={column.key}>{column.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!table.total && <EmptyState title="No matching records" message="Change or clear the filters to see more results." />}
      <Pagination table={table} />
    </>
  )
}
