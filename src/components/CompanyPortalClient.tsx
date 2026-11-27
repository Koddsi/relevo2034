'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Coins,
  Expand,
  MapPin,
  RefreshCw,
  Truck,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  HEAT_LEVEL_META,
  REPORT_CATEGORIES,
  SEVERITY_META,
  STATUS_META,
} from '@/lib/constants';
import type { BlockStats, ReportRecord, ReportStatus, SafeUser } from '@/lib/types';
import { BarranquillaMap } from './BarranquillaMap';

interface CompanyPortalClientProps {
  user: SafeUser;
  initialBlocks: BlockStats[];
  initialReports: ReportRecord[];
}

export function CompanyPortalClient({
  user,
  initialBlocks,
  initialReports,
}: CompanyPortalClientProps) {
  const router = useRouter();
  const [blocks, setBlocks] = useState(initialBlocks);
  const [reports, setReports] = useState(initialReports);

  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [showMap, setShowMap] = useState(true);

  const [confirmNotes, setConfirmNotes] = useState<Record<number, string>>({});
  const [solutionNotes, setSolutionNotes] = useState<Record<number, string>>({});
  const [pointsInputs, setPointsInputs] = useState<Record<number, string>>({});
  const [solutionFiles, setSolutionFiles] = useState<Record<number, File | null>>({});
  const [solutionPreviews, setSolutionPreviews] = useState<Record<number, string>>({});

  const [busyId, setBusyId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  }

  async function refreshData() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/company/reports', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setBlocks(data.blocks);
        setReports(data.reports);
      }
    } finally {
      setRefreshing(false);
      router.refresh();
    }
  }

  function handleSolutionFile(reportId: number, file: File | null) {
    setSolutionFiles((prev) => ({ ...prev, [reportId]: file }));
    if (!file) {
      setSolutionPreviews((prev) => {
        const copy = { ...prev };
        delete copy[reportId];
        return copy;
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSolutionPreviews((prev) => ({ ...prev, [reportId]: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  }

  async function handleConfirmStep(report: ReportRecord) {
    setBusyId(report.id);
    try {
      const res = await fetch(`/api/reports/${report.id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verificado',
          points_awarded: pointsInputs[report.id]
            ? Number(pointsInputs[report.id])
            : report.points_suggested,
          admin_note:
            confirmNotes[report.id] ||
            `Confirmado por ${user.name}. Cuadrilla asignada para atender el punto.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'No se pudo confirmar el reporte.');
        return;
      }
      notify(data.message);
      await refreshData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleResolveStep(report: ReportRecord) {
    setBusyId(report.id);
    try {
      const formData = new FormData();
      formData.append('action', 'resuelto');
      formData.append(
        'points_awarded',
        String(
          pointsInputs[report.id] ? Number(pointsInputs[report.id]) : report.points_suggested
        )
      );
      formData.append(
        'resolution_note',
        solutionNotes[report.id] ||
          `Problema solucionado y verificado en campo por ${user.name}.`
      );
      const file = solutionFiles[report.id];
      if (file) {
        formData.append('resolution_photo', file);
      }

      const res = await fetch(`/api/reports/${report.id}/verify`, {
        method: 'PATCH',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'No se pudo registrar la solución.');
        return;
      }
      notify(data.message);
      handleSolutionFile(report.id, null);
      await refreshData();
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(report: ReportRecord) {
    setBusyId(report.id);
    try {
      const res = await fetch(`/api/reports/${report.id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'rechazado',
          admin_note:
            confirmNotes[report.id] || 'No validado tras revisión fotográfica de la empresa.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Error al rechazar reporte.');
        return;
      }
      notify(data.message);
      await refreshData();
    } finally {
      setBusyId(null);
    }
  }

  const pendingCount = reports.filter((r) => r.status === 'pendiente').length;
  const inProgressCount = reports.filter((r) => r.status === 'verificado').length;
  const resolvedCount = reports.filter((r) => r.status === 'resuelto').length;
  const totalPointsReleased = reports
    .filter((r) => r.status === 'resuelto')
    .reduce((acc, r) => acc + Number(r.points_awarded || 0), 0);

  const filtered = reports.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (blockFilter !== 'all' && r.block_id !== blockFilter) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="surface-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-3 py-0.5 text-xs font-semibold text-[#14533D]">
              <Building2 className="h-3.5 w-3.5" />
              Portal Empresa Operadora
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
              {user.name}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            Gestión de Reportes y Solución en Campo
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-zinc-600 sm:text-sm">
            Flujo verificado en 2 pasos: <strong>1) Confirmas el reporte</strong> para iniciar
            atención, y <strong>2) Registras la solución</strong> (con foto opcional del después)
            para liberar automáticamente los <strong>EcoPuntos</strong> al ciudadano.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshData}
          disabled={refreshing}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {toast ? (
        <div className="rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] px-4 py-3 text-sm font-medium text-[#14533D]">
          {toast}
        </div>
      ) : null}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter('pendiente')}
          className="surface-panel rounded-2xl p-4 text-left transition hover:border-amber-300"
        >
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Paso 1: Por confirmar</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-amber-700 sm:text-3xl">
            {pendingCount}
          </p>
          <p className="text-[11px] text-zinc-500">Reportes nuevos con foto</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('verificado')}
          className="surface-panel rounded-2xl p-4 text-left transition hover:border-sky-300"
        >
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Paso 2: En solución</span>
            <Truck className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-sky-700 sm:text-3xl">
            {inProgressCount}
          </p>
          <p className="text-[11px] text-zinc-500">Confirmados · pts pendientes</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('resuelto')}
          className="surface-panel rounded-2xl p-4 text-left transition hover:border-[#1B6B50]"
        >
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Solucionados</span>
            <CheckCircle2 className="h-4 w-4 text-[#1B6B50]" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-[#1B6B50] sm:text-3xl">
            {resolvedCount}
          </p>
          <p className="text-[11px] text-zinc-500">Cerrados en campo</p>
        </button>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>EcoPuntos liberados</span>
            <Coins className="h-4 w-4 text-[#1B6B50]" />
          </div>
          <p className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {totalPointsReleased.toLocaleString('es-CO')}
          </p>
          <p className="text-[11px] text-zinc-500">Solo tras solución confirmada</p>
        </div>
      </div>

      {/* Collapsible Map Filter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="text-xs font-semibold text-[#1B6B50] hover:underline"
          >
            {showMap ? 'Ocultar mapa de bloques' : 'Mostrar mapa de bloques'}
          </button>
          {blockFilter !== 'all' ? (
            <button
              type="button"
              onClick={() => setBlockFilter('all')}
              className="text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              Ver todos los bloques ×
            </button>
          ) : null}
        </div>

        {showMap ? (
          <BarranquillaMap
            blocks={blocks}
            selectedBlockId={blockFilter === 'all' ? null : blockFilter}
            onSelectBlock={(b) =>
              setBlockFilter((prev) => (prev === b.id ? 'all' : b.id))
            }
            compact
          />
        ) : null}
      </div>

      {/* Filter Bar */}
      <div className="surface-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Todos (${reports.length})` },
              { id: 'pendiente', label: `1. Por confirmar (${pendingCount})` },
              { id: 'verificado', label: `2. En solución (${inProgressCount})` },
              { id: 'resuelto', label: `Solucionados (${resolvedCount})` },
              { id: 'rechazado', label: 'Rechazados' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === item.id
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-zinc-400" />
          <select
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
          >
            <option value="all">Todos los bloques (8)</option>
            {blocks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} · {b.name.replace('Bloque ', '')} ({HEAT_LEVEL_META[b.heat_level].shortLabel})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports Action Grid */}
      {filtered.length === 0 ? (
        <div className="surface-panel rounded-2xl p-8 text-center text-sm text-zinc-500">
          No hay reportes en esta vista. Cambia el filtro de estado o bloque.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((report) => {
            const cat = REPORT_CATEGORIES[report.category];
            const sev = SEVERITY_META[report.severity];
            const st = STATUS_META[report.status];
            const isBusy = busyId === report.id;

            return (
              <div key={report.id} className="surface-panel overflow-hidden rounded-2xl">
                {/* Photos Header (Before / After when resolved with photo) */}
                {report.resolution_photo_url ? (
                  <div className="grid grid-cols-2 gap-0.5 bg-zinc-200">
                    <div className="relative h-52 bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.photo_url}
                        alt={`Antes: ${report.title}`}
                        onClick={() =>
                          setLightbox({ url: report.photo_url, title: `Antes · ${report.title}` })
                        }
                        className="h-full w-full cursor-pointer object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded bg-zinc-900/85 px-2 py-0.5 text-[10px] font-bold text-white">
                        ANTES (Reporte)
                      </span>
                    </div>
                    <div className="relative h-52 bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.resolution_photo_url}
                        alt={`Después: ${report.title}`}
                        onClick={() =>
                          setLightbox({
                            url: report.resolution_photo_url!,
                            title: `Después · ${report.title}`,
                          })
                        }
                        className="h-full w-full cursor-pointer object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded bg-[#1B6B50] px-2 py-0.5 text-[10px] font-bold text-white">
                        DESPUÉS (Solución)
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative h-52 w-full bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.photo_url}
                      alt={report.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({ url: report.photo_url, title: report.title })
                      }
                      className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-xs hover:bg-zinc-900 hover:text-white"
                    >
                      <Expand className="h-3.5 w-3.5" />
                      Ampliar
                    </button>
                    <span
                      className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                  </div>
                )}

                <div className="space-y-3.5 p-5">
                  {/* 3-Step Visual Progress Bar */}
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-semibold">
                    <div className="rounded-md bg-[#EEF5F2] py-1 text-[#14533D]">
                      1. Reportado
                    </div>
                    <div
                      className={`rounded-md py-1 ${
                        report.status === 'verificado' || report.status === 'resuelto'
                          ? 'bg-[#EEF5F2] text-[#14533D]'
                          : report.status === 'rechazado'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      2. Confirmado
                    </div>
                    <div
                      className={`rounded-md py-1 ${
                        report.status === 'resuelto'
                          ? 'bg-[#1B6B50] text-white'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      3. Solucionado (+Pts)
                    </div>
                  </div>

                  {/* Metadata tags */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono font-bold text-white">
                      {report.block_code}
                    </span>
                    <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                      {cat.label}
                    </span>
                    <span className={`rounded border px-2 py-0.5 font-semibold ${sev.badgeClass}`}>
                      Gravedad {sev.label}
                    </span>
                    <span className="text-zinc-500">~{report.estimated_kg} kg</span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-zinc-900">
                      #{report.id} · {report.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                      {report.description}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3 text-xs text-zinc-600">
                    <p>
                      <strong className="text-zinc-900">Bloque:</strong> {report.block_name}
                    </p>
                    <p className="mt-0.5">
                      <strong className="text-zinc-900">Dirección:</strong> {report.address_detail}
                    </p>
                    <p className="mt-0.5">
                      <strong className="text-zinc-900">Reportado por:</strong> {report.user_name}
                    </p>
                  </div>

                  {/* STEP 1 CONTROLS: Pending -> Confirm or Reject */}
                  {report.status === 'pendiente' ? (
                    <div className="space-y-3 border-t border-zinc-100 pt-3">
                      <p className="text-xs font-semibold text-zinc-700">
                        Paso 1: Confirmar validez del reporte (los EcoPuntos aún NO se liberan hasta solucionar)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">
                            EcoPuntos al solucionar
                          </label>
                          <input
                            type="number"
                            min={10}
                            max={1000}
                            value={pointsInputs[report.id] ?? String(report.points_suggested)}
                            onChange={(e) =>
                              setPointsInputs((prev) => ({ ...prev, [report.id]: e.target.value }))
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm font-bold text-[#1B6B50]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-500">
                            Nota de confirmación
                          </label>
                          <input
                            type="text"
                            value={confirmNotes[report.id] ?? ''}
                            onChange={(e) =>
                              setConfirmNotes((prev) => ({ ...prev, [report.id]: e.target.value }))
                            }
                            placeholder="Ej. Reporte confirmado, cuadrilla programada hoy"
                            className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs text-zinc-900"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleConfirmStep(report)}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-3 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          1. Confirmar reporte (En proceso)
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReject(report)}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          Rechazar reporte
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {/* STEP 2 CONTROLS: Confirmed -> Complete Solution & Release EcoPuntos */}
                  {report.status === 'verificado' ? (
                    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
                          <Wrench className="h-4 w-4 text-sky-700" />
                          Paso 2: Registrar solución realizada
                        </p>
                        <span className="text-[11px] font-semibold text-amber-700">
                          0 pts acreditados aún
                        </span>
                      </div>

                      {report.admin_note ? (
                        <p className="text-[11px] text-zinc-600">
                          <strong>Confirmación:</strong> {report.admin_note}
                        </p>
                      ) : null}

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-600">
                            EcoPuntos a liberar
                          </label>
                          <input
                            type="number"
                            min={10}
                            max={1000}
                            value={pointsInputs[report.id] ?? String(report.points_suggested)}
                            onChange={(e) =>
                              setPointsInputs((prev) => ({ ...prev, [report.id]: e.target.value }))
                            }
                            className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm font-bold text-[#1B6B50]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10px] font-semibold uppercase text-zinc-600">
                            Detalle de la solución aplicada
                          </label>
                          <input
                            type="text"
                            value={solutionNotes[report.id] ?? ''}
                            onChange={(e) =>
                              setSolutionNotes((prev) => ({ ...prev, [report.id]: e.target.value }))
                            }
                            placeholder="Ej. Limpieza total realizada y retiro de residuos"
                            className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs text-zinc-900"
                          />
                        </div>
                      </div>

                      {/* Optional After-Photo Upload */}
                      <div>
                        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-600 hover:border-[#1B6B50]">
                          <span className="inline-flex items-center gap-2">
                            <Camera className="h-4 w-4 text-[#1B6B50]" />
                            {solutionFiles[report.id]
                              ? `Foto del después: ${solutionFiles[report.id]?.name}`
                              : 'Adjuntar foto de solución / después (opcional)'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) =>
                              handleSolutionFile(report.id, e.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                        {solutionPreviews[report.id] ? (
                          <div className="mt-2 flex items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={solutionPreviews[report.id]}
                              alt="Vista previa solución"
                              className="h-14 w-14 rounded-lg border border-zinc-200 object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleSolutionFile(report.id, null)}
                              className="text-xs font-medium text-rose-600 hover:underline"
                            >
                              Quitar foto
                            </button>
                          </div>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleResolveStep(report)}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B50] px-4 text-xs font-bold text-white transition hover:bg-[#14533D] disabled:opacity-50 sm:text-sm"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirmar solución realizada y liberar +
                        {pointsInputs[report.id] || report.points_suggested} EcoPuntos
                      </button>
                    </div>
                  ) : null}

                  {/* RESOLVED SUMMARY */}
                  {report.status === 'resuelto' ? (
                    <div className="rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] p-3 text-xs text-zinc-700">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#14533D]">
                          Solución completada · +{report.points_awarded} EcoPuntos acreditados
                        </span>
                        {report.resolved_by_name ? (
                          <span className="text-[11px] text-zinc-500">
                            Por: {report.resolved_by_name}
                          </span>
                        ) : null}
                      </div>
                      {report.resolution_note || report.admin_note ? (
                        <p className="mt-1 text-zinc-600">
                          {report.resolution_note || report.admin_note}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightbox ? (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <p className="truncate text-sm font-bold text-zinc-900">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.url}
              alt={lightbox.title}
              className="max-h-[75vh] w-full bg-zinc-100 object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
