# Loksetu Officer Dashboard

## 1. Project overview

The officer-facing frontend for Loksetu, a multilingual public grievance redressal platform. It runs entirely on sample data through a mock adapter. It contains no backend, database, authentication server or AI agent.

## 2. Technologies

React, JavaScript, React Router DOM, Recharts, Axios, CSS with custom properties, and Vite for development and builds. Exact versions are in `package.json`. Icons and images are not embedded.

## 3. Installation

Requires Node.js 20.19 or later (22.12 or later on the 22 line).

```bash
npm install
```

## 4. Running

```bash
npm run dev
npm run build
npm run preview
```

`npm run dev` prints the local address, normally `http://localhost:5173`. A production host must serve `index.html` for every path, because routing happens in the browser.

### Demo accounts

| Username | Password | Protected cases |
|---|---|---|
| `nodal.officer@demo.invalid` | `Demo@123` | Authorised |
| `desk.officer@demo.invalid` | `Demo@123` | Restricted |

This sign in is a demonstration only and provides no security.

## 5. Folder structure

```
src/
  assets/            add logo, photo and icon files here
  components/
    common/          badges, panels, stat cards, timeline, states, tabs, toasts, placeholders
    layout/          app layout, sidebar, header menus
    charts/          chart container, line, area, bar and donut charts
    tables/          data table and pagination
    dialogs/         dialog, form dialog, grievance action dialogs
    forms/           filter bar and form fields
  pages/             one folder per screen
  routes/            route table and navigation list
  services/
    api/             Axios client, mock adapter, failure simulation switch
    endpoints/       every endpoint path in one file
    *Service.js      one service per domain
  context/           authentication, app and notification state
  hooks/             useApi and useTable
  mocks/             sample data and mock request handlers
  utils/             constants, formatting, CSV export, browser storage
  styles/            design tokens, layout, components
```

## 6. Modules

| Route | Module | What it does |
|---|---|---|
| `/login` | Officer sign in | Validation, show or hide password, remember me, loading and invalid credential states. Forgot password shows a notice that it needs the backend. |
| `/` | Dashboard | Six statistic cards that open filtered views, five charts, recent and critical cases, review queue, deadlines, officer activity, labelled AI insights, quick actions. |
| `/grievances` | Grievance management | Search, ID search, category, department, status, priority and date filters, sorting, pagination, CSV export of the filtered rows. |
| `/grievances/:id` | Grievance details | Case, citizen and location information, AI assessment, policy explanation, similar cases, duplicate links, timeline, officer history, remarks, audit history and all officer actions. |
| `/sensitive` | Sensitive cases | Human review queue with reviewer assignment, remarks, decisions and history. |
| `/duplicates` | Duplicate incidents | Incident groups, match measurements, member grievances, sample work order and history. |
| `/assignments` | Department assignment | AI recommendation shown apart from the confirmed assignment, source, status, reassignment and history. |
| `/sla` | SLA monitoring | Active, on time, at risk and overdue records, four charts, delay predictions and SLA history. |
| `/escalations` | Escalations | Supervisor assignment, remarks, status updates, resolution information and history. |
| `/audit` | Audit logs | Filterable AI and officer entries with detail view and per-grievance history. |
| `/ai-agents` | AI agent monitoring | Six simulated agents, charts, execution records, errors and mock traces. |
| `/profile` | Officer profile | Profile, table page size, sidebar preference, error state preview, logout. |

The header holds the page title, breadcrumbs, global search, notifications and the account menu.

### Policy rules represented in the demo

The mock handlers in `src/mocks/handlers` enforce these. **The real backend must enforce every one of them again.** Browser code can be bypassed.

- There is no reject status or reject action.
- Sensitive and low confidence cases are not assigned by AI.
- A case in review cannot be marked resolved until an officer records a decision.
- Resolving needs an assigned officer and a resolution note.
- Protected identities are never included in list or detail responses. An authorised officer requests them separately, states a purpose, and the access is audited.
- Restricted officers do not receive protected descriptions, locations or notes.
- Only authorised officers can be assigned to a sensitive case.
- Grouped complaints keep their own ID and status.
- Resolving an escalation does not resolve the grievance.
- Officer changes write an audit entry under the officer's name.

Citizen disputes originate in the citizen application, so this dashboard only displays them. Updating the status reopens a disputed case.

## 7. Main components

`DataTable`, `Pagination`, `FilterBar`, `SearchBar`, `FilterDropdown`, `DateFilter`, `FormFields`, `FormDialog` (includes the confirmation step), `CaseActionDialog`, `Dialog` (modal and side drawer), `ChartCard`, `TrendChart`, `BarsChart`, `DonutChart`, `StatCard`, `Panel`, `Fields`, `Timeline`, `SlaMeter`, `Badge` (status and priority), `CaseList`, `AiNotice`, `Tabs`, `Toasts`, `Skeleton`, `EmptyState`, `ErrorState`, `Loadable`, `IconSlot`, `LogoSlot`.

### Adding icons and images

- Icons: edit `IconSlot` in `components/common/Placeholder.jsx` and map its `name` prop to your icon. Lucide React is not installed; add it with `npm install lucide-react` if wanted.
- Logo: replace the contents of `LogoSlot`.
- Officer photo: replace the elements marked `data-image="officer-photo"`.

## 8. Charts

`components/charts/Charts.jsx` exports three components. All take data through props.

```jsx
<TrendChart title="" data={rows} xKey="month" series={[{ key, label, color }]} xLabel="" yLabel="" area />
<BarsChart title="" data={rows} xKey="name" series={[{ key, label, color }]} horizontal stacked />
<DonutChart title="" data={[{ name, value }]} colors={[]} valueLabel="" />
```

Each has tooltips, responsive sizing, an empty state and a table view. Legends appear when there is more than one series, and donuts always list their values. Colours are in `utils/constants.js`. Charts redraw when their data changes.

## 9. Mock data

`mocks/db.js` generates a repeatable dataset of about 235 grievances across six months, with dates relative to the current time. `mocks/reference.js` holds sample departments, categories, SLA hours, officers, supervisors, agents and demo accounts.

| Dataset | Source |
|---|---|
| Grievances, sensitive reviews, SLA fields | `db.grievances` |
| Duplicate incidents | `db.incidents` |
| Escalations | `db.escalations` |
| Audit logs | `db.auditLogs` |
| Agent activity and traces | `db.executions` |
| Notifications | `db.notifications` |
| Departments, officers, categories | `reference.js` |
| Dashboard, SLA and agent analytics | computed in `handlers/analytics.js` |

All names, places, rules, thresholds, models and department mappings are invented sample values. Changes live in memory and reset on page reload.

## 10. State management

| State | Where |
|---|---|
| Login and officer profile | `AuthContext`, persisted in local or session storage |
| UI preferences, filters, sorting, pagination, toasts | `AppContext` |
| Notifications | `NotificationContext` |
| Page data | `useApi` |
| Selected grievance | the route `/grievances/:id` |
| Open drawers and dialogs | local component state |

After any change, `refresh()` increments a data version and every mounted `useApi` call reloads.

## 11. API service architecture

```
page -> service -> apiClient (Axios) -> mock adapter   when VITE_API_BASE_URL is empty
                                     -> your backend   when it is set
```

Pages never import mock data. The client adds a bearer token, unwraps `response.data`, signs the officer out on a 401, and turns `{ "message": "..." }` error bodies into readable errors.

## 12. Environment variable

Copy `.env.example` to `.env`:

```
VITE_API_BASE_URL=
```

Leave it empty for demo mode. Set it to your API root for live mode. Vite reads it at build time, so restart or rebuild after changing it. Never put secrets in a `VITE_` variable.

---

# Backend integration guide

## Where to make changes

1. Set `VITE_API_BASE_URL`.
2. Replace every `/placeholder/...` path in `src/services/endpoints/index.js`. These are stand-ins, not a proposed API.
3. If your methods, payloads or response shapes differ, adapt them in the matching `src/services/*Service.js` file, so pages stay unchanged.
4. Once live, you may delete `src/mocks`, `services/api/mockAdapter.js`, and the `mockRequest` function and adapter line in `client.js`.

Setting the base URL switches **all** services at once. To move one domain at a time, point the client at a gateway that serves mocks for unfinished routes, or give the finished service its own Axios instance.

## Service responsibilities and responses

Method names and payloads below are what the frontend sends today.

| Service | Call | Sends | Expects |
|---|---|---|---|
| auth | `POST login` | `{ username, password }` | `{ token, officer }` |
| auth | `POST logout` | | `{ ok }` |
| grievance | `GET list` | | `Grievance[]`, newest first |
| grievance | `GET detail` | | `Grievance` |
| grievance | `PATCH status` | `{ status, note }` | `Grievance` |
| grievance | `POST remarks` | `{ text }` | `Grievance` |
| department | `GET reference` | | `{ departments, officers, supervisors, categories }` |
| assignment | `PUT assignment` | `{ department, officerId, note }` | `Grievance` |
| sensitive | `PUT reviewer` | `{ reviewerId }` | `Grievance` |
| sensitive | `POST remarks` | `{ text }` | `Grievance` |
| sensitive | `POST decision` | `{ decision, reason }` | `Grievance` |
| sensitive | `POST identity` | `{ purpose }` | `{ name, phone, channel }` |
| duplicate | `GET incidents` | | `Incident[]` |
| sla | `GET overview` | | `SlaOverview` |
| escalation | `GET list` | | `Escalation[]` |
| escalation | `POST create` | `{ level, reason }` | `Grievance` |
| escalation | `PATCH update` | one of `{ supervisorId }`, `{ status, note }`, `{ remark }` | `Escalation` |
| audit | `GET list` | | `AuditLog[]` |
| ai | `GET overview` | | `AiOverview` |
| notification | `GET list` | | `Notification[]` |
| notification | `PATCH read`, `PATCH readAll` | | `{ ok }` |
| analytics | `GET dashboard` | | `Dashboard` |

### Which pages use what

| Page | Calls |
|---|---|
| Dashboard | analytics |
| Grievances | grievance list |
| Details | grievance detail, incidents, audit, reference |
| Sensitive, Assignment | grievance list, reference |
| Duplicates | incidents |
| SLA | SLA overview |
| Escalations | escalation list, reference |
| Audit | audit list |
| AI monitoring | AI overview |

## Data shapes

Dates are ISO 8601 strings. Confidence, similarity and probability are numbers from 0 to 1.

```
Officer {
  id, name, department, designation, email, canViewProtected
}

Grievance {
  id, title, description, originalText|null, category, subcategory,
  department|null, priority, urgency, status, sensitive, identityProtected,
  citizen { name, phone, channel },
  location { address, locality, ward, pincode },
  submittedAt, slaDeadline, resolvedAt|null,
  officerId|null, officerName|null,
  assignmentSource: "AI_SYSTEM" | "Human Officer" | null,
  assignmentStatus: "Unassigned" | "Awaiting confirmation" | "Confirmed",
  assignedAt|null,
  recommendation { department, confidence },
  confidence, delayProbability|null, delayRisk: "High"|"Medium"|"Low"|null,
  summary, policy { rule, explanation },
  similarCases [{ id, title, locality, similarity, resolutionDays }],
  incidentId|null, escalated,
  dispute: { at, reason } | null,
  review: {
    status: "Awaiting review" | "Under review" | "Decision recorded",
    reason, reviewerId, reviewerName, decision|null,
    history [{ at, actor, actorType, note }]
  } | null,
  remarks [{ at, actor, text }],
  timeline [{ at, actor, actorType, title, note }]
}

Incident {
  id, title, category, location, similarity, count, status, workOrder,
  firstReportedAt, latestReportedAt,
  thresholds { similarity, distanceMetres, windowHours },
  members [{ grievanceId, similarity, distanceMetres, hoursApart, grievance }],
  history [{ at, actor, actorType, title, note }]
}

Escalation {
  id, grievanceId, reason, department, officerName, level, escalatedAt, status,
  supervisorId, supervisorName, resolution, priority, overdue,
  history [{ at, actor, actorType, title, note }]
}

AuditLog {
  id, timestamp, actor, actorType, agent|null, model|null, confidence|null,
  action, grievanceId, rule, result: "Success"|"Failed", explanation
}

Notification { id, type, title, message, link, createdAt, read }

SlaOverview {
  records: Grievance[] (unresolved only),
  performance [{ name, value }],
  byDepartment [{ name, onTime, atRisk, overdue }],
  resolutionByMonth [{ month, onTime, delayed }],
  complianceTrend [{ month, compliance }]
}

Dashboard {
  metrics [{ key, label, description, link, value, trend? }],
  trends [{ month, received, resolved }],
  statusDistribution [{ name, value }],
  departmentVolume [{ name, grievances }],
  categoryDistribution [{ name, grievances }],
  slaPerformance [{ name, value }],
  recent, critical, reviewQueue, upcoming: Grievance[],
  activity: AuditLog[],
  insights: string[]
}

AiOverview {
  agents [{ key, name, description, model, status, lastRunAt, averageMs,
            confidence|null, processed, successful, failed }],
  activity [{ month, runs }],
  distribution [{ name, runs }],
  processingTime [{ name, milliseconds }],
  outcomes [{ name, successful, failed }],
  executions [{ id, agentKey, agentName, grievanceId, startedAt, durationMs,
                status, confidence|null, error|null, traceId,
                spans [{ name, durationMs }] }]
}
```

`statusDistribution` must list Pending, Assigned, In Progress, Resolved in that order, and `slaPerformance` On time then Delayed, because colours are matched by position. The `key` of each dashboard metric is one of `total`, `pending`, `assigned`, `resolved`, `sensitive`, `overdue`.

## Replacing mock data with real responses

1. Implement one endpoint returning the shape above.
2. Put its path in `endpoints/index.js`.
3. Map any differences inside the service, for example:

```js
list: () => apiClient.get(endpoints.grievances.list).then((body) => body.items.map(toGrievance))
```

## Connecting authentication

- `authService.js` and `AuthContext.jsx` are the only places to change.
- The demo stores a token in browser storage. Prefer a secure, HttpOnly, SameSite session cookie: set `withCredentials` in `client.js`, stop saving the token, and add CSRF protection.
- Add session expiry, refresh, password reset and multi-factor sign in as your policy requires.
- The server must check permissions on every request. `canViewProtected` only controls what the interface offers.

## Connecting dashboard analytics

Return the `Dashboard` and `SlaOverview` shapes. Aggregate on the server. Category master data should supply department mappings, default assignees and SLA hours.

## Connecting the six AI agents

The browser should not call agents directly. Your backend orchestrates them and stores the results.

| Agent | Feeds |
|---|---|
| Intake | category, subcategory, location, urgency, confidence, originalText |
| RAG / Historical Case Memory | similarCases |
| Policy & Safety | policy, sensitive, identityProtected, review, slaDeadline, recommendation |
| Duplicate Detection & Grouping | incidents, incidentId |
| Predictive Intelligence | delayRisk, delayProbability, insights |
| Action & Execution | assignment fields with `assignmentSource: "AI_SYSTEM"` |

Every run should write a `timeline` event and an `AuditLog` entry with `actorType: "AI_SYSTEM"`. Send short decision explanations only, never private chain-of-thought.

## Connecting Langfuse

Keep Langfuse keys on the server. Have the backend read traces from Langfuse and map each to an `executions` item: trace ID to `traceId`, observations to `spans`, errors to `error`. No frontend change is needed if the shape matches.

## Demo wording to update when going live

These strings describe sample data and are not tied to the environment variable:

| Text | File |
|---|---|
| "AI generated, unverified demo data" | `components/common/Display.jsx` |
| "Simulated monitoring data", "(simulated)", "Mock Langfuse trace", "Model (placeholder)" | `pages/AIMonitoring` |
| Sample mapping notice | `pages/DepartmentAssignment` |
| "These thresholds are sample values", "Common work order (sample)" | `pages/DuplicateIncidents` |
| "Sample profile data" | `pages/OfficerProfile` |
| "Export demo report", exported filename | `pages/Grievances` |

## Implemented now

All screens, routing, search, filters, sorting, pagination, forms and confirmations, charts, CSV export, notifications, responsive layout, loading, empty and error states, and demo-mode behaviour for every action.

## Awaiting backend integration

Real authentication and password reset, permission enforcement, persistence, the AI agents, live duplicate detection, SLA prediction, Langfuse, live notifications, citizen notifications and disputes, official master data, file attachments.

## Current limitations

- Search, filtering, sorting and pagination run in the browser on full lists. For real volumes, move them to the server: `useTable` is the place to send `filters`, `sort` and `page` as query parameters.
- Notifications load on page load and after actions. Add polling or a socket for live updates.
- SLA state and remaining time are calculated in the browser from the deadline, in calendar hours. Working-day calendars and paused clocks need server support.
- The interface is in English. Complaint text can show in its original language, but interface translation is not built.
- There are no automated tests in the project.
- Accessibility has not been formally audited against GIGW or WCAG.
