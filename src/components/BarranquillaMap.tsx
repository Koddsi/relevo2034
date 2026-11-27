'use client';

import { HEAT_LEVEL_META } from '@/lib/constants';
import type { BlockStats, HeatLevel } from '@/lib/types';

interface BarranquillaMapProps {
  blocks: BlockStats[];
  selectedBlockId: string | null;
  onSelectBlock: (block: BlockStats) => void;
  compact?: boolean;
}

const LEGEND_ORDER: HeatLevel[] = ['rojo', 'naranja', 'amarillo', 'verde', 'gris'];

export function BarranquillaMap({
  blocks,
  selectedBlockId,
  onSelectBlock,
  compact = false,
}: BarranquillaMapProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B6B50]">
            RELEVO Maps · Inteligencia Territorial
          </span>
          <h3 className="font-display text-sm font-bold text-zinc-900 sm:text-base">
            Mapa de Calor por Bloques de Barranquilla
          </h3>
        </div>
        <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] text-zinc-600">
          Selecciona un bloque
        </span>
      </div>

      <div className={`relative w-full ${compact ? 'aspect-[16/11]' : 'aspect-[16/10] sm:aspect-[16/9]'}`}>
        <svg
          viewBox="0 0 800 500"
          className="h-full w-full rounded-xl border border-zinc-200 bg-[#F3F5F4]"
          role="img"
          aria-label="Mapa interactivo de bloques de Barranquilla"
        >
          {/* Water: Mar Caribe & Río Magdalena in soft architectural map blue */}
          <rect x="0" y="0" width="800" height="82" fill="#E6F1F8" />
          <path
            d="M540 0 C590 70 645 145 675 235 C705 320 710 415 690 500 L800 500 L800 0 Z"
            fill="#DCECF6"
          />

          {/* Subtle map grid */}
          <g stroke="#CBD5E1" strokeOpacity="0.35" strokeWidth="1">
            {[100, 200, 300, 400, 500, 600, 700].map((x) => (
              <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="500" />
            ))}
            {[100, 200, 300, 400].map((y) => (
              <line key={`hy-${y}`} x1="0" y1={y} x2="800" y2={y} />
            ))}
          </g>

          {/* Ciénaga de Mallorquín */}
          <path
            d="M170 42 C220 20 315 26 360 64 C330 98 235 104 185 84 Z"
            fill="#D4E8F4"
            stroke="#93C5DF"
            strokeWidth="1.5"
          />
          <text x="268" y="64" textAnchor="middle" fill="#3B6E8C" fontSize="11" fontWeight="600">
            Ciénaga de Mallorquín
          </text>

          {/* Riverbank line */}
          <path
            d="M540 0 C590 70 645 145 675 235 C705 320 710 415 690 500"
            fill="none"
            stroke="#7CB0CE"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text
            x="740"
            y="265"
            textAnchor="middle"
            fill="#3B6E8C"
            fontSize="11.5"
            fontWeight="700"
            transform="rotate(78 740 265)"
          >
            RÍO MAGDALENA · GRAN MALECÓN
          </text>

          {/* Urban Perimeter of Barranquilla */}
          <path
            d="M185 95 L495 85 C565 135 615 205 642 285 C660 355 635 435 550 458 L275 462 C185 440 135 375 128 290 C122 205 142 135 185 95 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="2"
          />

          {/* Main Urban Roads */}
          <path d="M175 185 Q385 170 570 165" fill="none" stroke="#E2E8F0" strokeWidth="3" />
          <path d="M155 315 Q375 305 625 275" fill="none" stroke="#E2E8F0" strokeWidth="3" />
          <path d="M365 95 Q360 285 340 445" fill="none" stroke="#E2E8F0" strokeWidth="3" />

          {/* Landmark label: Estadio Metropolitano */}
          <g transform="translate(336, 448)">
            <rect x="-82" y="-11" width="164" height="20" rx="6" fill="#F4F4F5" stroke="#D4D4D8" />
            <text x="0" y="3" textAnchor="middle" fill="#3F3F46" fontSize="9.5" fontWeight="600">
              ESTADIO METROPOLITANO 2034
            </text>
          </g>

          {/* Interactive Block Nodes */}
          {blocks.map((block) => {
            const cx = (block.map_x / 100) * 760 + 20;
            const cy = (block.map_y / 100) * 460 + 20;
            const heat = HEAT_LEVEL_META[block.heat_level];
            const isSelected = selectedBlockId === block.id;
            const radius = Math.min(34, 20 + block.total_reports * 3);

            return (
              <g
                key={block.id}
                onClick={() => onSelectBlock(block)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBlock(block);
                  }
                }}
              >
                {/* Soft heat halo */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius + (isSelected ? 10 : 4)}
                  fill={heat.color}
                  fillOpacity={isSelected ? 0.22 : 0.13}
                />
                {isSelected ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={radius + 6}
                    fill="none"
                    stroke="#18181B"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                ) : null}

                {/* Marker circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={18}
                  fill="#FFFFFF"
                  stroke={heat.color}
                  strokeWidth={isSelected ? 3.5 : 2.5}
                />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  fill="#18181B"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {block.code}
                </text>

                {/* Incident badge */}
                <circle cx={cx + 15} cy={cy - 14} r="10" fill={heat.color} stroke="#FFFFFF" strokeWidth="1.5" />
                <text
                  x={cx + 15}
                  y={cy - 10.5}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="700"
                >
                  {block.waste_reports}
                </text>

                {/* Clean pill label */}
                <g transform={`translate(${cx}, ${cy + 29})`}>
                  <rect
                    x="-62"
                    y="-10"
                    width="124"
                    height="19"
                    rx="6"
                    fill={isSelected ? '#18181B' : '#FFFFFF'}
                    stroke={isSelected ? '#18181B' : '#D4D4D8'}
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#27272A'}
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {block.name.replace('Bloque ', '').slice(0, 20)}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* RELEVO Maps official 5-color legend */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3">
        <span className="text-[11px] font-medium text-zinc-500">Escala RELEVO Maps:</span>
        {LEGEND_ORDER.map((level) => {
          const meta = HEAT_LEVEL_META[level];
          return (
            <span
              key={level}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] text-zinc-700"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.shortLabel}
            </span>
          );
        })}
      </div>
    </div>
  );
}
