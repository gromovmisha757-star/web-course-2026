"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddTransaction() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ amount: '', category_id: '', date: '', comment: '' });

  useEffect(() => {
    fetch('/api/categories').then(res => res.json()).then(data => setCategories(data));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        ...form, 
        amount: parseFloat(form.amount), 
        category_id: parseInt(form.category_id) 
      })
    });
    
    if (res.ok) {
      router.push('/');
      router.refresh(); 
    } else {
      alert('Ошибка при сохранении');
    }
  }

  return (
    <div className="container" style={{ maxWidth: '500px' }}>
      <h1>Добавить операцию</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Сумма</label>
          <input type="number" step="0.01" required value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
        </div>
        
        <div className="form-group">
          <label>Категория</label>
          <select required value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
            <option value="">Выберите категорию</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Дата</label>
          <input type="date" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
        </div>

        <div className="form-group">
          <label>Комментарий</label>
          <input type="text" value={form.comment} onChange={e => setForm({...form, comment: e.target.value})} />
        </div>
        
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" className="btn btn-primary">Сохранить</button>
          <Link href="/" className="btn" style={{ background: '#eee' }}>Отмена</Link>
        </div>
      </form>
    </div>
  );
}