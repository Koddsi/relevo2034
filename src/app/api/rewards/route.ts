import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { REWARD_CATEGORIES } from '@/lib/constants';
import { getStore } from '@/lib/db';
import type { RewardCategory } from '@/lib/types';

export async function GET() {
  try {
    const store = await getStore();
    const rewards = await store.listRewards(false);
    return NextResponse.json({ rewards });
  } catch (err) {
    console.error('List rewards error:', err);
    return NextResponse.json({ error: 'Error al cargar recompensas.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();

    const title = String(body.title || '').trim();
    const partner = String(body.partner || '').trim();
    const description = String(body.description || '').trim();
    const categoryRaw = String(body.category || 'comercio') as RewardCategory;
    const pointsCost = Math.max(10, Math.round(Number(body.points_cost || 100)));
    const discountCop = Math.max(0, Math.round(Number(body.discount_cop || 10000)));
    const basePriceCop =
      body.base_price_cop !== undefined && body.base_price_cop !== null && body.base_price_cop !== ''
        ? Math.max(0, Math.round(Number(body.base_price_cop)))
        : null;
    const stock = Math.max(1, Math.round(Number(body.stock || 25)));
    const badgeText = body.badge_text ? String(body.badge_text).trim() : null;

    if (title.length < 4 || partner.length < 2 || description.length < 10) {
      return NextResponse.json(
        { error: 'Completa el título, comercio aliado y descripción de la recompensa.' },
        { status: 400 }
      );
    }

    const category: RewardCategory =
      categoryRaw in REWARD_CATEGORIES ? categoryRaw : 'comercio';

    const store = await getStore();
    const reward = await store.createReward({
      title,
      partner,
      category,
      description,
      points_cost: pointsCost,
      discount_cop: discountCop,
      base_price_cop: basePriceCop,
      stock,
      badge_text: badgeText,
      is_conceptual: true,
    });

    return NextResponse.json({ reward }, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json({ error: 'Acceso solo para administradores.' }, { status: 403 });
      }
    }
    console.error('Create reward error:', err);
    return NextResponse.json({ error: 'Error al crear recompensa.' }, { status: 500 });
  }
}
