import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const id = (await params).id;
  const transaction = db.prepare(`
    SELECT t.*, c.name as category_name, c.type as category_type 
    FROM transactions t 
    JOIN categories c ON t.category_id = c.id 
    WHERE t.id = ?
  `).get(id);

  if (!transaction) return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  return NextResponse.json(transaction);
}

export async function DELETE(request, { params }) {
  const id = (await params).id;
  db.prepare('DELETE FROM transactions WHERE id=?').run(id);
  return NextResponse.json({ success: true });
}