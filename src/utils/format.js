const HOUR = 3600000

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : 'Not available')

export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : 'Not available')

export const formatPercent = (value) => (value === null || value === undefined ? 'Not available' : `${Math.round(value * 100)}%`)

export const formatDuration = (milliseconds) => {
  const hours = Math.floor(Math.abs(milliseconds) / HOUR)
  if (hours >= 48) return `${Math.floor(hours / 24)}d ${hours % 24}h`
  if (hours >= 1) return `${hours}h`
  return `${Math.max(1, Math.floor(Math.abs(milliseconds) / 60000))}m`
}

export const remainingLabel = (record) => {
  if (record.resolvedAt) {
    return new Date(record.resolvedAt) <= new Date(record.slaDeadline) ? 'Met deadline' : 'Resolved late'
  }
  const difference = new Date(record.slaDeadline) - Date.now()
  return difference < 0 ? `${formatDuration(difference)} overdue` : `${formatDuration(difference)} left`
}

export const slaState = (record) => {
  const deadline = new Date(record.slaDeadline).getTime()
  if (record.resolvedAt) return new Date(record.resolvedAt).getTime() <= deadline ? 'On time' : 'Overdue'
  if (deadline < Date.now()) return 'Overdue'
  if (deadline - Date.now() < 48 * HOUR || record.delayRisk === 'High') return 'At risk'
  return 'On time'
}

export const slaElapsed = (record) => {
  const start = new Date(record.submittedAt).getTime()
  const end = new Date(record.slaDeadline).getTime()
  const current = record.resolvedAt ? new Date(record.resolvedAt).getTime() : Date.now()
  return Math.min(1, Math.max(0, (current - start) / (end - start)))
}

export const toOptions = (values) => values.map((value) => ({ value, label: value }))

export const uniqueOptions = (rows, key) => toOptions([...new Set(rows.map((row) => row[key]).filter(Boolean))].sort())

export const downloadCsv = (filename, columns, rows) => {
  const escape = (value) => {
    const text = String(value ?? '')
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text
    return `"${safe.replace(/"/g, '""')}"`
  }
  const lines = [
    columns.map((column) => escape(column.label)).join(','),
    ...rows.map((row) => columns.map((column) => escape(column.value(row))).join(','))
  ]
  const url = URL.createObjectURL(new Blob([`﻿${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
