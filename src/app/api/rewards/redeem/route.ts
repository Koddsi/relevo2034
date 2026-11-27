import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    const user = await requireUser();
    const store = await getStore();
    const redemptions = await store.listRedemptions(
      user.role === 'admin' ? undefined : { userId: user.id }
    );
    return NextResponse.json({ redemptions });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
    }
    console.error('List redemptions error:', err);
    return NextResponse.json({ error: 'Error al obtener canjes.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const rewardId = Number(body.reward_id);

    if (!Number.isInteger(rewardId) || rewardId <= 0) {
      return NextResponse.json({ error: 'Selecciona una recompensa válida.' }, { status: 400 });
    }

    const store = await getStore();
    const result = await store.redeemReward(user.id, rewardId);

    return NextResponse.json(
      {
        redemption: result.redemption,
        newBalance: result.newBalance,
        message: `¡Canje exitoso! Tu cupón ${result.redemption.coupon_code} está listo para usar.`,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json(
          { error: 'Inicia sesión para canjear tus EcoPuntos.' },
          { status: 401 }
        );
      }
      if (err.message === 'INSUFFICIENT_POINTS') {
        return NextResponse.json(
          { error: 'Aún no tienes suficientes EcoPuntos. ¡Sube un reporte con foto y verifícalo!' },
          { status: 400 }
        );
      }
      if (err.message === 'OUT_OF_STOCK') {
        return NextResponse.json(
          { error: 'Esta recompensa agotó su cupo temporalmente.' },
          { status: 400 }
        );
      }
      if (err.message === 'REWARD_NOT_FOUND') {
        return NextResponse.json({ error: 'Recompensa no disponible.' }, { status: 404 });
      }
    }
    console.error('Redeem error:', err);
    return NextResponse.json({ error: 'No se pudo procesar el canje.' }, { status: 500 });
  }
}
