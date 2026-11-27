import { memo } from 'react'

/**
 * @param {{total: number, done: number, active: number}} props
 */
function Stats({ total, done, active }) {
  return (
    <div className="stats">
      Всего: <b>{total}</b> | Выполнено: <b>{done}</b> | Активных: <b>{active}</b>
    </div>
  )
}

export default memo(Stats)