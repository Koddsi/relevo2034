import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const redemptionId = Number(id);
    if (!Number.isInteger(redemptionId) || redemptionId <= 0) {
      return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
    }
    const store = await getStore();
    const redemption = await store.markRedemptionUsed(redemptionId);
    return NextResponse.json({ redemption });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json({ error: 'Solo administradores.' }, { status: 403 });
      }
      if (err.message === 'NOT_FOUND') {
        return NextResponse.json({ error: 'Cupón no encontrado.' }, { status: 404 });
      }
    }
    console.error('Redemption update error:', err);
    return NextResponse.json({ error: 'Error al validar cupón.' }, { status: 500 });
  }
}
