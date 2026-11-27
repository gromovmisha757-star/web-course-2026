import { memo } from 'react'
import { FILTERS } from '../utils/filters'

/**
 * @param {{current: string, onChange: (id: string) => void}} props
 */
function Filters({ current, onChange }) {
  return (
    <div className="filters">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          className={current === f.id ? 'active' : ''}
          onClick={() => onChange(f.id)}
          type="button"
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}

export default memo(Filters)