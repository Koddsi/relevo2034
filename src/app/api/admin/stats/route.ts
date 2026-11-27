import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    await requireAdmin();
    const store = await getStore();
    const [stats, reports, users, rewards, redemptions] = await Promise.all([
      store.getAdminDashboardStats(),
      store.listReports(),
      store.listUsers(),
      store.listRewards(true),
      store.listRedemptions(),
    ]);

    return NextResponse.json({
      stats,
      reports,
      users,
      rewards,
      redemptions,
    });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'Inicia sesión como administrador.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json(
          { error: 'Acceso restringido al panel de administración.' },
          { status: 403 }
        );
      }
    }
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Error al cargar estadísticas.' }, { status: 500 });
  }
}
