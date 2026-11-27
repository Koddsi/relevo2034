'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Coins,
  Gift,
  History,
  Leaf,
  MapPin,
  Ticket,
  Trophy,
} from 'lucide-react';
import {
  getCitizenLevel,
  PROFILE_TYPES,
  REPORT_CATEGORIES,
  SEVERITY_META,
  STATUS_META,
} from '@/lib/constants';
import type {
  LeaderboardEntry,
  PointTransactionRecord,
  RedemptionRecord,
  ReportRecord,
  SafeUser,
} from '@/lib/types';
import { CouponCard } from './CouponCard';

interface CitizenDashboardClientProps {
  user: SafeUser;
  reports: ReportRecord[];
  redemptions: RedemptionRecord[];
  transactions: PointTransactionRecord[];
  leaderboard: LeaderboardEntry[];
  showWelcome: boolean;
}

export function CitizenDashboardClient({
  user,
  reports,
  redemptions,
  transactions,
  leaderboard,
  showWelcome,
}: CitizenDashboardClientProps) {
  const [tab, setTab] = useState<'reports' | 'coupons' | 'history' | 'ranking'>('reports');

  const level = getCitizenLevel(user.total_puntos_ganados);
  const verifiedCount = reports.filter(
    (r) => r.status === 'verificado' || r.status === 'resuelto'
  ).length;
  const pendingCount = reports.filter((r) => r.status === 'pendiente').length;
  const totalKg = Math.round(
    reports
      .filter((r) => r.status !== 'rechazado')
      .reduce((acc, r) => acc + Number(r.estimated_kg || 0), 0)
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      {showWelcome ? (
        <div className="rounded-2xl border border-[#CBE0D6] bg-[#EEF5F2] p-4 text-sm text-zinc-800">
          <strong className="text-zinc-900">Bienvenido a RELEVO 2034, {user.name}.</strong> Ya
          tienes <strong className="text-[#14533D]">+50 EcoPuntos de bienvenida</strong>. Sube tu
          primera foto para acumular puntos y canjear beneficios.
        </div>
      ) : null}

      {/* Top Profile & EcoPuntos Card */}
      <div className="surface-panel rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-bold text-white"
              style={{ backgroundColor: user.avatar_color }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                  {user.name}
                </h1>
                <span className="rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-2.5 py-0.5 text-xs font-semibold text-[#14533D]">
                  Nivel {level.tier} · {level.title}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
                {PROFILE_TYPES[user.profile_type]}
                {user.block_name ? ` · ${user.block_name}` : ''}
              </p>

              <div className="mt-3 max-w-sm">
                <div className="flex justify-between text-[11px] text-zinc-500">
                  <span>Progreso Eco-Nivel</span>
                  <span>
                    {level.nextThreshold
                      ? `${user.total_puntos_ganados} / ${level.nextThreshold} pts`
                      : 'Nivel máximo alcanzado'}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-[#1B6B50]"
                    style={{ width: `${level.progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/reportar"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1B6B50] px-5 text-sm font-semibold text-white transition hover:bg-[#14533D]"
            >
              <Camera className="h-4 w-4" />
              Subir foto y texto
            </Link>
            <Link
              href="/canjear"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              <Gift className="h-4 w-4 text-[#1B6B50]" />
              Canjear EcoPuntos
            </Link>
          </div>
        </div>

        {/* Citizen KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Coins className="h-4 w-4 text-[#1B6B50]" />
              Disponibles
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-[#1B6B50]">
              {user.ecopuntos.toLocaleString('es-CO')}
            </p>
            <p className="text-[11px] text-zinc-500">EcoPuntos listos</p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <CheckCircle2 className="h-4 w-4 text-[#1B6B50]" />
              Verificados
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-zinc-900">{verifiedCount}</p>
            <p className="text-[11px] text-amber-700">{pendingCount} en revisión</p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Leaf className="h-4 w-4 text-[#1B6B50]" />
              Aporte estimado
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-zinc-900">{totalKg} kg</p>
            <p className="text-[11px] text-zinc-500">Reportados / reciclados</p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Ticket className="h-4 w-4 text-zinc-600" />
              Cupones
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-zinc-900">
              {redemptions.length}
            </p>
            <p className="text-[11px] text-zinc-500">Canjes realizados</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'reports' as const, label: `Mis reportes (${reports.length})`, icon: Camera },
          { id: 'coupons' as const, label: `Mis cupones (${redemptions.length})`, icon: Ticket },
          { id: 'history' as const, label: 'Historial EcoPuntos', icon: History },
          { id: 'ranking' as const, label: 'Ranking Barranquilla', icon: Trophy },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
                active
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Reports */}
      {tab === 'reports' ? (
        reports.length === 0 ? (
          <div className="surface-panel rounded-2xl p-8 text-center">
            <Camera className="mx-auto h-9 w-9 text-[#1B6B50]" />
            <h2 className="mt-3 font-display text-lg font-bold text-zinc-900">
              Todavía no tienes reportes fotográficos
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Toma una foto de un botadero, arroyo con basura o entrega de reciclaje y gana EcoPuntos.
            </p>
            <Link
              href="/reportar"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1B6B50] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14533D]"
            >
              Crear mi primer reporte
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reports.map((report) => {
              const cat = REPORT_CATEGORIES[report.category];
              const sev = SEVERITY_META[report.severity];
              const st = STATUS_META[report.status];
              return (
                <div
                  key={report.id}
                  className="surface-panel overflow-hidden rounded-2xl"
                >
                  <div className="relative h-48 w-full bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.photo_url}
                      alt={report.title}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#14533D] shadow-xs">
                      {report.points_awarded > 0
                        ? `+${report.points_awarded} EcoPts`
                        : `Est. +${report.points_suggested} pts`}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                        {cat.shortLabel}
                      </span>
                      <span className={`rounded border px-2 py-0.5 font-semibold ${sev.badgeClass}`}>
                        Gravedad {sev.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-500">
                        <MapPin className="h-3 w-3" />
                        {report.block_code} · {report.block_name?.replace('Bloque ', '')}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold text-zinc-900">
                      {report.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                      {report.description}
                    </p>
                    <p className="mt-2 text-[11px] text-zinc-500">
                      {report.address_detail} · ~{report.estimated_kg} kg
                    </p>

                    <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[10px] font-semibold">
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

                    {report.resolution_photo_url ? (
                      <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] p-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={report.resolution_photo_url}
                          alt="Evidencia de solución"
                          className="h-14 w-14 shrink-0 rounded-lg border border-white object-cover"
                        />
                        <div className="min-w-0 text-xs">
                          <p className="font-bold text-[#14533D]">
                            Evidencia del «Después» · Solución realizada
                          </p>
                          <p className="text-zinc-600">
                            {report.resolution_note || 'Atendido y solucionado en territorio.'}
                          </p>
                        </div>
                      </div>
                    ) : report.resolution_note || report.admin_note ? (
                      <div className="mt-3 rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] px-3 py-2 text-xs text-zinc-800">
                        <span className="font-semibold text-[#14533D]">Seguimiento: </span>
                        {report.resolution_note || report.admin_note}
                      </div>
                    ) : report.status === 'pendiente' ? (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-700">
                        <Clock className="h-3.5 w-3.5" />
                        Los EcoPuntos llegarán cuando la empresa confirme y realice la solución.
                      </div>
                    ) : report.status === 'verificado' ? (
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-sky-700">
                        <Clock className="h-3.5 w-3.5" />
                        Confirmado por empresa. EcoPuntos se acreditarán al completar la solución.
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : null}

      {/* TAB 2: Coupons */}
      {tab === 'coupons' ? (
        redemptions.length === 0 ? (
          <div className="surface-panel rounded-2xl p-8 text-center">
            <Gift className="mx-auto h-9 w-9 text-[#1B6B50]" />
            <h2 className="mt-3 font-display text-lg font-bold text-zinc-900">
              Aún no has canjeado cupones
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Tienes {user.ecopuntos} EcoPuntos disponibles para canjear en alojamientos, restaurantes y más.
            </p>
            <Link
              href="/canjear"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1B6B50] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Ir al catálogo RELEVO Eco
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {redemptions.map((rd) => (
              <CouponCard key={rd.id} redemption={rd} />
            ))}
          </div>
        )
      ) : null}

      {/* TAB 3: History */}
      {tab === 'history' ? (
        <div className="surface-panel rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Movimientos de EcoPuntos
          </h2>
          <div className="mt-4 divide-y divide-zinc-100">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-zinc-900">{tx.description}</p>
                  <p className="text-xs text-zinc-500">
                    {new Date(tx.created_at).toLocaleString('es-CO', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                <span
                  className={`shrink-0 font-display text-base font-bold ${
                    tx.amount >= 0 ? 'text-[#1B6B50]' : 'text-rose-600'
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* TAB 4: Ranking */}
      {tab === 'ranking' ? (
        <div className="surface-panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#1B6B50]" />
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Ranking Eco-Guardianes de Barranquilla
            </h2>
          </div>
          <div className="mt-4 space-y-2.5">
            {leaderboard.map((entry, idx) => {
              const isMe = entry.id === user.id;
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                    isMe
                      ? 'border-[#1B6B50] bg-[#EEF5F2]'
                      : 'border-zinc-200 bg-[#F7F8F7]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white font-display text-xs font-bold text-zinc-800">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-zinc-900">
                        {entry.name} {isMe ? '(Tú)' : ''}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {PROFILE_TYPES[entry.profile_type]} · {entry.verified_reports} fotos verificadas
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-base font-bold text-[#1B6B50]">
                      {entry.total_puntos_ganados} pts
                    </p>
                    <p className="text-[11px] text-zinc-500">{entry.total_kg} kg</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
