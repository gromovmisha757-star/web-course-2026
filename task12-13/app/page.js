"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState('');

  async function loadTransactions() {
    const res = await fetch(`/api/transactions?type=${filterType}`, { cache: 'no-store' });
    const data = await res.json();
    setTransactions(data);
  }

  useEffect(() => {
    loadTransactions();
  }, [filterType]);

  async function handleDelete(id) {
    if (!confirm('Удалить транзакцию?')) return;
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    loadTransactions(); 
  }

  const income = transactions.filter(t => t.category_type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.category_type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="container">
      <h1>Zen-Money (Next.js)</h1>
      
      <div className="toolbar">
        <Link href="/add" className="btn btn-primary">+ Добавить операцию</Link>
        <div>
          <label>Фильтр: </label>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: '8px' }}>
            <option value="">Все</option>
            <option value="income">Только доходы</option>
            <option value="expense">Только расходы</option>
          </select>
        </div>
      </div>

      <div className="summary">
        <p>Доходы: <span className="income-text">{income} ₽</span></p>
        <p>Расходы: <span className="expense-text">{expense} ₽</span></p>
        <p>Баланс: <b>{income - expense} ₽</b></p>
      </div>

      <ul className="transaction-list">
        {transactions.map(t => (
          <li key={t.id} className="transaction-item">
            <Link href={`/transaction/${t.id}`} style={{ textDecoration: 'none', color: '#333', flex: 1 }}>
              <b>{t.date}</b> | {t.category_name} | 
              <span className={t.category_type === 'income' ? 'income-text' : 'expense-text'}>
                {t.amount} ₽
              </span>
              {t.comment && <span style={{ color: '#888' }}> — {t.comment}</span>}
            </Link>
            <button onClick={() => handleDelete(t.id)} className="btn btn-danger" style={{ marginLeft: '15px' }}>
              Удалить
            </button>
          </li>
        ))}
        {transactions.length === 0 && <p>Транзакций нет</p>}
      </ul>
    </div>
  );
}