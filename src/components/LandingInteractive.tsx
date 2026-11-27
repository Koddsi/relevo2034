'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, CheckCircle2, Layers } from 'lucide-react';
import { FIVE_DIMENSIONS, formatCOP } from '@/lib/constants';

export function LandingInteractive() {
  const [selectedDim, setSelectedDim] = useState<string>(FIVE_DIMENSIONS[0].id);
  const [ecoPointsInput, setEcoPointsInput] = useState<number>(250);

  const activeDim = FIVE_DIMENSIONS.find((d) => d.id === selectedDim) ?? FIVE_DIMENSIONS[0];
  const baseStay = 150000;
  const discount = Math.min(40000, Math.round((ecoPointsInput / 250) * 20000));
  const finalPrice = baseStay - discount;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Interactive 5 Dimensions Explorer */}
      <div className="surface-panel rounded-2xl p-6 sm:p-7 lg:col-span-7">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
          <Layers className="h-4 w-4" />
          Integración Estratégica · 5 Dimensiones
        </div>
        <h2 className="mt-2 font-display text-xl font-bold text-zinc-900 sm:text-2xl">
          Un programa urbano conectado, no una app aislada
        </h2>
        <p className="mt-1.5 text-sm text-zinc-600">
          Selecciona cada dimensión oficial del reto Barranquilla 2034 para ver cómo articula el ecosistema RELEVO.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {FIVE_DIMENSIONS.map((dim) => {
            const active = dim.id === selectedDim;
            return (
              <button
                key={dim.id}
                type="button"
                onClick={() => setSelectedDim(dim.id)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-[#1B6B50] bg-[#1B6B50] text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50'
                }`}
              >
                {dim.title}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-zinc-900">{activeDim.title}</h3>
            <span className="rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-3 py-1 text-xs font-semibold text-[#14533D]">
              {activeDim.metric}
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-700">{activeDim.summary}</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B6B50]" />
            <span>
              Participación ciudadana → Reportes verificados → RELEVO Maps → Brújula de Legado → Doble Vida 2035
            </span>
          </div>
        </div>
      </div>

      {/* RELEVO Eco Interactive Savings Calculator */}
      <div className="surface-panel rounded-2xl p-6 sm:p-7 lg:col-span-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
          <Calculator className="h-4 w-4" />
          Simulador RELEVO Eco (Conceptual)
        </div>
        <h2 className="mt-2 font-display text-xl font-bold text-zinc-900">
          Convierte tus fotos y reciclaje en descuentos
        </h2>
        <p className="mt-1.5 text-xs text-zinc-500">
          Inspirado en el modelo alemán de devolución de envases adaptado con EcoPuntos para Barranquilla.
        </p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-600">Tus EcoPuntos acumulados</span>
            <span className="font-display text-lg font-bold text-[#1B6B50]">
              {ecoPointsInput} EcoPts
            </span>
          </div>
          <input
            type="range"
            min={50}
            max={500}
            step={25}
            value={ecoPointsInput}
            onChange={(e) => setEcoPointsInput(Number(e.target.value))}
            className="mt-2.5 h-2 w-full cursor-pointer accent-[#1B6B50]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-zinc-400">
            <span>50 pts</span>
            <span>250 pts (1 noche demo)</span>
            <span>500 pts</span>
          </div>
        </div>

        <div className="mt-5 space-y-2 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4 text-sm">
          <div className="flex justify-between text-zinc-600">
            <span>Alojamiento Modular RELEVO</span>
            <span className="font-medium text-zinc-900">{formatCOP(baseStay)}</span>
          </div>
          <div className="flex justify-between font-semibold text-[#1B6B50]">
            <span>Beneficio EcoPuntos</span>
            <span>- {formatCOP(discount)}</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold text-zinc-900">
            <span>Precio final estimado</span>
            <span>{formatCOP(finalPrice)}</span>
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-zinc-500">
          * Valores ficticios de referencia sujetos a convenios con alojamientos y comercios aliados.
        </p>

        <Link
          href="/canjear"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Explorar catálogo de canjes
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
