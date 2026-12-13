import { Link } from 'react-router-dom'
import { formatDateTime, formatPercent, remainingLabel, slaElapsed, slaState } from '../../utils/format'
import { Badge } from './Badge'
import { EmptyState } from './States'
import { IconSlot } from './Placeholder'

export function Panel({ title, note, actions, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      {(title || actions) && (
        <header className="panel-head">
          <div>
            <h2>{title}</h2>
            {note && <p>{note}</p>}
          </div>
          {actions && <div className="actions">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export function Fields({ items }) {
  return (
    <dl className="fields">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? 'Not available'}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Timeline({ items }) {
  if (!items.length) return <EmptyState message="No history has been recorded yet." />
  return (
    <ol className="timeline">
      {items.map((item, index) => (
        <li key={`${item.at}-${index}`} className={item.actorType === 'AI_SYSTEM' ? 'is-ai' : item.actorType === 'Human Officer' ? 'is-officer' : ''}>
          <div className="timeline-head">
            <strong>{item.title || item.actor}</strong>
            <time>{formatDateTime(item.at)}</time>
          </div>
          {item.note && <p>{item.note}</p>}
          <span className="muted">
            {item.title ? `${item.actor}. ` : ''}
            {item.actorType === 'AI_SYSTEM' ? 'AI_SYSTEM' : item.actorType}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function SlaMeter({ record }) {
  const state = slaState(record)
  return (
    <div className="sla-meter">
      <span className="sla-track">
        <span className={`sla-fill tone-${state === 'Overdue' ? 'bad' : state === 'At risk' ? 'warn' : 'good'}`} style={{ width: `${slaElapsed(record) * 100}%` }} />
      </span>
      <span className="sla-label">{remainingLabel(record)}</span>
    </div>
  )
}

export function StatCard({ label, value, description, trend, tone = 'info', icon, to, onClick }) {
  const content = (
    <>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <IconSlot name={icon} />
      </div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{description}</span>
      {trend !== undefined && (
        <span className="stat-trend">
          {trend === null ? 'No earlier data to compare' : `${trend > 0 ? 'Up' : trend < 0 ? 'Down' : 'No change'} ${trend ? `${Math.abs(trend)}%` : ''} over the previous 30 days`}
        </span>
      )}
    </>
  )
  const className = `stat stat-${tone}`
  if (to) return <Link className={className} to={to}>{content}</Link>
  if (onClick) return <button type="button" className={className} onClick={onClick}>{content}</button>
  return <div className={className}>{content}</div>
}

export function AiNotice({ children, confidence }) {
  return (
    <div className="ai-box">
      <div className="ai-box-head">
        <Badge tone="ai" value="AI" label="AI generated, unverified demo data" />
        {confidence !== undefined && <span>Confidence {formatPercent(confidence)}</span>}
      </div>
      {children}
    </div>
  )
}

export function CaseList({ records, empty, meta }) {
  if (!records.length) return <EmptyState message={empty} />
  return (
    <ul className="case-list">
      {records.map((record) => (
        <li key={record.id}>
          <Link to={`/grievances/${record.id}`}>
            <span className="case-title">{record.title}</span>
            <span className="muted">{record.id}. {record.category}</span>
          </Link>
          {meta(record)}
        </li>
      ))}
    </ul>
  )
}
