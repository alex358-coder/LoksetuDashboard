import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { FormFields } from '../forms/FormFields'
import { Dialog } from './Dialog'

export function FormDialog({ title, description, fields, submitLabel, confirmMessage, successMessage, onSubmit, onClose }) {
  const { refresh, toast } = useApp()
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, field.initial || ''])))
  const [errors, setErrors] = useState({})
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')

  const change = (name, value) => {
    const dependents = fields.filter((field) => field.dependsOn === name)
    setValues((current) => ({ ...current, [name]: value, ...Object.fromEntries(dependents.map((field) => [field.name, ''])) }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const missing = Object.fromEntries(
      fields.filter((field) => field.required && !values[field.name].trim()).map((field) => [field.name, `${field.label} is required.`])
    )
    setErrors(missing)
    if (Object.keys(missing).length) return
    if (confirmMessage && !confirming) {
      setConfirming(true)
      return
    }
    setSaving(true)
    setFailure('')
    try {
      await onSubmit(values)
      refresh()
      toast(successMessage)
      onClose()
    } catch (error) {
      setFailure(error.message)
      setSaving(false)
      setConfirming(false)
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      {description && <p className="muted">{description}</p>}
      <form onSubmit={submit} noValidate>
        <FormFields fields={fields} values={values} errors={errors} onChange={change} disabled={confirming || saving} />
        {confirming && <p className="notice notice-warn" role="alert">{confirmMessage}</p>}
        {failure && <p className="notice notice-bad" role="alert">{failure}</p>}
        <div className="dialog-actions">
          <button type="button" className="button" onClick={confirming ? () => setConfirming(false) : onClose} disabled={saving}>
            {confirming ? 'Back' : 'Cancel'}
          </button>
          <button type="submit" className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : confirming ? 'Confirm' : submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
