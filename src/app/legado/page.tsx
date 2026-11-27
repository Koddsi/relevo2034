import { getStore } from '@/lib/db';
import { LegacyCompassClient } from '@/components/LegacyCompassClient';

export const dynamic = 'force-dynamic';

export default async function LegadoPage() {
  const store = await getStore();
  const projects = await store.listLegacyProjects();
  return <LegacyCompassClient projects={projects} />;
}
