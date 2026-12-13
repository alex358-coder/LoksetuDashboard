export function FormFields({ fields, values, errors, onChange, disabled }) {
  return fields.map((field) => {
    const id = `field-${field.name}`
    const options = typeof field.options === 'function' ? field.options(values) : field.options
    const props = {
      id,
      value: values[field.name],
      disabled,
      'aria-invalid': Boolean(errors[field.name]),
      onChange: (event) => onChange(field.name, event.target.value)
    }
    return (
      <div key={field.name} className="form-field">
        <label htmlFor={id}>
          {field.label}
          {!field.required && <span className="muted"> (optional)</span>}
        </label>
        {field.type === 'select' && (
          <select {...props}>
            <option value="">Select</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        )}
        {field.type === 'textarea' && <textarea {...props} rows={4} maxLength={500} />}
        {errors[field.name] && <span className="field-error">{errors[field.name]}</span>}
      </div>
    )
  })
}
