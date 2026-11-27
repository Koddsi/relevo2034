'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Info,
  Users,
} from 'lucide-react';
import { computeLegacyScore } from '@/lib/constants';
import type { LegacyProjectRecord } from '@/lib/types';

interface LegacyCompassClientProps {
  projects: LegacyProjectRecord[];
}

export function LegacyCompassClient({ projects }: LegacyCompassClientProps) {
  const [projectName, setProjectName] = useState('Proyecto Piloto Infraestructura Doble Vida');
  const [utilidad, setUtilidad] = useState(90);
  const [necesidad, setNecesidad] = useState(85);
  const [beneficiarios, setBeneficiarios] = useState(88);
  const [sostenibilidad, setSostenibilidad] = useState(92);
  const [viabilidad, setViabilidad] = useState(80);

  const [reqDestino, setReqDestino] = useState(true);
  const [reqOperador, setReqOperador] = useState(true);
  const [reqFinanciacion, setReqFinanciacion] = useState(true);
  const [reqTecnica, setReqTecnica] = useState(true);

  const weightedScore = computeLegacyScore({
    score_utilidad: utilidad,
    score_necesidad: necesidad,
    score_beneficiarios: beneficiarios,
    score_sostenibilidad: sostenibilidad,
    score_viabilidad: viabilidad,
  });

  const allReqsMet = reqDestino && reqOperador && reqFinanciacion && reqTecnica;
  const verdict = !allReqsMet
    ? {
        label: 'Revisión indispensable pendiente',
        color: 'text-amber-800 border-amber-200 bg-amber-50',
        detail:
          'Antes de aprobar una inversión permanente, debe definir destino 2035, operador, financiación y factibilidad técnica.',
      }
    : weightedScore >= 85
      ? {
          label: 'Altamente Recomendado · Legado Prioritario 2035',
          color: 'text-[#14533D] border-[#CBE0D6] bg-[#EEF5F2]',
          detail:
            'Excelente equilibrio entre necesidad ciudadana validada, sostenibilidad circular y continuidad post-Mundial.',
        }
      : weightedScore >= 70
        ? {
            label: 'Viable con ajustes de reconversión',
            color: 'text-zinc-800 border-zinc-300 bg-zinc-100',
            detail:
              'Buen potencial de legado; fortalecer la viabilidad de operación posterior aumentaría el impacto.',
          }
        : {
            label: 'Riesgo de subutilización post-2034',
            color: 'text-rose-800 border-rose-200 bg-rose-50',
            detail:
              'Evaluar alternativas modulares o temporales para evitar costos ociosos después del evento.',
          };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header */}
      <div className="surface-panel rounded-3xl p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
          <Compass className="h-4 w-4" />
          Planificación Inversa del Legado Urbano
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold text-zinc-900 sm:text-4xl">
          Brújula de Legado &amp; Infraestructura de Doble Vida
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600">
          En lugar de preguntarnos primero qué necesita Barranquilla en 2034, comenzamos
          preguntándonos qué necesitará en <strong className="text-zinc-900">2035</strong>. Evalúa
          inversiones con nuestras 5 ponderaciones preliminares y explora los proyectos conceptuales
          de doble vida.
        </p>
      </div>

      {/* Interactive Brújula de Legado Simulator */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel space-y-5 rounded-2xl p-5 sm:p-7 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            Evaluador interactivo: Brújula de Legado
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Nombre de la inversión a simular
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-4 text-sm text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
            />
          </div>

          <div className="space-y-4">
            {[
              { label: 'Utilidad posterior (2035+)', weight: '30%', value: utilidad, set: setUtilidad },
              { label: 'Necesidad ciudadana validada (RELEVO Maps)', weight: '25%', value: necesidad, set: setNecesidad },
              { label: 'Beneficiarios permanentes', weight: '20%', value: beneficiarios, set: setBeneficiarios },
              { label: 'Sostenibilidad ambiental y economía circular', weight: '15%', value: sostenibilidad, set: setSostenibilidad },
              { label: 'Viabilidad económica de reconversión', weight: '10%', value: viabilidad, set: setViabilidad },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-zinc-700">
                    {item.label}{' '}
                    <span className="font-mono text-xs font-semibold text-[#1B6B50]">
                      ({item.weight})
                    </span>
                  </span>
                  <span className="font-display font-bold text-zinc-900">{item.value}/100</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={item.value}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="mt-1.5 h-2 w-full cursor-pointer accent-[#1B6B50]"
                />
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Requisitos indispensables de infraestructura permanente
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { label: 'Destino posterior viable (2035)', val: reqDestino, set: setReqDestino },
                { label: 'Operador responsable asignado', val: reqOperador, set: setReqOperador },
                { label: 'Financiación de reconversión prevista', val: reqFinanciacion, set: setReqFinanciacion },
                { label: 'Compatibilidad técnica y territorial', val: reqTecnica, set: setReqTecnica },
              ].map((req) => (
                <label
                  key={req.label}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-zinc-200 bg-white p-2.5 text-xs text-zinc-700"
                >
                  <input
                    type="checkbox"
                    checked={req.val}
                    onChange={(e) => req.set(e.target.checked)}
                    className="h-4 w-4 accent-[#1B6B50]"
                  />
                  {req.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="surface-panel flex flex-col justify-between rounded-2xl p-5 sm:p-7 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Resultado de la Brújula de Legado
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-zinc-900">{projectName}</h3>

            <div className="my-6 flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-[#F7F8F7] py-8">
              <span className="font-display text-6xl font-bold text-[#1B6B50]">
                {weightedScore}
              </span>
              <span className="mt-1 text-xs uppercase tracking-widest text-zinc-500">
                Puntaje ponderado / 100
              </span>
            </div>

            <div className={`rounded-xl border p-4 ${verdict.color}`}>
              <p className="font-display text-sm font-bold">{verdict.label}</p>
              <p className="mt-1 text-xs opacity-90">{verdict.detail}</p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3 text-[11px] text-zinc-500">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B6B50]" />
            <p>
              Las ponderaciones son preliminares. La Brújula orienta decisiones estratégicas pero no
              sustituye los permisos ni las evaluaciones de las autoridades competentes.
            </p>
          </div>
        </div>
      </section>

      {/* RELEVO LEGADO: 2034 -> 2035 Double-Life Showcase */}
      <section className="space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
            <Building2 className="h-4 w-4" />
            RELEVO Legado · Propuestas Conceptuales
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            Transformación 2034 → 2035 por Bloque
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Propuestas conceptuales sujetas a estudios de factibilidad técnica, financiera y urbana.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((proj) => {
            const score = computeLegacyScore(proj);
            return (
              <div key={proj.id} className="surface-panel rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-zinc-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                    {proj.block_code} · {proj.block_name?.replace('Bloque ', '')}
                  </span>
                  <span className="rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-3 py-0.5 text-xs font-bold text-[#14533D]">
                    Brújula: {score}/100
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold text-zinc-900">{proj.name}</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  <strong className="text-zinc-800">Situación inicial:</strong> {proj.initial_state}
                </p>

                <div className="mt-4 grid grid-cols-1 items-center gap-3 sm:grid-cols-11">
                  <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5 sm:col-span-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      Uso Mundial 2034
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-900">{proj.use_2034}</p>
                  </div>

                  <div className="flex justify-center sm:col-span-1">
                    <ArrowRight className="h-5 w-5 rotate-90 text-[#1B6B50] sm:rotate-0" />
                  </div>

                  <div className="rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] p-3.5 sm:col-span-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#14533D]">
                      Legado Permanente 2035
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-900">{proj.use_2035}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B50]" />
                    Operador: {proj.operator_proposed}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
                    <Users className="h-3.5 w-3.5 text-[#1B6B50]" />
                    ~{proj.estimated_beneficiaries.toLocaleString('es-CO')} beneficiarios
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
