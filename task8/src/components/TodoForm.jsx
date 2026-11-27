import { memo, useState } from 'react'

/**
 * Форма добавления задачи.
 * @param {{onAdd: (text: string, completed: boolean) => void}} props
 */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [completed, setCompleted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onAdd(trimmed, completed)
    setText('')
    setCompleted(false)
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Новая задача..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <label className="todo-form__check">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
        />
        Выполнена
      </label>
      <button type="submit">Добавить</button>
    </form>
  )
}

export default memo(TodoForm)