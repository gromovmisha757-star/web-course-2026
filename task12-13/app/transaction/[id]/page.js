"use client";
import { useState, useEffect, use } from 'react';
import Link from 'next/link';

export default function TransactionDetail({ params }) {
  const { id } = use(params); 
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTransaction() {
      try {
        const res = await fetch(`/api/transactions/${id}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('Not found');
        const data = await res.json();
        setTransaction(data);
      } catch (error) {
        setTransaction(null);
      } finally {
        setLoading(false);
      }
    }
    fetchTransaction();
  }, [id]);

  if (loading) return <div className="container">Загрузка...</div>;
  if (!transaction) return <div className="container">Транзакция не найдена</div>;

  const t = transaction;

  return (
    <div className="container" style={{ maxWidth: '500px' }}>
      <h1>Детали транзакции #{t.id}</h1>
      <div style={{ marginBottom: '20px', lineHeight: '1.8' }}>
        <p><b>Дата:</b> {t.date}</p>
        <p>
          <b>Сумма:</b>{' '}
          <span className={t.category_type === 'income' ? 'income-text' : 'expense-text'}>
            {t.amount} ₽
          </span>
        </p>
        <p><b>Категория:</b> {t.category_name}</p>
        <p><b>Тип:</b> {t.category_type === 'income' ? 'Доход' : 'Расход'}</p>
        <p><b>Комментарий:</b> {t.comment || '—'}</p>
      </div>
      <Link href="/" className="btn" style={{ background: '#eee' }}>← Назад к списку</Link>
    </div>
  );
}