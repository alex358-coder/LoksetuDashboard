import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { AiNotice, Fields, Panel, SlaMeter, Timeline } from '../../components/common/Display'
import { EmptyState, Loadable } from '../../components/common/States'
import { Tabs } from '../../components/common/Tabs'
import { CaseActionDialog } from '../../components/dialogs/CaseActionDialog'
import { FormDialog } from '../../components/dialogs/FormDialog'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { auditService } from '../../services/auditService'
import { duplicateService } from '../../services/duplicateService'
import { grievanceService } from '../../services/grievanceService'
import { sensitiveService } from '../../services/sensitiveService'
import { formatDateTime, formatPercent } from '../../utils/format'

export default function GrievanceDetails() {
  const { id } = useParams()
  const query = useApi(() => grievanceService.detail(id), id)
  return <Loadable query={query} rows={10}>{(record) => <Record key={record.id} record={record} />}</Loadable>
}

function DuplicateInfo({ record }) {
  const query = useApi(duplicateService.list)
  return (
    <Loadable query={query} rows={2}>
      {(incidents) => {
        const incident = incidents.find((item) => item.id === record.incidentId)
        if (!incident) return <EmptyState message="This grievance is not linked to any incident group." />
        return (
          <>
            <p>
              Linked to <Link to={`/duplicates?incident=${incident.id}`}>{incident.id}</Link> with {incident.count - 1} other complaints. This grievance keeps its own ID and status.
            </p>
            <ul className="chips">
              {incident.members.filter((member) => member.grievanceId !== record.id).map((member) => (
                <li key={member.grievanceId}><Link to={`/grievances/${member.grievanceId}`}>{member.grievanceId}</Link> <Badge value={member.grievance.status} /></li>
              ))}
            </ul>
          </>
        )
      }}
    </Loadable>
  )
}

function AuditHistory({ grievanceId }) {
  const query = useApi(auditService.list)
  return (
    <Loadable query={query} rows={3}>
      {(logs) => (
        <>
          <p><Link to={`/audit?grievance=${grievanceId}`}>Open these entries in Audit Logs</Link></p>
          <Timeline items={logs.filter((log) => log.grievanceId === grievanceId).map((log) => ({ at: log.timestamp, title: log.action, note: log.explanation, actor: log.actor, actorType: log.actorType })).reverse()} />
        </>
      )}
    </Loadable>
  )
}

function Record({ record }) {
  const { officer } = useAuth()
  const [action, setAction] = useState(null)
  const [revealing, setRevealing] = useState(false)
  const [identity, setIdentity] = useState(null)
  const [tab, setTab] = useState('Activity timeline')
  const restricted = record.sensitive && !officer.canViewProtected
  const resolved = record.status === 'Resolved'
  const citizen = identity || record.citizen

  const buttons = [
    ['department', 'Assign department', resolved],
    ['officer', 'Assign officer', resolved],
    ['reassign', 'Reassign', resolved || !record.officerId],
    ['status', 'Update status', false],
    ['remark', 'Add remark', false],
    ['escalate', 'Escalate', resolved || record.escalated],
    ...(record.review ? [['decision', 'Record review decision', false]] : [])
  ]

  const officerHistory = record.timeline.filter((item) => item.actorType === 'Human Officer')

  return (
    <div className="stack">
      <section className="panel record-head">
        <div>
          <span className="muted">{record.id}</span>
          <h2>{record.title}</h2>
          <div className="actions">
            <Badge value={record.status} />
            <Badge value={record.priority} label={`${record.priority} priority`} />
            {record.sensitive && <Badge tone="ai" value="Sensitive" />}
            {record.escalated && <Badge tone="bad" value="Escalated" />}
            {record.dispute && <Badge tone="bad" value="Resolution disputed" />}
          </div>
        </div>
        <div className="record-sla">
          <span>SLA deadline {formatDateTime(record.slaDeadline)}</span>
          <SlaMeter record={record} />
        </div>
      </section>

      {restricted && <p className="notice notice-bad">This is a protected case. Your account can see its reference and status but cannot read protected details or act on it.</p>}
      {record.sensitive && <p className="notice notice-warn">Sensitive case. It is never closed automatically and needs a recorded human decision before it can be resolved.</p>}
      {record.dispute && <p className="notice notice-bad">Citizen disputed the resolution on {formatDateTime(record.dispute.at)}: {record.dispute.reason} Update the status to reopen the case.</p>}

      <div className="toolbar" aria-label="Officer actions">
        {buttons.map(([type, label, disabled]) => (
          <button key={type} type="button" className={`button ${type === 'status' ? 'button-primary' : ''}`} disabled={disabled || restricted} onClick={() => setAction(type)}>{label}</button>
        ))}
        <button type="button" className="button" onClick={() => setTab('Audit history')}>View audit history</button>
      </div>

      <div className="grid grid-wide">
        <div className="stack">
          <Panel title="Complaint description">
            <p className="prose">{record.description}</p>
            {record.originalText && <p className="prose original" lang="hi">{record.originalText}</p>}
          </Panel>
          <Panel title="Grievance information">
            <Fields items={[
              ['Category', record.category],
              ['Subcategory', record.subcategory],
              ['Priority', record.priority],
              ['Urgency', record.urgency],
              ['Submitted', formatDateTime(record.submittedAt)],
              ['Current status', record.status],
              ['Current department', record.department || 'Not assigned'],
              ['Assigned officer', record.officerName || 'Unassigned'],
              ['Assignment source', record.assignmentSource || 'Not assigned'],
              ['SLA deadline', formatDateTime(record.slaDeadline)]
            ]} />
          </Panel>
          <div className="grid grid-2">
            <Panel
              title="Citizen information"
              actions={record.identityProtected && !identity && officer.canViewProtected && <button type="button" className="button button-small" onClick={() => setRevealing(true)}>View identity</button>}
            >
              <Fields items={[['Name', citizen.name], ['Phone', citizen.phone], ['Submitted through', citizen.channel]]} />
              {identity && <p className="muted">This access was written to the audit log.</p>}
            </Panel>
            <Panel title="Location details">
              <Fields items={[['Address', record.location.address], ['Locality', record.location.locality], ['Ward', record.location.ward], ['PIN code', record.location.pincode]]} />
            </Panel>
          </div>
          <Panel title="History">
            <Tabs options={['Activity timeline', 'Officer action history', 'Internal remarks', 'Audit history']} value={tab} onChange={setTab} />
            {tab === 'Activity timeline' && <Timeline items={record.timeline} />}
            {tab === 'Officer action history' && <Timeline items={officerHistory} />}
            {tab === 'Internal remarks' && <Timeline items={record.remarks.map((remark) => ({ at: remark.at, title: remark.text, actor: remark.actor, actorType: 'Human Officer' }))} />}
            {tab === 'Audit history' && <AuditHistory grievanceId={record.id} />}
          </Panel>
        </div>
        <div className="stack">
          <Panel title="AI assessment">
            <AiNotice confidence={record.confidence}>
              <p><strong>Summary.</strong> {record.summary}</p>
              <p><strong>Recommended department.</strong> {record.recommendation.department}</p>
              <p><strong>Predicted delay risk.</strong> {record.delayRisk ? `${record.delayRisk} (${formatPercent(record.delayProbability)})` : 'Not applicable to resolved cases'}</p>
            </AiNotice>
          </Panel>
          <Panel title="Policy explanation" note={record.policy.rule}>
            <p>{record.policy.explanation}</p>
          </Panel>
          {record.review && (
            <Panel title="Human review">
              <Fields items={[['Review status', record.review.status], ['Reason for review', record.review.reason], ['Reviewing officer', record.review.reviewerName || 'Not assigned'], ['Officer decision', record.review.decision || 'No decision yet']]} />
            </Panel>
          )}
          <Panel title="Similar historical cases" note="Suggested by retrieval, not verified">
            {record.similarCases.length ? (
              <ul className="case-list">
                {record.similarCases.map((item) => (
                  <li key={item.id}>
                    <Link to={`/grievances/${item.id}`}>
                      <span className="case-title">{item.title}</span>
                      <span className="muted">{item.id}. {item.locality}. Resolved in {item.resolutionDays} days.</span>
                    </Link>
                    <span>{formatPercent(item.similarity)} similar</span>
                  </li>
                ))}
              </ul>
            ) : <EmptyState message="No comparable resolved cases were found." />}
          </Panel>
          <Panel title="Duplicate incident">
            <DuplicateInfo record={record} />
          </Panel>
        </div>
      </div>

      {action && <CaseActionDialog type={action} record={record} onClose={() => setAction(null)} />}
      {revealing && (
        <FormDialog
          title="View protected identity"
          description="Access is limited to authorised officers and is recorded."
          fields={[{ name: 'purpose', label: 'Purpose of access', type: 'textarea', required: true }]}
          submitLabel="View identity"
          confirmMessage="Your name and purpose will be written to the audit log. Continue?"
          successMessage="Identity shown. Access recorded."
          onSubmit={async (values) => setIdentity(await sensitiveService.revealIdentity(record.id, values))}
          onClose={() => setRevealing(false)}
        />
      )}
    </div>
  )
}
