import { Link } from 'react-router-dom'
import { BarsChart, DonutChart, TrendChart } from '../../components/charts/Charts'
import { Badge } from '../../components/common/Badge'
import { AiNotice, CaseList, Panel, SlaMeter, StatCard, Timeline } from '../../components/common/Display'
import { Loadable } from '../../components/common/States'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { analyticsService } from '../../services/analyticsService'
import { CHART_COLORS, STATUS_COLORS, STATUSES } from '../../utils/constants'

const tones = { total: 'info', pending: 'warn', assigned: 'info', resolved: 'good', sensitive: 'ai', overdue: 'bad' }

const shortcuts = [
  ['Review sensitive cases', '/sensitive'],
  ['Assign pending cases', '/assignments'],
  ['Check SLA risk', '/sla'],
  ['Open escalations', '/escalations'],
  ['View audit logs', '/audit']
]

export default function Dashboard() {
  const { officer } = useAuth()
  const query = useApi(analyticsService.dashboard)

  return (
    <Loadable query={query} rows={10}>
      {(data) => (
        <div className="stack">
          <div className="welcome">
            <p>Signed in as <strong>{officer.name}</strong>, {officer.designation}.</p>
            <nav className="actions" aria-label="Quick actions">
              {shortcuts.map(([label, path]) => <Link key={path} className="button button-small" to={path}>{label}</Link>)}
            </nav>
          </div>
          <div className="stats">
            {data.metrics.map((metric) => (
              <StatCard key={metric.key} label={metric.label} value={metric.value} description={metric.description} trend={metric.trend} tone={tones[metric.key]} icon={metric.key} to={metric.link} />
            ))}
          </div>
          <div className="grid grid-wide">
            <TrendChart title="Grievance trends" note="Received and resolved per month. The current month is partial." data={data.trends} xKey="month" xLabel="Month" yLabel="Grievances" series={[{ key: 'received', label: 'Received', color: CHART_COLORS.blue }, { key: 'resolved', label: 'Resolved', color: CHART_COLORS.green }]} />
            <DonutChart title="Status distribution" data={data.statusDistribution} colors={STATUSES.map((status) => STATUS_COLORS[status])} />
          </div>
          <div className="grid grid-2">
            <BarsChart title="Grievances by department" data={data.departmentVolume} xKey="name" xLabel="Grievances" horizontal series={[{ key: 'grievances', label: 'Grievances', color: CHART_COLORS.blue }]} />
            <BarsChart title="Most common categories" data={data.categoryDistribution} xKey="name" xLabel="Grievances" horizontal series={[{ key: 'grievances', label: 'Grievances', color: CHART_COLORS.blue }]} />
          </div>
          <div className="grid grid-wide">
            <Panel title="Recent grievances" actions={<Link className="button button-small" to="/grievances">View all</Link>}>
              <CaseList records={data.recent} empty="No grievances received yet." meta={(record) => <Badge value={record.status} />} />
            </Panel>
            <DonutChart title="SLA performance" note="Resolved cases against their deadline." data={data.slaPerformance} colors={[CHART_COLORS.green, CHART_COLORS.red]} valueLabel="Resolved" />
          </div>
          <div className="grid grid-3">
            <Panel title="Critical alerts" note="Open critical priority cases">
              <CaseList records={data.critical} empty="No critical cases are open." meta={(record) => <SlaMeter record={record} />} />
            </Panel>
            <Panel title="Awaiting human review" note="Sensitive or uncertain cases">
              <CaseList records={data.reviewQueue} empty="The review queue is clear." meta={(record) => <Badge value={record.review.status} />} />
            </Panel>
            <Panel title="Upcoming SLA deadlines" note="Nearest first">
              <CaseList records={data.upcoming} empty="No upcoming deadlines." meta={(record) => <SlaMeter record={record} />} />
            </Panel>
          </div>
          <div className="grid grid-2">
            <Panel title="Recent officer activity">
              <Timeline items={data.activity.map((log) => ({ at: log.timestamp, title: `${log.action} on ${log.grievanceId}`, actor: log.actor, actorType: log.actorType }))} />
            </Panel>
            <Panel title="AI insights">
              <AiNotice>
                <ul className="bullets">
                  {data.insights.map((insight) => <li key={insight}>{insight}</li>)}
                </ul>
                <p className="muted">These are suggestions for attention. They are not officer decisions.</p>
              </AiNotice>
            </Panel>
          </div>
        </div>
      )}
    </Loadable>
  )
}
