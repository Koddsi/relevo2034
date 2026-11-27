import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    const [user, store] = await Promise.all([getCurrentUser(), getStore()]);
    return NextResponse.json({
      user,
      engine: store.engine,
      dbMessage: store.dbMessage,
    });
  } catch (err) {
    console.error('Me error:', err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
