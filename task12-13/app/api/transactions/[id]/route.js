import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const { id } = params;
  const transaction = db.prepare(`
    SELECT t.*, c.name as category_name, c.type as category_type 
    FROM transactions t 
    JOIN categories c ON t.category_id = c.id 
    WHERE t.id = ?
  `).get(id);

  if (!transaction) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  return NextResponse.json(transaction);
}

export async function PUT(request, { params }) {
  const { id } = params;
  try {
    const { amount, category_id, date, comment } = await request.json();
    db.prepare('UPDATE transactions SET amount=?, category_id=?, date=?, comment=? WHERE id=?')
      .run(amount, category_id, date, comment, id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка обновления' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = params;
  db.prepare('DELETE FROM transactions WHERE id=?').run(id);
  return NextResponse.json({ success: true });
}