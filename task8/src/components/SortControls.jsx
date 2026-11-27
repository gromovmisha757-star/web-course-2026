import { memo } from 'react'
import { SORTERS } from '../utils/sorters'

/**
 * @param {{current: string, onChange: (id: string) => void}} props
 */
function SortControls({ current, onChange }) {
  return (
    <div className="sort">
      <label>
        Сортировка:{' '}
        <select value={current} onChange={(e) => onChange(e.target.value)}>
          {SORTERS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default memo(SortControls)