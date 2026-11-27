import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    const user = await requireUser();
    const store = await getStore();
    const [freshUser, reports, redemptions, transactions, blocks, overview] = await Promise.all([
      store.findUserById(user.id),
      store.listReports({ userId: user.id }),
      store.listRedemptions({ userId: user.id }),
      store.listTransactions(user.id),
      store.getBlockStats(),
      store.getPublicOverview(),
    ]);

    return NextResponse.json({
      user: freshUser ?? user,
      engine: store.engine,
      dbMessage: store.dbMessage,
      reports,
      redemptions,
      transactions,
      blocks,
      leaderboard: overview.leaderboard,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
    }
    console.error('User dashboard error:', err);
    return NextResponse.json({ error: 'Error al cargar tu panel.' }, { status: 500 });
  }
}
