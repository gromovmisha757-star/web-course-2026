/**
 * Конфигурация фильтров. Чтобы добавить новый фильтр —
 * достаточно добавить объект в массив FILTERS и функцию-предикат в filterFns.
 * Компоненты UI и логика не меняются.
 */
export const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'done', label: 'Выполненные' },
]

export const filterFns = {
  all: () => true,
  active: (todo) => !todo.completed,
  done: (todo) => todo.completed,
}

/**
 * @param {Array<{id:string,text:string,completed:boolean,createdAt:number}>} items
 * @param {string} filterId
 * @returns {Array}
 */
export function applyFilter(items, filterId) {
  const fn = filterFns[filterId] ?? filterFns.all
  return items.filter(fn)
}