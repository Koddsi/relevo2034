'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  Camera,
  CheckCircle2,
  Coins,
  Database,
  Expand,
  Gift,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  formatCOP,
  HEAT_LEVEL_META,
  PROFILE_TYPES,
  REPORT_CATEGORIES,
  REWARD_CATEGORIES,
  SEVERITY_META,
  STATUS_META,
} from '@/lib/constants';
import type {
  AdminDashboardStats,
  BlockStats,
  RedemptionRecord,
  ReportRecord,
  ReportStatus,
  RewardCategory,
  RewardRecord,
  SafeUser,
} from '@/lib/types';
import { BarranquillaMap } from './BarranquillaMap';

interface AdminDashboardClientProps {
  initialStats: AdminDashboardStats;
  initialReports: ReportRecord[];
  initialUsers: SafeUser[];
  initialRewards: RewardRecord[];
  initialRedemptions: RedemptionRecord[];
}

export function AdminDashboardClient({
  initialStats,
  initialReports,
  initialUsers,
  initialRewards,
  initialRedemptions,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [stats, setStats] = useState(initialStats);
  const [reports, setReports] = useState(initialReports);
  const [users, setUsers] = useState(initialUsers);
  const [rewards, setRewards] = useState(initialRewards);
  const [redemptions, setRedemptions] = useState(initialRedemptions);

  const [activeTab, setActiveTab] = useState<'overview' | 'verify' | 'users' | 'rewards'>('overview');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialStats.blocks[0]?.id ?? null
  );
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('pendiente');
  const [blockFilter, setBlockFilter] = useState<string>('all');

  const [pointsInputs, setPointsInputs] = useState<Record<number, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<number, string>>({});
  const [busyReportId, setBusyReportId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<{ url: string; title: string } | null>(null);

  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardPartner, setNewRewardPartner] = useState('');
  const [newRewardCategory, setNewRewardCategory] = useState<RewardCategory>('comercio');
  const [newRewardDesc, setNewRewardDesc] = useState('');
  const [newRewardPoints, setNewRewardPoints] = useState(150);
  const [newRewardDiscount, setNewRewardDiscount] = useState(15000);
  const [newRewardStock, setNewRewardStock] = useState(30);
  const [creatingReward, setCreatingReward] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  }

  async function refreshAll() {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/stats', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setReports(data.reports);
        setUsers(data.users);
        setRewards(data.rewards);
        setRedemptions(data.redemptions);
      }
    } finally {
      setRefreshing(false);
      router.refresh();
    }
  }

  async function handleVerify(
    report: ReportRecord,
    action: 'verificado' | 'rechazado' | 'resuelto'
  ) {
    setBusyReportId(report.id);
    try {
      const customPts = pointsInputs[report.id];
      const note = noteInputs[report.id];
      const res = await fetch(`/api/reports/${report.id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          points_awarded: customPts ? Number(customPts) : report.points_suggested,
          admin_note: note || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Error al actualizar reporte.');
        return;
      }
      showToast(data.message);
      await refreshAll();
    } finally {
      setBusyReportId(null);
    }
  }

  async function handleMarkCouponUsed(redemptionId: number) {
    const res = await fetch(`/api/redemptions/${redemptionId}`, { method: 'PATCH' });
    if (res.ok) {
      showToast('Cupón validado y marcado como usado.');
      await refreshAll();
    }
  }

  async function handleCreateReward(e: React.FormEvent) {
    e.preventDefault();
    setCreatingReward(true);
    try {
      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newRewardTitle,
          partner: newRewardPartner,
          category: newRewardCategory,
          description: newRewardDesc,
          points_cost: newRewardPoints,
          discount_cop: newRewardDiscount,
          stock: newRewardStock,
          badge_text: 'Nuevo aliado',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Error al crear recompensa.');
        return;
      }
      showToast(`Recompensa "${data.reward.title}" agregada al catálogo RELEVO Eco.`);
      setNewRewardTitle('');
      setNewRewardPartner('');
      setNewRewardDesc('');
      await refreshAll();
    } finally {
      setCreatingReward(false);
    }
  }

  const selectedBlock: BlockStats | null =
    stats.blocks.find((b) => b.id === selectedBlockId) ?? stats.blocks[0] ?? null;

  const selectedBlockReports = selectedBlock
    ? reports.filter((r) => r.block_id === selectedBlock.id)
    : [];

  const filteredReports = reports.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (blockFilter !== 'all' && r.block_id !== blockFilter) return false;
    return true;
  });

  const maxBlockKg = Math.max(1, ...stats.blocks.map((b) => b.total_kg));
  const maxCatCount = Math.max(1, ...stats.categoryBreakdown.map((c) => c.count));
  const maxDailyCount = Math.max(1, ...stats.dailyTrend.map((d) => d.reports));

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      {/* Executive Header */}
      <div className="surface-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-zinc-900 px-3 py-0.5 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              Panel de Administración
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium ${
                stats.engine === 'mysql'
                  ? 'border-[#CBE0D6] bg-[#EEF5F2] text-[#14533D]'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600'
              }`}
            >
              <Database className="h-3 w-3" />
              {stats.engine === 'mysql' ? 'MySQL Conectado' : 'Modo Local (MySQL pendiente)'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            Dashboard Estadístico y Bloques de Basura
          </h1>
          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">{stats.dbMessage}</p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={refreshing}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Actualizar datos
        </button>
      </div>

      {toast ? (
        <div className="rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] px-4 py-3 text-sm font-medium text-[#14533D]">
          {toast}
        </div>
      ) : null}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Fotos pendientes</span>
            <Camera className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-amber-700 sm:text-3xl">
            {stats.kpis.pendingReports}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            de {stats.kpis.totalReports} reportes totales
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Verificados / Resueltos</span>
            <CheckCircle2 className="h-4 w-4 text-[#1B6B50]" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#1B6B50] sm:text-3xl">
            {stats.kpis.verifiedReports + stats.kpis.resolvedReports}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            {stats.kpis.totalKgReported} kg detectados
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Bloques críticos / altos</span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-red-600 sm:text-3xl">
            {stats.kpis.criticalBlocksCount}
            <span className="text-sm font-normal text-zinc-400"> / 8</span>
          </p>
          <p className="mt-0.5 truncate text-[11px] text-zinc-600" title={stats.kpis.worstBlockName}>
            Top: {stats.kpis.worstBlockName.replace('Bloque ', '')}
          </p>
        </div>

        <div className="surface-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>EcoPuntos y Usuarios</span>
            <Coins className="h-4 w-4 text-[#1B6B50]" />
          </div>
          <p className="mt-1.5 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            {stats.kpis.totalPointsIssued.toLocaleString('es-CO')}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            {stats.kpis.totalCitizens} ciudadanos · {stats.kpis.totalRedemptions} canjes
          </p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
            activeTab === 'overview'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Estadísticas y Bloques de Basura
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('verify')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
            activeTab === 'verify'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Camera className="h-4 w-4" />
          Verificar Fotos
          {stats.kpis.pendingReports > 0 ? (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {stats.kpis.pendingReports}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
            activeTab === 'users'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Users className="h-4 w-4" />
          Usuarios ({users.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rewards')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold sm:text-sm ${
            activeTab === 'rewards'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          <Gift className="h-4 w-4" />
          Recompensas y Canjes ({redemptions.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW, BLOCKS MAP, CHARTS & GARBAGE PER BLOCK TABLE */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BarranquillaMap
                blocks={stats.blocks}
                selectedBlockId={selectedBlock?.id ?? null}
                onSelectBlock={(b) => setSelectedBlockId(b.id)}
              />
            </div>

            <div className="surface-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
              {selectedBlock ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {selectedBlock.code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${HEAT_LEVEL_META[selectedBlock.heat_level].bgClass} ${HEAT_LEVEL_META[selectedBlock.heat_level].borderClass} ${HEAT_LEVEL_META[selectedBlock.heat_level].textClass}`}
                    >
                      {HEAT_LEVEL_META[selectedBlock.heat_level].label}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-xl font-bold text-zinc-900">
                    {selectedBlock.name}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500">{selectedBlock.neighborhoods}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                      <p className="font-display text-xl font-bold text-red-600">
                        {selectedBlock.waste_reports}
                      </p>
                      <p className="text-[10px] text-zinc-500">Incidentes basura</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                      <p className="font-display text-xl font-bold text-[#1B6B50]">
                        {selectedBlock.total_kg} kg
                      </p>
                      <p className="text-[10px] text-zinc-500">Residuos est.</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3">
                      <p className="font-display text-xl font-bold text-zinc-900">
                        {selectedBlock.severity_index}
                      </p>
                      <p className="text-[10px] text-zinc-500">Índice riesgo</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#CBE0D6] bg-[#EEF5F2] p-3 text-xs">
                    <p className="font-semibold text-[#14533D]">Prioridad RELEVO Legado 2035:</p>
                    <p className="mt-0.5 text-zinc-700">{selectedBlock.legacy_priority}</p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
                        Reportes en este bloque ({selectedBlockReports.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBlockFilter(selectedBlock.id);
                          setStatusFilter('all');
                          setActiveTab('verify');
                        }}
                        className="text-xs font-semibold text-[#1B6B50] hover:underline"
                      >
                        Gestionar en verificación →
                      </button>
                    </div>
                    <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                      {selectedBlockReports.length === 0 ? (
                        <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-500">
                          Aún no hay reportes registrados en este bloque (estado Gris: información insuficiente).
                        </p>
                      ) : (
                        selectedBlockReports.map((rep) => (
                          <div
                            key={rep.id}
                            className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-2.5"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={rep.photo_url}
                              alt={rep.title}
                              onClick={() =>
                                setLightboxPhoto({ url: rep.photo_url, title: rep.title })
                              }
                              className="h-12 w-12 shrink-0 cursor-pointer rounded-lg border border-zinc-200 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-zinc-900">
                                {rep.title}
                              </p>
                              <p className="truncate text-[11px] text-zinc-500">
                                {rep.user_name} · {rep.estimated_kg} kg ·{' '}
                                {REPORT_CATEGORIES[rep.category].shortLabel}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_META[rep.status].badgeClass}`}
                            >
                              {rep.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Detailed Table: Cada Bloque que tiró basura */}
          <div className="surface-panel overflow-hidden rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
                  Detalle completo por Bloque de Barranquilla (Dónde se tiró basura)
                </h2>
                <p className="text-xs text-zinc-500">
                  Ordenados por índice ponderado de severidad, recurrencia y volumen (kg), según la metodología RELEVO Maps.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B50]">
                <Trash2 className="h-4 w-4" />
                {stats.kpis.totalKgReported} kg acumulados
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] uppercase tracking-wider text-zinc-500">
                    <th className="pb-3 pr-3">Bloque</th>
                    <th className="pb-3 px-2">Nivel RELEVO Maps</th>
                    <th className="pb-3 px-2 text-center">Basura</th>
                    <th className="pb-3 px-2 text-center">Críticos</th>
                    <th className="pb-3 px-2 text-center">Reciclaje</th>
                    <th className="pb-3 px-2 text-right">Volumen (kg)</th>
                    <th className="pb-3 px-2">Incidente principal</th>
                    <th className="pb-3 pl-2 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {stats.blocks.map((block) => {
                    const heat = HEAT_LEVEL_META[block.heat_level];
                    const isSelected = selectedBlock?.id === block.id;
                    return (
                      <tr
                        key={block.id}
                        className={`transition hover:bg-zinc-50 ${
                          isSelected ? 'bg-[#EEF5F2]/60' : ''
                        }`}
                      >
                        <td className="py-3.5 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                              {block.code}
                            </span>
                            <div>
                              <p className="font-semibold text-zinc-900">
                                {block.name.replace('Bloque ', '')}
                              </p>
                              <p className="max-w-[210px] truncate text-[11px] text-zinc-500">
                                {block.neighborhoods}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${heat.bgClass} ${heat.borderClass} ${heat.textClass}`}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: heat.color }}
                            />
                            {heat.shortLabel} ({block.severity_index})
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-center font-display font-bold text-zinc-900">
                          {block.waste_reports}
                        </td>
                        <td className="py-3.5 px-2 text-center font-display font-bold text-red-600">
                          {block.critical_reports}
                        </td>
                        <td className="py-3.5 px-2 text-center font-display font-bold text-[#1B6B50]">
                          {block.recycling_reports}
                        </td>
                        <td className="py-3.5 px-2 text-right font-semibold text-zinc-900">
                          {block.total_kg} kg
                        </td>
                        <td className="py-3.5 px-2 text-xs text-zinc-600">
                          {block.top_category
                            ? REPORT_CATEGORIES[block.top_category].shortLabel
                            : 'Sin reportes'}
                        </td>
                        <td className="py-3.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBlockId(block.id);
                              setBlockFilter(block.id);
                              setStatusFilter('all');
                              setActiveTab('verify');
                            }}
                            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            Ver fotos
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analytics Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="surface-panel rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-zinc-900">
                Volumen de residuos por Bloque (kg)
              </h3>
              <div className="mt-4 space-y-3">
                {stats.blocks.map((b) => {
                  const pct = Math.max(4, Math.round((b.total_kg / maxBlockKg) * 100));
                  const heat = HEAT_LEVEL_META[b.heat_level];
                  return (
                    <div key={b.id}>
                      <div className="flex justify-between text-xs">
                        <span className="truncate font-medium text-zinc-700">
                          {b.code} · {b.name.replace('Bloque ', '').split('·')[0]}
                        </span>
                        <span className="font-semibold text-zinc-900">{b.total_kg} kg</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: heat.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-panel rounded-2xl p-5">
              <h3 className="font-display text-base font-bold text-zinc-900">
                Distribución por tipo de reporte
              </h3>
              <div className="mt-4 space-y-3">
                {stats.categoryBreakdown.map((item) => {
                  const meta = REPORT_CATEGORIES[item.category];
                  const pct = Math.max(4, Math.round((item.count / maxCatCount) * 100));
                  return (
                    <div key={item.category}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-700">{meta.shortLabel}</span>
                        <span className="text-zinc-500">
                          {item.count} rep · {item.totalKg} kg
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-panel flex flex-col justify-between rounded-2xl p-5">
              <div>
                <h3 className="font-display text-base font-bold text-zinc-900">
                  Actividad últimos 7 días
                </h3>
                <p className="text-xs text-zinc-500">Reportes recibidos vs verificados</p>
              </div>
              <div className="mt-6 flex h-44 items-end justify-between gap-2 pt-4">
                {stats.dailyTrend.map((day) => {
                  const hTotal = Math.max(8, Math.round((day.reports / maxDailyCount) * 100));
                  const hVerified =
                    day.reports > 0 ? Math.round((day.verified / day.reports) * hTotal) : 0;
                  return (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className="text-[10px] font-bold text-zinc-700">{day.reports}</span>
                      <div className="relative flex h-28 w-full max-w-[30px] items-end overflow-hidden rounded-t-md bg-zinc-100">
                        <div
                          className="w-full rounded-t-md bg-zinc-300"
                          style={{ height: `${hTotal}%` }}
                        />
                        <div
                          className="absolute bottom-0 left-0 right-0 rounded-t-md bg-[#1B6B50]"
                          style={{ height: `${hVerified}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500">{day.label.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded bg-zinc-300" /> Recibidos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded bg-[#1B6B50]" /> Verificados
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: PHOTO VERIFICATION QUEUE */}
      {activeTab === 'verify' ? (
        <div className="space-y-5">
          <div className="surface-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['pendiente', 'verificado', 'resuelto', 'rechazado', 'all'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === st
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  {st === 'all' ? 'Todos' : STATUS_META[st].label.split('·')[0]}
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
                {stats.blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} · {b.name.replace('Bloque ', '')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="surface-panel rounded-2xl p-8 text-center text-sm text-zinc-500">
              No hay reportes que coincidan con este filtro.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredReports.map((report) => {
                const cat = REPORT_CATEGORIES[report.category];
                const sev = SEVERITY_META[report.severity];
                const st = STATUS_META[report.status];
                const isBusy = busyReportId === report.id;

                return (
                  <div
                    key={report.id}
                    className="surface-panel overflow-hidden rounded-2xl"
                  >
                    <div className="relative h-56 w-full bg-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.photo_url}
                        alt={report.title}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxPhoto({ url: report.photo_url, title: report.title })
                        }
                        className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-xs hover:bg-zinc-900 hover:text-white"
                      >
                        <Expand className="h-3.5 w-3.5" />
                        Ampliar foto
                      </button>
                      <span
                        className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs ${st.badgeClass}`}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="space-y-3 p-5">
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
                          <strong className="text-zinc-900">Ciudadano:</strong> {report.user_name} (
                          {report.user_email})
                        </p>
                      </div>

                      {report.status === 'pendiente' ? (
                        <div className="space-y-2.5 border-t border-zinc-100 pt-3">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                EcoPuntos a otorgar
                              </label>
                              <input
                                type="number"
                                min={10}
                                max={1000}
                                value={
                                  pointsInputs[report.id] ?? String(report.points_suggested)
                                }
                                onChange={(e) =>
                                  setPointsInputs((prev) => ({
                                    ...prev,
                                    [report.id]: e.target.value,
                                  }))
                                }
                                className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm font-bold text-[#1B6B50] focus:border-[#1B6B50] focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                                Nota de verificación (opcional)
                              </label>
                              <input
                                type="text"
                                value={noteInputs[report.id] ?? ''}
                                onChange={(e) =>
                                  setNoteInputs((prev) => ({
                                    ...prev,
                                    [report.id]: e.target.value,
                                  }))
                                }
                                placeholder="Ej. Foto verificada correctamente en territorio"
                                className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleVerify(report, 'verificado')}
                              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-3 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              1. Confirmar (sin pts)
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleVerify(report, 'resuelto')}
                              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#1B6B50] px-3 text-xs font-semibold text-white hover:bg-[#14533D] disabled:opacity-50"
                            >
                              <ShieldCheck className="h-4 w-4" />
                              Solucionado (+{pointsInputs[report.id] || report.points_suggested} pts)
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleVerify(report, 'rechazado')}
                              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            >
                              <XCircle className="h-4 w-4" />
                              Rechazar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                          <div className="text-xs">
                            {report.status === 'verificado' ? (
                              <span className="font-semibold text-sky-700">
                                Confirmado · Pendiente de solución para liberar +{report.points_suggested} EcoPuntos
                              </span>
                            ) : report.status === 'resuelto' ? (
                              <span className="font-bold text-[#1B6B50]">
                                Solucionado · +{report.points_awarded} EcoPuntos otorgados
                              </span>
                            ) : (
                              <span className="font-semibold text-rose-700">No validado (0 pts)</span>
                            )}
                            {report.resolution_note || report.admin_note ? (
                              <p className="text-zinc-500">{report.resolution_note || report.admin_note}</p>
                            ) : null}
                          </div>
                          {report.status === 'verificado' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleVerify(report, 'resuelto')}
                              className="rounded-lg bg-[#1B6B50] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14533D]"
                            >
                              2. Marcar solucionado (+{report.points_suggested} pts)
                            </button>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: REGISTERED USERS */}
      {activeTab === 'users' ? (
        <div className="surface-panel overflow-hidden rounded-2xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Personas y Administradores registrados ({users.length})
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-[11px] uppercase tracking-wider text-zinc-500">
                  <th className="pb-3 pr-3">Usuario</th>
                  <th className="pb-3 px-2">Rol / Perfil</th>
                  <th className="pb-3 px-2">Bloque</th>
                  <th className="pb-3 px-2">Teléfono</th>
                  <th className="pb-3 px-2 text-right">Saldo EcoPts</th>
                  <th className="pb-3 pl-2 text-right">Total ganados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: u.avatar_color }}
                        >
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-zinc-900">{u.name}</p>
                          <p className="text-[11px] text-zinc-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          u.role === 'admin'
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : u.role === 'company'
                              ? 'border-sky-200 bg-sky-50 text-sky-800'
                              : 'border-[#CBE0D6] bg-[#EEF5F2] text-[#14533D]'
                        }`}
                      >
                        {u.role === 'admin'
                          ? 'Admin'
                          : u.role === 'company'
                            ? 'Empresa'
                            : PROFILE_TYPES[u.profile_type]}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-zinc-600">
                      {u.block_name?.replace('Bloque ', '') || 'Sin asignar'}
                    </td>
                    <td className="py-3 px-2 text-xs text-zinc-500">{u.phone || '—'}</td>
                    <td className="py-3 px-2 text-right font-display font-bold text-[#1B6B50]">
                      {u.ecopuntos.toLocaleString('es-CO')}
                    </td>
                    <td className="py-3 pl-2 text-right font-display font-semibold text-zinc-900">
                      {u.total_puntos_ganados.toLocaleString('es-CO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* TAB 4: REWARDS & COUPONS */}
      {activeTab === 'rewards' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-panel rounded-2xl p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center gap-2">
              <Ticket className="h-5 w-5 text-[#1B6B50]" />
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Cupones canjeados por ciudadanos ({redemptions.length})
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {redemptions.length === 0 ? (
                <p className="text-sm text-zinc-500">Aún no se han generado canjes.</p>
              ) : (
                redemptions.map((rd) => (
                  <div
                    key={rd.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                          {rd.coupon_code}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            rd.status === 'usado'
                              ? 'bg-zinc-200 text-zinc-700'
                              : 'bg-[#EEF5F2] text-[#14533D]'
                          }`}
                        >
                          {rd.status === 'usado' ? 'Validado en comercio' : 'Activo'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-zinc-900">{rd.reward_title}</p>
                      <p className="text-xs text-zinc-500">
                        {rd.user_name} ({rd.user_email}) · -{rd.points_spent} EcoPts
                      </p>
                    </div>
                    {rd.status === 'activo' ? (
                      <button
                        type="button"
                        onClick={() => handleMarkCouponUsed(rd.id)}
                        className="shrink-0 rounded-lg bg-[#1B6B50] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14533D]"
                      >
                        Validar uso
                      </button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="surface-panel rounded-2xl p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-[#1B6B50]" />
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Agregar nueva recompensa RELEVO Eco
              </h2>
            </div>

            <form onSubmit={handleCreateReward} className="mt-4 space-y-3">
              <input
                type="text"
                required
                minLength={4}
                value={newRewardTitle}
                onChange={(e) => setNewRewardTitle(e.target.value)}
                placeholder="Título (ej. Bono $25.000 Restaurante Aliado)"
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
              />
              <input
                type="text"
                required
                minLength={2}
                value={newRewardPartner}
                onChange={(e) => setNewRewardPartner(e.target.value)}
                placeholder="Comercio / Hotel aliado"
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
              />
              <select
                value={newRewardCategory}
                onChange={(e) => setNewRewardCategory(e.target.value as RewardCategory)}
                className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
              >
                {(Object.keys(REWARD_CATEGORIES) as RewardCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {REWARD_CATEGORIES[k].label}
                  </option>
                ))}
              </select>
              <textarea
                required
                minLength={10}
                rows={3}
                value={newRewardDesc}
                onChange={(e) => setNewRewardDesc(e.target.value)}
                placeholder="Describe los términos y beneficios del canje..."
                className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-zinc-500">EcoPuntos</label>
                  <input
                    type="number"
                    min={10}
                    value={newRewardPoints}
                    onChange={(e) => setNewRewardPoints(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-sm text-zinc-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-zinc-500">Descuento COP</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={newRewardDiscount}
                    onChange={(e) => setNewRewardDiscount(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-sm text-zinc-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-zinc-500">Cupos</label>
                  <input
                    type="number"
                    min={1}
                    value={newRewardStock}
                    onChange={(e) => setNewRewardStock(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-300 bg-white px-2.5 text-sm text-zinc-900"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingReward}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B50] text-sm font-semibold text-white hover:bg-[#14533D]"
              >
                <Plus className="h-4 w-4" />
                {creatingReward ? 'Publicando...' : 'Publicar en catálogo RELEVO Eco'}
              </button>
            </form>

            <div className="mt-5 border-t border-zinc-100 pt-4">
              <p className="text-xs font-semibold text-zinc-600">
                Catálogo activo ({rewards.length} recompensas)
              </p>
              <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
                {rewards.map((rw) => (
                  <div
                    key={rw.id}
                    className="flex items-center justify-between rounded-lg border border-zinc-200 bg-[#F7F8F7] px-3 py-2"
                  >
                    <span className="truncate pr-2 text-zinc-800">{rw.title}</span>
                    <span className="shrink-0 font-semibold text-[#1B6B50]">
                      {rw.points_cost} pts · {formatCOP(rw.discount_cop)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Fullscreen Photo Lightbox */}
      {lightboxPhoto ? (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <p className="truncate text-sm font-bold text-zinc-900">{lightboxPhoto.title}</p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="rounded-lg border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-700 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              className="max-h-[75vh] w-full bg-zinc-100 object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
