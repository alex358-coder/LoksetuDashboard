export function SearchBar({ label, value = '', onChange, placeholder }) {
  return (
    <label className="control control-search">
      <span>{label}</span>
      <input type="search" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function FilterDropdown({ label, value = '', options, onChange }) {
  return (
    <label className="control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}

export function DateFilter({ label, value = '', onChange }) {
  return (
    <label className="control">
      <span>{label}</span>
      <input type="date" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function FilterBar({ fields, table }) {
  const active = Object.values(table.filters).some(Boolean)
  return (
    <div className="filter-bar">
      {fields.map((field) => {
        const props = { key: field.key, label: field.label, value: table.filters[field.key], onChange: (value) => table.setFilter(field.key, value) }
        if (field.type === 'search') return <SearchBar {...props} key={field.key} placeholder={field.placeholder} />
        if (field.type === 'from' || field.type === 'to') return <DateFilter {...props} key={field.key} />
        return <FilterDropdown {...props} key={field.key} options={field.options} />
      })}
      <button type="button" className="button button-quiet" onClick={table.clearFilters} disabled={!active}>Clear filters</button>
    </div>
  )
}
