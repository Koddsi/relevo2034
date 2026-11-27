import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { CompanyPortalClient } from '@/components/CompanyPortalClient';

export const dynamic = 'force-dynamic';

export default async function EmpresaPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'company' && user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="surface-panel rounded-3xl p-8">
          <Building2 className="mx-auto h-12 w-12 text-[#1B6B50]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-zinc-900">
            Portal exclusivo para Empresas Aliadas
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Tu cuenta actual ({user.email}) tiene perfil de ciudadano. Para confirmar y solucionar
            reportes, ingresa con la cuenta de Empresa (`empresa@relevo2034.co`).
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#1B6B50] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Volver a mi panel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const store = await getStore();
  const [blocks, reports] = await Promise.all([
    store.getBlockStats(),
    store.listReports(),
  ]);

  return (
    <CompanyPortalClient
      user={user}
      initialBlocks={blocks}
      initialReports={reports}
    />
  );
}
