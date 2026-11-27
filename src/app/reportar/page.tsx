import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { ReportFormClient } from '@/components/ReportFormClient';

export const dynamic = 'force-dynamic';

export default async function ReportarPage({
  searchParams,
}: {
  searchParams: Promise<{ blockId?: string }>;
}) {
  const [user, store, params] = await Promise.all([
    getCurrentUser(),
    getStore(),
    searchParams,
  ]);
  const blocks = await store.listBlocks();

  return (
    <ReportFormClient
      user={user}
      blocks={blocks}
      initialBlockId={params.blockId}
    />
  );
}
