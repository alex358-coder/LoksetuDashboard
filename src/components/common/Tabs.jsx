export function Tabs({ options, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {options.map((option) => (
        <button key={option} type="button" role="tab" aria-selected={value === option} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}
