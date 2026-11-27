import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="surface-panel rounded-3xl p-8">
          <ShieldAlert className="mx-auto h-12 w-12 text-amber-600" />
          <h1 className="mt-4 font-display text-2xl font-bold text-zinc-900">
            Acceso restringido a Administradores
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Tu cuenta actual ({user.email}) tiene perfil de ciudadano. Para ver el Dashboard
            estadístico y verificar reportes fotográficos, inicia sesión con una cuenta Admin.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#1B6B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14533D]"
            >
              Volver a mi panel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const store = await getStore();
  const [stats, reports, users, rewards, redemptions] = await Promise.all([
    store.getAdminDashboardStats(),
    store.listReports(),
    store.listUsers(),
    store.listRewards(true),
    store.listRedemptions(),
  ]);

  return (
    <AdminDashboardClient
      initialStats={stats}
      initialReports={reports}
      initialUsers={users}
      initialRewards={rewards}
      initialRedemptions={redemptions}
    />
  );
}
