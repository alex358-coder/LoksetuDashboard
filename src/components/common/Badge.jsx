import { TONES } from '../../utils/constants'

export function Badge({ value, tone, label }) {
  return <span className={`badge tone-${tone || TONES[value] || 'neutral'}`}>{label || value}</span>
}
