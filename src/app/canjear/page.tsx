import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { RewardsCatalogClient } from '@/components/RewardsCatalogClient';

export const dynamic = 'force-dynamic';

export default async function CanjearPage() {
  const [user, store] = await Promise.all([getCurrentUser(), getStore()]);
  const [rewards, redemptions] = await Promise.all([
    store.listRewards(false),
    user ? store.listRedemptions({ userId: user.id }) : Promise.resolve([]),
  ]);

  return (
    <RewardsCatalogClient
      initialUser={user}
      initialRewards={rewards}
      initialRedemptions={redemptions}
    />
  );
}
