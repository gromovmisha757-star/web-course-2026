import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  const categories = db.prepare('SELECT * FROM categories').all();
  return NextResponse.json(categories);
}