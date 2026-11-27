import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { CitizenDashboardClient } from '@/components/CitizenDashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const [user, store, params] = await Promise.all([
    getCurrentUser(),
    getStore(),
    searchParams,
  ]);

  if (!user) {
    redirect('/login');
  }

  const [freshUser, reports, redemptions, transactions, overview] = await Promise.all([
    store.findUserById(user.id),
    store.listReports({ userId: user.id }),
    store.listRedemptions({ userId: user.id }),
    store.listTransactions(user.id),
    store.getPublicOverview(),
  ]);

  return (
    <CitizenDashboardClient
      user={freshUser ?? user}
      reports={reports}
      redemptions={redemptions}
      transactions={transactions}
      leaderboard={overview.leaderboard}
      showWelcome={params.welcome === '1'}
    />
  );
}
