import { memo, useState } from 'react'

/**
 * Одна задача. Локально хранит только режим редактирования и текст черновика.
 * Всё остальное — через props.
 * @param {{
 *   todo: {id:string,text:string,completed:boolean,createdAt:number},
 *   onToggle: (id: string) => void,
 *   onDelete: (id: string) => void,
 *   onEdit: (id: string, newText: string) => void
 * }} props
 */
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)

  const startEdit = () => {
    setDraft(todo.text)
    setEditing(true)
  }

  const save = () => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed)
    setEditing(false)
  }

  const cancel = () => {
    setDraft(todo.text)
    setEditing(false)
  }

  return (
    <li className={`todo-item ${todo.completed ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      {editing ? (
        <>
          <input
            className="todo-item__edit"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save()
              if (e.key === 'Escape') cancel()
            }}
            autoFocus
          />
          <button type="button" onClick={save}>Сохранить</button>
          <button type="button" onClick={cancel}>Отмена</button>
        </>
      ) : (
        <>
          <span className="todo-item__text" onDoubleClick={startEdit}>
            {todo.text}
          </span>
          <button type="button" onClick={startEdit}>Изменить</button>
          <button type="button" onClick={() => onDelete(todo.id)}>Удалить</button>
        </>
      )}
    </li>
  )
}

export default memo(TodoItem)