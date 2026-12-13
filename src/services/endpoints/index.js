const id = (value) => encodeURIComponent(value)

export const endpoints = {
  auth: { login: '/placeholder/auth/login', logout: '/placeholder/auth/logout' },
  grievances: {
    list: '/placeholder/grievances',
    detail: (value) => `/placeholder/grievances/${id(value)}`,
    status: (value) => `/placeholder/grievances/${id(value)}/status`,
    remarks: (value) => `/placeholder/grievances/${id(value)}/remarks`
  },
  departments: { reference: '/placeholder/reference' },
  assignments: { assign: (value) => `/placeholder/grievances/${id(value)}/assignment` },
  sensitive: {
    reviewer: (value) => `/placeholder/reviews/${id(value)}/reviewer`,
    remarks: (value) => `/placeholder/reviews/${id(value)}/remarks`,
    decision: (value) => `/placeholder/reviews/${id(value)}/decision`,
    reveal: (value) => `/placeholder/reviews/${id(value)}/identity`
  },
  duplicates: { list: '/placeholder/incidents' },
  sla: { overview: '/placeholder/sla' },
  escalations: {
    list: '/placeholder/escalations',
    create: (value) => `/placeholder/grievances/${id(value)}/escalations`,
    update: (value) => `/placeholder/escalations/${id(value)}`
  },
  audit: { list: '/placeholder/audit-logs' },
  ai: { overview: '/placeholder/ai-agents' },
  notifications: {
    list: '/placeholder/notifications',
    read: (value) => `/placeholder/notifications/${id(value)}/read`,
    readAll: '/placeholder/notifications/read-all'
  },
  analytics: { dashboard: '/placeholder/analytics/dashboard' }
}
