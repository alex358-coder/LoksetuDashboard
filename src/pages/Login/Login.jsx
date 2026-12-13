import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LogoSlot } from '../../components/common/Placeholder'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { officer, login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)

  if (officer) return <Navigate to={location.state?.from || '/'} replace />

  const change = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFailure('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = {}
    if (!form.username.trim()) found.username = 'Enter your email or username.'
    else if (form.username.includes('@') && !/^\S+@\S+\.\S+$/.test(form.username.trim())) found.username = 'Enter a complete email address.'
    if (!form.password) found.password = 'Enter your password.'
    else if (form.password.length < 6) found.password = 'Password must be at least 6 characters.'
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    setMessage('')
    try {
      await login(form)
    } catch (error) {
      setFailure(error.message)
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <section className="login-intro">
        <div className="brand">
          <LogoSlot />
          <div className="brand-text">
            <strong>Loksetu</strong>
            <span>लोकसेतु</span>
          </div>
        </div>
        <h1>Public grievance redressal, officer workspace</h1>
        <ol className="bridge">
          <li>Citizen reports a problem</li>
          <li>AI assistants prepare the case</li>
          <li>An officer decides and acts</li>
          <li>The citizen can accept or dispute</li>
        </ol>
      </section>
      <section className="login-form">
        <form onSubmit={submit} noValidate>
          <h2>Officer sign in</h2>
          <p className="muted">For authorised government officers.</p>
          {failure && <p className="notice notice-bad" role="alert">{failure}</p>}
          <div className="form-field">
            <label htmlFor="username">Email or username</label>
            <input id="username" autoComplete="username" value={form.username} aria-invalid={Boolean(errors.username)} onChange={(event) => change('username', event.target.value)} />
            {errors.username && <span className="field-error">{errors.username}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <div className="input-row">
              <input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password" value={form.password} aria-invalid={Boolean(errors.password)} onChange={(event) => change('password', event.target.value)} />
              <button type="button" className="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>
          <div className="login-options">
            <label className="checkbox">
              <input type="checkbox" checked={form.remember} onChange={(event) => change('remember', event.target.checked)} />
              Remember me
            </label>
            <button type="button" className="link-button" onClick={() => setMessage('Password reset needs the authentication backend. It is not available in this demo.')}>Forgot password?</button>
          </div>
          {message && <p className="notice notice-warn" role="status">{message}</p>}
          <button type="submit" className="button button-primary button-block" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </section>
    </div>
  )
}