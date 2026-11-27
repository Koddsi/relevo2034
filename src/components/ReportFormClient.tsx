'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  CheckCircle2,
  Coins,
  Crosshair,
  ImagePlus,
  MapPin,
  Send,
  Trash2,
} from 'lucide-react';
import {
  calculateSuggestedPoints,
  REPORT_CATEGORIES,
  SEVERITY_META,
} from '@/lib/constants';
import type { BlockRecord, ReportCategory, ReportSeverity, SafeUser } from '@/lib/types';

interface ReportFormClientProps {
  user: SafeUser | null;
  blocks: BlockRecord[];
  initialBlockId?: string;
}

const CATEGORY_LIST = Object.entries(REPORT_CATEGORIES) as Array<
  [ReportCategory, (typeof REPORT_CATEGORIES)[ReportCategory]]
>;

const SEVERITY_LIST = Object.entries(SEVERITY_META) as Array<
  [ReportSeverity, (typeof SEVERITY_META)[ReportSeverity]]
>;

export function ReportFormClient({
  user,
  blocks,
  initialBlockId,
}: ReportFormClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [blockId, setBlockId] = useState(
    initialBlockId && blocks.some((b) => b.id === initialBlockId)
      ? initialBlockId
      : user?.block_id || blocks[0]?.id || 'bloque-malecon'
  );
  const [category, setCategory] = useState<ReportCategory>('botadero_informal');
  const [severity, setSeverity] = useState<ReportSeverity>('alta');
  const [addressDetail, setAddressDetail] = useState('');
  const [estimatedKg, setEstimatedKg] = useState<number>(20);
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  const [gpsLoading, setGpsLoading] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const estimatedPoints = calculateSuggestedPoints(category, severity, estimatedKg);

  function handleFileChange(file: File | null) {
    setError(null);
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Selecciona una imagen válida (JPG, PNG o WebP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('La imagen debe pesar menos de 8 MB.');
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  function handleCaptureGps() {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización automática.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setError('No se pudo obtener el GPS. Puedes enviar el reporte indicando el bloque y dirección.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    if (!photoFile) {
      setError('Adjunta o toma una fotografía para poder verificar tu reporte y acreditar EcoPuntos.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('block_id', blockId);
      formData.append('category', category);
      formData.append('severity', severity);
      formData.append('address_detail', addressDetail);
      formData.append('estimated_kg', String(estimatedKg));
      if (lat) formData.append('lat', lat);
      if (lng) formData.append('lng', lng);
      formData.append('photo', photoFile);

      const res = await fetch('/api/reports', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al enviar el reporte.');
        setSubmitting(false);
        return;
      }

      setSuccessMsg(data.message);
      setTitle('');
      setDescription('');
      setAddressDetail('');
      setPhotoFile(null);
      setPhotoPreview(null);
      setSubmitting(false);
      router.refresh();
    } catch {
      setError('Error de conexión al subir la fotografía.');
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="surface-panel rounded-3xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 text-[#1B6B50]">
            <Camera className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-zinc-900">
            Inicia sesión para registrar fotos y ganar EcoPuntos
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Crea tu cuenta de persona en 30 segundos (recibes +50 EcoPuntos de bienvenida) para
            subir reportes fotográficos en Barranquilla Limpia.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/registro"
              className="rounded-xl bg-[#1B6B50] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14533D]"
            >
              Crear cuenta gratis
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
            <Camera className="h-3.5 w-3.5" />
            Barranquilla Limpia · Reporte con Evidencia
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            Registrar foto y texto
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Tus EcoPuntos se acreditan automáticamente cuando la empresa aliada confirme y realice la solución del problema.
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 self-start rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] px-4 py-2.5 sm:self-auto">
          <Coins className="h-5 w-5 text-[#1B6B50]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1B6B50]">
              Recompensa estimada
            </p>
            <p className="font-display text-base font-bold text-zinc-900">
              +{estimatedPoints} EcoPuntos
            </p>
          </div>
        </div>
      </div>

      {successMsg ? (
        <div className="mb-6 rounded-2xl border border-[#CBE0D6] bg-[#EEF5F2] p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1B6B50]" />
            <div className="flex-1">
              <h3 className="font-display text-base font-bold text-zinc-900">
                Reporte enviado a verificación
              </h3>
              <p className="mt-1 text-sm text-zinc-700">{successMsg}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-[#1B6B50] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14533D]"
                >
                  Ver mis reportes
                </Link>
                <button
                  type="button"
                  onClick={() => setSuccessMsg(null)}
                  className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800"
                >
                  Subir otra foto
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="surface-panel space-y-6 rounded-3xl p-5 sm:p-8">
        {/* Step 1: Photo Capture / Upload */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
            1. Fotografía de evidencia *
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />

          {photoPreview ? (
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoPreview}
                alt="Vista previa de evidencia"
                className="max-h-72 w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200 bg-white px-4 py-2.5">
                <span className="truncate text-xs text-zinc-600">
                  {photoFile?.name} ({((photoFile?.size || 0) / 1024).toFixed(0)} KB)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFileChange(null)}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600"
                    aria-label="Quitar foto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-[#F7F8F7] px-6 py-10 text-center transition hover:border-[#1B6B50] hover:bg-[#EEF5F2]/50"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-[#1B6B50]">
                <ImagePlus className="h-6 w-6" />
              </div>
              <p className="mt-3 font-display text-base font-bold text-zinc-900">
                Toca para tomar foto o elegir de galería
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                JPG, PNG o WebP hasta 8 MB · Compatible con cámara móvil
              </p>
            </button>
          )}
        </div>

        {/* Step 2: Category Selection */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
            2. Tipo de reporte *
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_LIST.map(([key, meta]) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#1B6B50] bg-[#EEF5F2]'
                      : 'border-zinc-200 bg-white hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-900">{meta.shortLabel}</span>
                    <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1B6B50]">
                      +{meta.basePoints} base
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-zinc-500">{meta.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Block & Location */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              3. Bloque de Barranquilla *
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <select
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
                className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-3 text-sm text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
              >
                {blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} · {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Dirección o punto de referencia *
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="Ej. Calle 30 con Kra 35, esquina parque"
              className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
            />
          </div>
        </div>

        {/* Step 4: Severity & Estimated Kg */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Nivel de gravedad
            </label>
            <div className="grid grid-cols-4 gap-2">
              {SEVERITY_LIST.map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSeverity(key)}
                  className={`flex flex-col items-center rounded-xl border py-2.5 text-xs font-semibold transition ${
                    severity === key
                      ? meta.badgeClass
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  <span>{meta.label}</span>
                  <span className="text-[10px] opacity-80">+{meta.bonusPoints} pts</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Peso estimado (kg)
            </label>
            <input
              type="number"
              min={1}
              max={1500}
              value={estimatedKg}
              onChange={(e) => setEstimatedKg(Math.max(1, Number(e.target.value) || 1))}
              className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
            />
          </div>
        </div>

        {/* Step 5: Title & Text */}
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              4. Título corto del reporte *
            </label>
            <input
              type="text"
              required
              minLength={4}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Acumulación de bolsas y plásticos junto a alcantarilla"
              className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Descripción detallada *
            </label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Cuéntanos qué tipo de residuos observas, si bloquea un arroyo/alcantarilla o qué material reciclable entregaste..."
              className="w-full rounded-xl border border-zinc-300 bg-white p-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
            />
          </div>
        </div>

        {/* Optional GPS Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5">
          <div className="text-xs text-zinc-600">
            <p className="font-semibold text-zinc-900">Geolocalización GPS (opcional)</p>
            <p className="text-zinc-500">
              {lat && lng ? `Coordenadas: ${lat}, ${lng}` : 'Ayuda a ubicar el punto exacto en RELEVO Maps'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCaptureGps}
            disabled={gpsLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            <Crosshair className="h-3.5 w-3.5 text-[#1B6B50]" />
            {gpsLoading ? 'Ubicando...' : 'Usar mi GPS'}
          </button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B50] text-base font-semibold text-white transition hover:bg-[#14533D] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting
            ? 'Subiendo foto y registrando...'
            : `Enviar reporte (+${estimatedPoints} EcoPts al solucionarse)`}
        </button>
      </form>
    </div>
  );
}
