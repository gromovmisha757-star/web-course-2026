/**
 * Конфигурация сортировок. Чтобы добавить новую сортировку —
 * добавляем элемент в SORTERS и функцию в sortFns.
 * Исходный массив НЕ мутируется (используется [...items].sort(...)).
 */
export const SORTERS = [
  { id: 'default', label: 'По умолчанию' },
  { id: 'alpha-asc', label: 'Алфавит A→Я' },
  { id: 'alpha-desc', label: 'Алфавит Я→A' },
  { id: 'date-desc', label: 'Сначала новые' },
  { id: 'date-asc', label: 'Сначала старые' },
]

export const sortFns = {
  default: () => 0,
  'alpha-asc': (a, b) => a.text.localeCompare(b.text),
  'alpha-desc': (a, b) => b.text.localeCompare(a.text),
  'date-desc': (a, b) => b.createdAt - a.createdAt,
  'date-asc': (a, b) => a.createdAt - b.createdAt,
}

/**
 * @param {Array} items
 * @param {string} sortId
 * @returns {Array} новый массив
 */
export function applySort(items, sortId) {
  const fn = sortFns[sortId]
  if (!fn || sortId === 'default') return [...items]
  return [...items].sort(fn)
}