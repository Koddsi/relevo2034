import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { requireCompanyOrAdmin } from '@/lib/auth';
import { getStore } from '@/lib/db';

const ALLOWED_ACTIONS = new Set(['verificado', 'rechazado', 'resuelto']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_FILE_BYTES = 8 * 1024 * 1024;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireCompanyOrAdmin();
    const { id } = await context.params;
    const reportId = Number(id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return NextResponse.json({ error: 'ID de reporte inválido.' }, { status: 400 });
    }

    const contentType = request.headers.get('content-type') || '';
    let action = '';
    let pointsAwarded: number | undefined;
    let adminNote: string | null = null;
    let resolutionNote: string | null = null;
    let resolutionPhotoUrl: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      action = String(formData.get('action') || '');
      const ptsRaw = formData.get('points_awarded');
      if (ptsRaw !== null && String(ptsRaw).trim() !== '') {
        pointsAwarded = Math.max(0, Math.min(2000, Math.round(Number(ptsRaw))));
      }
      adminNote = formData.get('admin_note') ? String(formData.get('admin_note')).trim() : null;
      resolutionNote = formData.get('resolution_note')
        ? String(formData.get('resolution_note')).trim()
        : null;

      const photoFile = formData.get('resolution_photo');
      if (photoFile instanceof File && photoFile.size > 0) {
        if (photoFile.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: 'La foto de solución supera el límite de 8 MB.' },
            { status: 400 }
          );
        }
        const origExt = path.extname(photoFile.name || '').toLowerCase();
        const mimeExt =
          photoFile.type === 'image/png'
            ? '.png'
            : photoFile.type === 'image/webp'
              ? '.webp'
              : '.jpg';
        const ext = ALLOWED_EXTENSIONS.has(origExt) ? origExt : mimeExt;
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'reports');
        await fs.mkdir(uploadsDir, { recursive: true });
        const filename = `solution-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
        const buffer = Buffer.from(await photoFile.arrayBuffer());
        await fs.writeFile(path.join(uploadsDir, filename), buffer);
        resolutionPhotoUrl = `/api/uploads/${filename}`;
      }
    } else {
      const body = await request.json();
      action = String(body.action || '');
      if (
        body.points_awarded !== undefined &&
        body.points_awarded !== null &&
        body.points_awarded !== ''
      ) {
        pointsAwarded = Math.max(0, Math.min(2000, Math.round(Number(body.points_awarded))));
      }
      adminNote = body.admin_note ? String(body.admin_note).trim() : null;
      resolutionNote = body.resolution_note ? String(body.resolution_note).trim() : null;
    }

    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json(
        { error: 'Acción inválida. Usa verificado, resuelto o rechazado.' },
        { status: 400 }
      );
    }

    const store = await getStore();
    const updated = await store.verifyReport({
      report_id: reportId,
      actor_id: actor.id,
      action: action as 'verificado' | 'rechazado' | 'resuelto',
      points_awarded: pointsAwarded,
      admin_note: adminNote,
      resolution_note: resolutionNote,
      resolution_photo_url: resolutionPhotoUrl,
    });

    const message =
      action === 'rechazado'
        ? 'Reporte marcado como no validado.'
        : action === 'verificado'
          ? 'Reporte confirmado y en proceso de solución. Los EcoPuntos se acreditarán al confirmar la solución.'
          : `¡Problema solucionado! Se acreditaron +${updated.points_awarded} EcoPuntos al ciudadano.`;

    return NextResponse.json({
      report: updated,
      message,
    });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json(
          { error: 'Solo empresas aliadas o administradores pueden gestionar reportes.' },
          { status: 403 }
        );
      }
      if (err.message === 'NOT_FOUND') {
        return NextResponse.json({ error: 'Reporte no encontrado.' }, { status: 404 });
      }
    }
    console.error('Verify/Resolve report error:', err);
    return NextResponse.json({ error: 'Error al actualizar el reporte.' }, { status: 500 });
  }
}
