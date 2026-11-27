import { NextResponse } from 'next/server';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    const store = await getStore();
    const overview = await store.getPublicOverview();
    return NextResponse.json(overview);
  } catch (err) {
    console.error('Overview error:', err);
    return NextResponse.json({ error: 'Error al cargar resumen.' }, { status: 500 });
  }
}
