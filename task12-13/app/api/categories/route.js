import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  const categories = db.prepare('SELECT * FROM categories').all();
  return NextResponse.json(categories);
}

export async function POST(request) {
  try {
    const { name, type } = await request.json();
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    return NextResponse.json({ id: info.lastInsertRowid, name, type }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка создания категории' }, { status: 400 });
  }
}