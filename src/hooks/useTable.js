import { useEffect, useMemo } from 'react'
import { useApp } from '../context/AppContext'

const emptyState = { filters: {}, sort: null, page: 1 }

const matches = (row, field, value) => {
  if (!value) return true
  if (field.type === 'search') return field.get(row).toLowerCase().includes(value.trim().toLowerCase())
  if (field.type === 'from') return field.get(row).slice(0, 10) >= value
  if (field.type === 'to') return field.get(row).slice(0, 10) <= value
  return field.get(row) === value
}

export function useTable(tableKey, rows, fields, columns, initialFilters) {
  const { tables, setTable, preferences } = useApp()
  const state = tables[tableKey] || emptyState
  const initialSignature = JSON.stringify(initialFilters || {})

  useEffect(() => {
    if (initialSignature !== '{}') setTable(tableKey, () => ({ ...emptyState, filters: JSON.parse(initialSignature) }))
  }, [initialSignature, tableKey, setTable])

  const filtered = useMemo(
    () => (rows || []).filter((row) => fields.every((field) => matches(row, field, state.filters[field.key]))),
    [rows, fields, state.filters]
  )

  const sorted = useMemo(() => {
    const column = columns.find((item) => item.key === state.sort?.key)
    if (!column) return filtered
    const direction = state.sort.direction === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      const first = column.sortValue(a) ?? ''
      const second = column.sortValue(b) ?? ''
      return (typeof first === 'number' ? first - second : String(first).localeCompare(String(second))) * direction
    })
  }, [filtered, columns, state.sort])

  const pageSize = preferences.pageSize
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const page = Math.min(state.page, pageCount)
  const update = (changes) => setTable(tableKey, (current = emptyState) => ({ ...current, ...changes(current) }))

  return {
    filters: state.filters,
    sort: state.sort,
    page,
    pageCount,
    pageSize,
    total: sorted.length,
    rows: sorted.slice((page - 1) * pageSize, page * pageSize),
    allRows: sorted,
    setFilter: (key, value) => update((current) => ({ filters: { ...current.filters, [key]: value }, page: 1 })),
    clearFilters: () => update(() => ({ filters: {}, page: 1 })),
    setPage: (value) => update(() => ({ page: value })),
    toggleSort: (key) => update((current) => ({ sort: { key, direction: current.sort?.key === key && current.sort.direction === 'asc' ? 'desc' : 'asc' }, page: 1 }))
  }
}
