import { memo } from 'react'
import TodoItem from './TodoItem'

/**
 * @param {{
 *   items: Array,
 *   onToggle: (id:string)=>void,
 *   onDelete: (id:string)=>void,
 *   onEdit: (id:string,text:string)=>void
 * }} props
 */
function TodoList({ items, onToggle, onDelete, onEdit }) {
  if (items.length === 0) {
    return <p className="empty">Задач нет</p>
  }
  return (
    <ul className="todo-list">
      {items.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  )
}

export default memo(TodoList)