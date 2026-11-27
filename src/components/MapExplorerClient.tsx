'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Camera, Compass, Info, MapPin, Trash2 } from 'lucide-react';
import { HEAT_LEVEL_META, REPORT_CATEGORIES, STATUS_META } from '@/lib/constants';
import type { BlockStats, ReportRecord } from '@/lib/types';
import { BarranquillaMap } from './BarranquillaMap';

interface MapExplorerClientProps {
  blocks: BlockStats[];
  reports: ReportRecord[];
}

export function MapExplorerClient({ blocks, reports }: MapExplorerClientProps) {
  const sorted = [...blocks].sort((a, b) => b.severity_index - a.severity_index);
  const [selectedId, setSelectedId] = useState<string>(sorted[0]?.id ?? 'bloque-suroriente');

  const selected = blocks.find((b) => b.id === selectedId) ?? sorted[0];
  const blockReports = reports.filter(
    (r) => r.block_id === selected?.id && r.status !== 'rechazado'
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
            <MapPin className="h-3.5 w-3.5" />
            RELEVO Maps · Monitoreo Ciudadano
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-4xl">
            Mapa de Bloques de Barranquilla
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-600">
            Explora el estado ambiental reportado en cada bloque urbano. Los reportes ciudadanos se
            complementan con gravedad, recurrencia e inspecciones técnicas.
          </p>
        </div>

        <Link
          href={`/reportar?blockId=${selected?.id ?? ''}`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1B6B50] px-5 text-sm font-semibold text-white transition hover:bg-[#14533D]"
        >
          <Camera className="h-4 w-4" />
          Reportar en este bloque
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BarranquillaMap
            blocks={blocks}
            selectedBlockId={selected?.id ?? null}
            onSelectBlock={(b) => setSelectedId(b.id)}
          />
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B6B50]" />
            <p>
              Nota metodológica RELEVO 2034: una mayor cantidad de reportes no equivale
              automáticamente a mayor contaminación real; el índice pondera gravedad, recurrencia y
              validación técnica en campo.
            </p>
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-5 sm:p-6 lg:col-span-5">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-zinc-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                  {selected.code} · {selected.zone_type}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${HEAT_LEVEL_META[selected.heat_level].bgClass} ${HEAT_LEVEL_META[selected.heat_level].borderClass} ${HEAT_LEVEL_META[selected.heat_level].textClass}`}
                >
                  {HEAT_LEVEL_META[selected.heat_level].label}
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-zinc-900">{selected.name}</h2>
                <p className="mt-1 text-xs text-zinc-500">Barrios: {selected.neighborhoods}</p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                  <p className="font-display text-xl font-bold text-zinc-900">
                    {selected.waste_reports}
                  </p>
                  <p className="text-[11px] text-zinc-500">Incidentes</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                  <p className="font-display text-xl font-bold text-[#1B6B50]">
                    {selected.total_kg} kg
                  </p>
                  <p className="text-[11px] text-zinc-500">Volumen est.</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                  <p className="font-display text-xl font-bold text-zinc-900">
                    {selected.recycling_reports}
                  </p>
                  <p className="text-[11px] text-zinc-500">Reciclaje Eco</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#14533D]">
                  <Compass className="h-4 w-4" />
                  Oportunidad RELEVO Legado 2035
                </div>
                <p className="mt-1 text-zinc-700">{selected.legacy_priority}</p>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  <Trash2 className="h-3.5 w-3.5 text-[#1B6B50]" />
                  Evidencias fotográficas recientes ({blockReports.length})
                </h3>
                <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                  {blockReports.length === 0 ? (
                    <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-500">
                      Este bloque aún no tiene reportes registrados. Sé el primero en documentar su
                      estado y ganar EcoPuntos.
                    </p>
                  ) : (
                    blockReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-2.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={rep.photo_url}
                          alt={rep.title}
                          className="h-14 w-14 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-zinc-900">{rep.title}</p>
                          <p className="truncate text-[11px] text-zinc-500">
                            {REPORT_CATEGORIES[rep.category].shortLabel} · {rep.address_detail}
                          </p>
                          <span
                            className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_META[rep.status].badgeClass}`}
                          >
                            {STATUS_META[rep.status].label.split('·')[0]}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* All 8 Blocks Quick Selector Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {sorted.map((b) => {
          const heat = HEAT_LEVEL_META[b.heat_level];
          const active = b.id === selected?.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedId(b.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[#1B6B50] bg-[#EEF5F2]'
                  : 'border-zinc-200 bg-white hover:border-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-zinc-900">{b.code}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${heat.bgClass} ${heat.borderClass} ${heat.textClass}`}
                >
                  {heat.shortLabel}
                </span>
              </div>
              <p className="mt-2 font-display text-sm font-bold text-zinc-900">
                {b.name.replace('Bloque ', '')}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {b.waste_reports} incidentes · {b.total_kg} kg
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
