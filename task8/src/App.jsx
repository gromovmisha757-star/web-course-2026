import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TodoForm from './components/TodoForm'
import Filters from './components/Filters'
import SortControls from './components/SortControls'
import Stats from './components/Stats'
import TodoList from './components/TodoList'
import { applyFilter } from './utils/filters'
import { applySort } from './utils/sorters'

const STORAGE_KEY = 'todos-react'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data
  } catch {
    return []
  }
}

let uid = 1
const makeId = () => `${Date.now()}-${uid++}`

export default function App() {
  // === state ===
  const [todos, setTodos] = useState(loadFromStorage)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('default')

  // === useEffect: сохранение в localStorage при каждом изменении todos ===
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  // === useEffect: дополнительное авто-сохранение каждые 2 минуты (требование ТЗ) ===
  const todosRef = useRef(todos)
  useEffect(() => {
    todosRef.current = todos
  }, [todos])

  useEffect(() => {
    const timer = setInterval(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todosRef.current))
    }, 2 * 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  // === callbacks (useCallback для стабильности ссылок → memo компонентов) ===
  const handleAdd = useCallback((text, completed) => {
    setTodos((prev) => [
      { id: makeId(), text, completed, createdAt: Date.now() },
      ...prev,
    ])
  }, [])

  const handleToggle = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }, [])

  const handleDelete = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const handleEdit = useCallback((id, newText) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: newText } : t))
    )
  }, [])

  // === мемоизация вычислений ===
  const visibleTodos = useMemo(() => {
    const filtered = applyFilter(todos, filter)
    return applySort(filtered, sort)
  }, [todos, filter, sort])

  const stats = useMemo(() => {
    const done = todos.filter((t) => t.completed).length
    return { total: todos.length, done, active: todos.length - done }
  }, [todos])

  return (
    <div className="app">
      <h1>Todo-list (React, lab 8–9)</h1>

      <TodoForm onAdd={handleAdd} />

      <div className="toolbar">
        <Filters current={filter} onChange={setFilter} />
        <SortControls current={sort} onChange={setSort} />
      </div>

      <Stats total={stats.total} done={stats.done} active={stats.active} />

      <TodoList
        items={visibleTodos}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    </div>
  )
}