import { NextResponse } from 'next/server';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    const store = await getStore();
    const blocks = await store.getBlockStats();
    return NextResponse.json({ blocks, engine: store.engine });
  } catch (err) {
    console.error('Blocks error:', err);
    return NextResponse.json({ error: 'Error al obtener bloques.' }, { status: 500 });
  }
}
