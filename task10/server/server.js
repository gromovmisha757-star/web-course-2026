import express from 'express';
import cors from 'cors';
import db from './db.js';

const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());

// GET /categories
app.get('/categories', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories').all();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера при получении категорий' });
  }
});

// POST /categories
app.post('/categories', (req, res) => {
  try {
    const { name, type } = req.body;
    if (!name || !['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Неверные данные категории' });
    }
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    res.status(201).json({ id: info.lastInsertRowid, name, type });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// GET /transactions (с фильтрацией)
app.get('/transactions', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    let query = `
      SELECT t.*, c.name as category_name, c.type as category_type 
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category_id) {
      query += ' AND t.category_id = ?';
      params.push(category_id);
    }
    if (type) {
      query += ' AND c.type = ?';
      params.push(type);
    }
    if (from) {
      query += ' AND t.date >= ?';
      params.push(from);
    }
    if (to) {
      query += ' AND t.date <= ?';
      params.push(to);
    }

    const transactions = db.prepare(query).all(...params);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// POST /transactions
app.post('/transactions', (req, res) => {
  try {
    const { amount, category_id, date, comment } = req.body;
    
    // Валидация из задания
    if (!amount || amount <= 0 || !category_id || !date) {
      return res.status(400).json({ error: 'Неверные данные: сумма > 0, категория и дата обязательны' });
    }
    
    // Проверка существования категории
    const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
    if (!category) {
      return res.status(400).json({ error: 'Категория не существует' });
    }

    const info = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, category_id, date, comment || '');
    res.status(201).json({ id: info.lastInsertRowid, amount, category_id, date, comment });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// PUT /transactions/:id
app.put('/transactions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { amount, category_id, date, comment } = req.body;

    const check = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    if (!check) return res.status(404).json({ error: 'Транзакция не найдена' });
    if (amount <= 0) return res.status(400).json({ error: 'Сумма должна быть больше 0' });

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(amount, category_id, date, comment, id);
    res.json({ id, amount, category_id, date, comment });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// DELETE /transactions/:id
app.delete('/transactions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Транзакция не найдена' });
    }
    res.status(200).json({ message: 'Удалено' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});