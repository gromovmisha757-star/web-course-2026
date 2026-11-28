import { useState, useEffect, useMemo } from 'react';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import Filters from './components/Filters';
import SortControls from './components/SortControls';
import Stats from './components/Stats';
import './App.css';

const STORAGE_KEY = 'todos-react';

export default function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('default');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const handleAdd = (text, completed) => {
    const newTodo = {
      id: Date.now().toString(),
      text: text,
      completed: completed,
      createdAt: Date.now(),
    };
    setTodos([...todos, newTodo]);
  };

  const handleDelete = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const handleToggle = (id) => {
    setTodos(todos.map((todo) => {
      if (todo.id === id) {
        return { ...todo, completed: !todo.completed };
      }
      return todo;
    }));
  };

  // ВОТ ЗДЕСЬ ВСЯ МАГИЯ. Я добавил console.log, чтобы ты видел в браузере, меняется ли стейт.
  const visibleTodos = useMemo(() => {
    console.log("Пересчет! Текущая сортировка:", sort); // Открой F12 и посмотри в консоль

    let result = [...todos];

    // Фильтрация
    if (filter === 'active') {
      result = result.filter((t) => !t.completed);
    } else if (filter === 'done') {
      result = result.filter((t) => t.completed);
    }

    // Сортировка
    if (sort === 'alpha-asc') {
      result.sort((a, b) => a.text.localeCompare(b.text));
    } else if (sort === 'alpha-desc') {
      result.sort((a, b) => b.text.localeCompare(a.text));
    } else if (sort === 'date-desc') {
      result.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sort === 'date-asc') {
      result.sort((a, b) => a.createdAt - b.createdAt);
    }

    return result;
  }, [todos, filter, sort]);

  return (
    <div className="app">
      <h1>Мой Todo-List</h1>
      
      <TodoForm onAdd={handleAdd} />
      
      <div className="toolbar">
        <Filters current={filter} onChange={setFilter} />
        <SortControls current={sort} onChange={setSort} />
      </div>

      <Stats 
        total={todos.length} 
        done={todos.filter(t => t.completed).length} 
        active={todos.filter(t => !t.completed).length} 
      />

      <TodoList 
        items={visibleTodos} 
        onToggle={handleToggle} 
        onDelete={handleDelete} 
      />
    </div>
  );
}