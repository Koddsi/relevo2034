import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getCurrentUser, requireUser } from '@/lib/auth';
import { calculateSuggestedPoints, REPORT_CATEGORIES, SEVERITY_META } from '@/lib/constants';
import { getStore } from '@/lib/db';
import type { ReportCategory, ReportSeverity, ReportStatus } from '@/lib/types';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const blockId = searchParams.get('blockId') || undefined;
    const status = (searchParams.get('status') || undefined) as ReportStatus | undefined;
    const category = (searchParams.get('category') || undefined) as ReportCategory | undefined;
    const mine = searchParams.get('mine') === 'true';
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? Number(limitParam) : undefined;

    const store = await getStore();
    let userId: number | undefined;

    if (mine) {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
      }
      userId = user.id;
    }

    const reports = await store.listReports({
      userId,
      blockId,
      status,
      category,
      limit,
    });

    return NextResponse.json({ reports });
  } catch (err) {
    console.error('List reports error:', err);
    return NextResponse.json({ error: 'Error al consultar reportes.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const formData = await request.formData();

    const title = String(formData.get('title') || '').trim();
    const description = String(formData.get('description') || '').trim();
    const blockId = String(formData.get('block_id') || '').trim();
    const categoryRaw = String(formData.get('category') || 'acumulacion_residuos') as ReportCategory;
    const severityRaw = String(formData.get('severity') || 'moderada') as ReportSeverity;
    const addressDetail = String(formData.get('address_detail') || '').trim();
    const estimatedKgRaw = Number(formData.get('estimated_kg') || 10);
    const latRaw = formData.get('lat');
    const lngRaw = formData.get('lng');
    const photoFile = formData.get('photo');

    if (title.length < 4) {
      return NextResponse.json(
        { error: 'Escribe un título descriptivo (mínimo 4 caracteres).' },
        { status: 400 }
      );
    }
    if (description.length < 10) {
      return NextResponse.json(
        { error: 'Describe el reporte con al menos 10 caracteres.' },
        { status: 400 }
      );
    }
    if (!blockId) {
      return NextResponse.json(
        { error: 'Selecciona el bloque de Barranquilla donde ocurre el reporte.' },
        { status: 400 }
      );
    }
    if (!addressDetail || addressDetail.length < 4) {
      return NextResponse.json(
        { error: 'Indica la dirección o punto de referencia exacto.' },
        { status: 400 }
      );
    }

    const category: ReportCategory =
      categoryRaw in REPORT_CATEGORIES ? categoryRaw : 'acumulacion_residuos';
    const severity: ReportSeverity = severityRaw in SEVERITY_META ? severityRaw : 'moderada';
    const estimatedKg = Number.isFinite(estimatedKgRaw)
      ? Math.max(1, Math.min(2000, Math.round(estimatedKgRaw * 10) / 10))
      : 10;

    if (!(photoFile instanceof File) || photoFile.size === 0) {
      return NextResponse.json(
        { error: 'Debes adjuntar una fotografía para poder verificar tu reporte y ganar EcoPuntos.' },
        { status: 400 }
      );
    }

    if (photoFile.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'La fotografía supera el límite de 8 MB.' },
        { status: 400 }
      );
    }

    const origExt = path.extname(photoFile.name || '').toLowerCase();
    const mimeExt =
      photoFile.type === 'image/png'
        ? '.png'
        : photoFile.type === 'image/webp'
          ? '.webp'
          : photoFile.type === 'image/gif'
            ? '.gif'
            : '.jpg';
    const ext = ALLOWED_EXTENSIONS.has(origExt) ? origExt : mimeExt;

    if (!photoFile.type.startsWith('image/') && !ALLOWED_EXTENSIONS.has(origExt)) {
      return NextResponse.json(
        { error: 'Solo se permiten archivos de imagen (JPG, PNG, WebP).' },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'reports');
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `report-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const buffer = Buffer.from(await photoFile.arrayBuffer());
    await fs.writeFile(path.join(uploadsDir, filename), buffer);

    const photoUrl = `/api/uploads/${filename}`;
    const suggested = calculateSuggestedPoints(category, severity, estimatedKg);

    const store = await getStore();
    const blocks = await store.listBlocks();
    if (!blocks.some((b) => b.id === blockId)) {
      return NextResponse.json({ error: 'Bloque de Barranquilla inválido.' }, { status: 400 });
    }

    const report = await store.createReport({
      user_id: user.id,
      block_id: blockId,
      title,
      description,
      category,
      severity,
      address_detail: addressDetail,
      estimated_kg: estimatedKg,
      photo_url: photoUrl,
      lat: latRaw && String(latRaw).trim() !== '' ? Number(latRaw) : null,
      lng: lngRaw && String(lngRaw).trim() !== '' ? Number(lngRaw) : null,
      points_suggested: suggested,
    });

    return NextResponse.json(
      {
        report,
        message: `Reporte registrado con foto. Cuando la empresa aliada confirme y realice la solución del problema recibirás ~${suggested} EcoPuntos.`,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Inicia sesión para enviar un reporte.' }, { status: 401 });
    }
    console.error('Create report error:', err);
    return NextResponse.json(
      { error: 'No se pudo guardar el reporte. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
