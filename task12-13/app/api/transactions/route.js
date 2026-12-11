import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  
  let query = `
    SELECT t.*, c.name as category_name, c.type as category_type 
    FROM transactions t 
    JOIN categories c ON t.category_id = c.id WHERE 1=1
  `;
  const params = [];

  if (type) {
    query += ' AND c.type = ?';
    params.push(type);
  }

  query += ' ORDER BY t.date DESC, t.id DESC';

  const transactions = db.prepare(query).all(...params);
  return NextResponse.json(transactions);
}

export async function POST(request) {
  try {
    const { amount, category_id, date, comment } = await request.json();
    const info = db.prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
                    .run(amount, category_id, date, comment);
    return NextResponse.json({ id: info.lastInsertRowid }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка создания' }, { status: 400 });
  }
}