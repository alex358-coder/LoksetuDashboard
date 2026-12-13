import { Fields, Panel } from '../../components/common/Display'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { usingMocks } from '../../services/api/client'
import photo from '../../assets/officer.png'

export default function OfficerProfile() {
  const { officer, logout } = useAuth()
  const { preferences, updatePreferences, failing, simulateFailure, toast } = useApp()

  const change = (changes) => {
    updatePreferences(changes)
    toast('Preference saved in this browser')
  }

  return (
    <div className="grid grid-2">
      <Panel title="Profile" note="Sample profile data">
        <img className="profile-photo" src={photo} alt={officer.name} style={{ objectFit: 'cover', border: 'none' }} />
        <Fields items={[
          ['Name', officer.name],
          ['Officer ID', officer.id],
          ['Department', officer.department],
          ['Designation', officer.designation],
          ['Email', officer.email],
          ['Protected case access', officer.canViewProtected ? 'Authorised' : 'Not authorised']
        ]} />
        <button type="button" className="button" onClick={logout}>Log out</button>
      </Panel>
      <Panel title="Profile settings" note="Name, designation and permissions are managed by your administrator.">
        <div className="form-field">
          <label htmlFor="page-size">Rows per table page</label>
          <select id="page-size" value={preferences.pageSize} onChange={(event) => change({ pageSize: Number(event.target.value) })}>
            {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </div>
        <label className="checkbox">
          <input type="checkbox" checked={preferences.sidebarCollapsed} onChange={(event) => change({ sidebarCollapsed: event.target.checked })} />
          Keep the sidebar collapsed on large screens
        </label>
        {usingMocks && (
          <label className="checkbox">
            <input type="checkbox" checked={failing} onChange={(event) => simulateFailure(event.target.checked)} />
            Demo: simulate service failures to preview error states
          </label>
        )}
      </Panel>
    </div>
  )
}
