import { memo } from 'react';

const SORTERS = [
  { id: 'default', label: 'По умолчанию' },
  { id: 'alpha-asc', label: 'Алфавит А→Я' },
  { id: 'alpha-desc', label: 'Алфавит Я→А' },
  { id: 'date-desc', label: 'Сначала новые' },
  { id: 'date-asc', label: 'Сначала старые' },
];

function SortControls({ current, onChange }) {
  return (
    <div className="sort-controls">
      <label>
        Сортировка:{' '}
        <select value={current} onChange={(e) => onChange(e.target.value)}>
          {SORTERS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
export default memo(SortControls);