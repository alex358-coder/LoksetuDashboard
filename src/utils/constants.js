export const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Resolved']
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low']
export const RISK_LEVELS = ['High', 'Medium', 'Low']
export const SLA_STATES = ['Overdue', 'At risk', 'On time']
export const REVIEW_STATUSES = ['Awaiting review', 'Under review', 'Decision recorded']
export const REVIEW_DECISIONS = [
  'Proceed with assignment',
  'Request more information from citizen',
  'Refer to specialised cell',
  'Escalate to senior officer'
]
export const ESCALATION_LEVELS = ['L1', 'L2', 'L3']
export const ESCALATION_STATUSES = ['Open', 'Under review', 'Action taken', 'Resolved']
export const ACTOR_TYPES = ['AI_SYSTEM', 'Human Officer']

export const CHART_COLORS = {
  blue: '#2a78d6',
  orange: '#d0700d',
  green: '#1f8a5b',
  red: '#c93a3a',
  magenta: '#c2418f'
}

export const STATUS_COLORS = {
  Pending: CHART_COLORS.orange,
  Assigned: CHART_COLORS.blue,
  'In Progress': CHART_COLORS.magenta,
  Resolved: CHART_COLORS.green
}

export const TONES = {
  Pending: 'warn',
  Assigned: 'info',
  'In Progress': 'progress',
  Resolved: 'good',
  Critical: 'bad',
  High: 'warn',
  Medium: 'info',
  Low: 'neutral',
  Overdue: 'bad',
  'At risk': 'warn',
  'On time': 'good',
  'Awaiting review': 'warn',
  'Under review': 'info',
  'Decision recorded': 'good',
  Open: 'bad',
  'Action taken': 'progress',
  L1: 'info',
  L2: 'warn',
  L3: 'bad',
  AI_SYSTEM: 'ai',
  'Human Officer': 'info',
  Success: 'good',
  Failed: 'bad',
  Active: 'good',
  Degraded: 'warn',
  Idle: 'neutral',
  Confirmed: 'good',
  'Awaiting confirmation': 'warn',
  Unassigned: 'neutral'
}
