import { memo } from 'react';

function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={`todo-item ${todo.completed ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <span className="todo-item__text">{todo.text}</span>
      <button type="button" onClick={() => onDelete(todo.id)}>
        Удалить
      </button>
    </li>
  );
}

export default memo(TodoItem);