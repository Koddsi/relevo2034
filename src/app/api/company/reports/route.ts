import { NextResponse } from 'next/server';
import { requireCompanyOrAdmin } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function GET() {
  try {
    await requireCompanyOrAdmin();
    const store = await getStore();
    const [reports, blocks] = await Promise.all([
      store.listReports(),
      store.getBlockStats(),
    ]);

    const pendingCount = reports.filter((r) => r.status === 'pendiente').length;
    const confirmedInProgressCount = reports.filter((r) => r.status === 'verificado').length;
    const resolvedCount = reports.filter((r) => r.status === 'resuelto').length;
    const totalPointsReleased = reports
      .filter((r) => r.status === 'resuelto')
      .reduce((acc, r) => acc + Number(r.points_awarded || 0), 0);
    const totalKgResolved = Math.round(
      reports
        .filter((r) => r.status === 'resuelto')
        .reduce((acc, r) => acc + Number(r.estimated_kg || 0), 0)
    );

    return NextResponse.json({
      engine: store.engine,
      kpis: {
        totalReports: reports.length,
        pendingCount,
        confirmedInProgressCount,
        resolvedCount,
        totalPointsReleased,
        totalKgResolved,
      },
      blocks,
      reports,
    });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'Inicia sesión como empresa o administrador.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json({ error: 'Acceso restringido a empresas aliadas.' }, { status: 403 });
      }
    }
    console.error('Company reports error:', err);
    return NextResponse.json({ error: 'Error al cargar reportes.' }, { status: 500 });
  }
}
