import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartCard } from './ChartCard'

const tick = { fontSize: 12, fill: '#55627a' }
const axisLabel = (value, vertical) => ({ value, angle: vertical ? -90 : 0, position: vertical ? 'insideLeft' : 'insideBottom', offset: vertical ? 14 : -2, style: { fontSize: 12, fill: '#55627a', textAnchor: 'middle' } })
const legendText = (value) => <span className="legend-text">{value}</span>
const margin = { top: 8, right: 16, bottom: 16, left: 0 }

export function TrendChart({ data, xKey, series, xLabel, yLabel, area, ...card }) {
  const Chart = area ? AreaChart : LineChart
  return (
    <ChartCard {...card} data={data} xKey={xKey} series={series}>
      <ResponsiveContainer width="100%" height={280}>
        <Chart data={data} margin={margin}>
          <CartesianGrid stroke="#e6eaf1" vertical={false} />
          <XAxis dataKey={xKey} tick={tick} height={40} label={axisLabel(xLabel)} />
          <YAxis tick={tick} allowDecimals={false} width={52} label={axisLabel(yLabel, true)} />
          <Tooltip />
          {series.length > 1 && <Legend verticalAlign="top" height={28} formatter={legendText} />}
          {series.map((item) =>
            area ? (
              <Area key={item.key} type="monotone" dataKey={item.key} name={item.label} stroke={item.color} strokeWidth={2} fill={item.color} fillOpacity={0.12} />
            ) : (
              <Line key={item.key} type="monotone" dataKey={item.key} name={item.label} stroke={item.color} strokeWidth={2} dot={{ r: 4 }} />
            )
          )}
        </Chart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function BarsChart({ data, xKey, series, xLabel, yLabel, horizontal, stacked, ...card }) {
  return (
    <ChartCard {...card} data={data} xKey={xKey} series={series}>
      <ResponsiveContainer width="100%" height={horizontal ? 300 : 280}>
        <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={margin} barGap={2}>
          <CartesianGrid stroke="#e6eaf1" vertical={Boolean(horizontal)} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tick={tick} allowDecimals={false} height={40} label={axisLabel(xLabel)} />
              <YAxis type="category" dataKey={xKey} tick={tick} width={128} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} tick={tick} height={56} interval={0} angle={-20} textAnchor="end" label={axisLabel(xLabel)} />
              <YAxis tick={tick} allowDecimals={false} width={52} label={axisLabel(yLabel, true)} />
            </>
          )}
          <Tooltip cursor={{ fill: '#eef3fa' }} />
          {series.length > 1 && <Legend verticalAlign="top" height={28} formatter={legendText} />}
          {series.map((item, index) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color}
              maxBarSize={28}
              stackId={stacked ? 'stack' : undefined}
              stroke={stacked ? '#ffffff' : undefined}
              radius={stacked && index < series.length - 1 ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function DonutChart({ data, colors, valueLabel = 'Grievances', ...card }) {
  const total = (data || []).reduce((sum, row) => sum + row.value, 0)
  return (
    <ChartCard {...card} data={data} xKey="name" series={[{ key: 'value', label: valueLabel }]}>
      <div className="donut">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={66} outerRadius={96} stroke="#ffffff" strokeWidth={2}>
              {data?.map((row, index) => <Cell key={row.name} fill={colors[index]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-total">
          <strong>{total}</strong>
          <span>{valueLabel.toLowerCase()}</span>
        </div>
      </div>
      <ul className="legend">
        {data?.map((row, index) => (
          <li key={row.name}>
            <span className="swatch" style={{ background: colors[index] }} />
            {row.name}
            <strong>{row.value}</strong>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}
