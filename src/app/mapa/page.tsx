import { getStore } from '@/lib/db';
import { MapExplorerClient } from '@/components/MapExplorerClient';

export const dynamic = 'force-dynamic';

export default async function MapaPage() {
  const store = await getStore();
  const [blocks, reports] = await Promise.all([
    store.getBlockStats(),
    store.listReports({ limit: 80 }),
  ]);

  return <MapExplorerClient blocks={blocks} reports={reports} />;
}
