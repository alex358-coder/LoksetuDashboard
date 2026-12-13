import {
  Activity, Archive, ArrowUpCircle, BellRing, Bot, Building2, CheckCircle2, ClipboardList,
  Clock, Copy, Database, FileText, Inbox, LayoutDashboard, Menu, PanelLeftClose,
  PanelLeftOpen, Search, ShieldAlert, ShieldCheck, Timer, TrendingUp, TriangleAlert,
  User, UserCheck, Zap
} from 'lucide-react'

import logo from '../../assets/logo.png'

const icons = {
  dashboard: LayoutDashboard,
  grievances: ClipboardList,
  shield: ShieldAlert,
  duplicate: Copy,
  assignment: Building2,
  clock: Clock,
  escalation: ArrowUpCircle,
  log: FileText,
  agent: Bot,
  user: User,
  bell: BellRing,
  menu: Menu,
  expand: PanelLeftOpen,
  collapse: PanelLeftClose,
  total: Archive,
  pending: Inbox,
  assigned: UserCheck,
  resolved: CheckCircle2,
  sensitive: ShieldAlert,
  overdue: TriangleAlert,
  records: Database,
  'on-time': CheckCircle2,
  'at-risk': Timer,
  'agent-intake': Inbox,
  'agent-rag': Search,
  'agent-policy': ShieldCheck,
  'agent-duplicate': Copy,
  'agent-predictive': TrendingUp,
  'agent-action': Zap
}

export function IconSlot({ name, size = 'md' }) {
  const Icon = icons[name] || Activity
  return <Icon size={size === 'lg' ? 32 : 18} aria-hidden="true" style={{ flex: 'none' }} />
}

export function LogoSlot() {
  return (
    <img
      src={logo}
      alt="Loksetu logo"
      width={44}
      height={44}
      style={{ flex: 'none', objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 3 }}
    />
  )
}