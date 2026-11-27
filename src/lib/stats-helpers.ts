import { computeHeatLevel, REPORT_CATEGORIES, SEVERITY_META } from './constants';
import type {
  AdminDashboardStats,
  BlockRecord,
  BlockStats,
  LeaderboardEntry,
  LegacyProjectRecord,
  PublicOverviewStats,
  RedemptionRecord,
  ReportCategory,
  ReportRecord,
  ReportSeverity,
  SafeUser,
} from './types';

export function computeBlockStatsFromData(
  blocks: BlockRecord[],
  reports: ReportRecord[]
): BlockStats[] {
  const reportsByBlock = new Map<string, ReportRecord[]>();
  for (const r of reports) {
    const list = reportsByBlock.get(r.block_id);
    if (list) list.push(r);
    else reportsByBlock.set(r.block_id, [r]);
  }

  return blocks.map((block) => {
    const list = reportsByBlock.get(block.id) ?? [];
    let pending_reports = 0;
    let verified_reports = 0;
    let resolved_reports = 0;
    let rejected_reports = 0;
    let waste_reports = 0;
    let recycling_reports = 0;
    let critical_reports = 0;
    let total_kg = 0;
    let severity_index = 0;
    let last_report_at: string | null = null;
    const catCount = new Map<ReportCategory, number>();

    for (const r of list) {
      if (r.status === 'pendiente') pending_reports++;
      else if (r.status === 'verificado') verified_reports++;
      else if (r.status === 'resuelto') resolved_reports++;
      else if (r.status === 'rechazado') rejected_reports++;

      if (!last_report_at || r.created_at > last_report_at) {
        last_report_at = r.created_at;
      }

      if (r.status === 'rechazado') continue;

      total_kg += Number(r.estimated_kg || 0);
      catCount.set(r.category, (catCount.get(r.category) ?? 0) + 1);

      if (r.category === 'reciclaje_eco') {
        recycling_reports++;
        severity_index = Math.max(0, severity_index - 0.3);
      } else {
        waste_reports++;
        const weight = SEVERITY_META[r.severity]?.weight ?? 2;
        const statusFactor = r.status === 'resuelto' ? 0.35 : 1;
        severity_index += weight * statusFactor;
        if (r.severity === 'critica' && r.status !== 'resuelto') {
          critical_reports++;
        }
      }
    }

    let top_category: ReportCategory | null = null;
    let maxCat = 0;
    for (const [cat, count] of catCount.entries()) {
      if (count > maxCat) {
        maxCat = count;
        top_category = cat;
      }
    }

    const roundedIndex = Math.round(severity_index * 10) / 10;
    const heat_level = computeHeatLevel(waste_reports, roundedIndex, critical_reports);

    return {
      ...block,
      total_reports: list.length,
      pending_reports,
      verified_reports,
      resolved_reports,
      rejected_reports,
      waste_reports,
      recycling_reports,
      critical_reports,
      total_kg: Math.round(total_kg * 10) / 10,
      severity_index: roundedIndex,
      heat_level,
      top_category,
      last_report_at,
    };
  });
}

export function buildLeaderboard(
  users: SafeUser[],
  reports: ReportRecord[],
  blocks: BlockRecord[]
): LeaderboardEntry[] {
  const blockMap = new Map(blocks.map((b) => [b.id, b.name]));
  const statsByUser = new Map<number, { verified: number; kg: number }>();

  for (const r of reports) {
    if (r.status === 'verificado' || r.status === 'resuelto') {
      const curr = statsByUser.get(r.user_id) ?? { verified: 0, kg: 0 };
      curr.verified += 1;
      curr.kg += Number(r.estimated_kg || 0);
      statsByUser.set(r.user_id, curr);
    }
  }

  return users
    .filter((u) => u.role === 'citizen')
    .map((u) => {
      const s = statsByUser.get(u.id) ?? { verified: 0, kg: 0 };
      return {
        id: u.id,
        name: u.name,
        profile_type: u.profile_type,
        block_name: u.block_id ? (blockMap.get(u.block_id) ?? null) : null,
        avatar_color: u.avatar_color,
        ecopuntos: u.ecopuntos,
        total_puntos_ganados: u.total_puntos_ganados,
        verified_reports: s.verified,
        total_kg: Math.round(s.kg * 10) / 10,
      };
    })
    .sort((a, b) => b.total_puntos_ganados - a.total_puntos_ganados)
    .slice(0, 10);
}

export function buildAdminStats(params: {
  engine: 'mysql' | 'local-fallback';
  dbMessage: string;
  users: SafeUser[];
  blocks: BlockRecord[];
  reports: ReportRecord[];
  redemptions: RedemptionRecord[];
}): AdminDashboardStats {
  const { engine, dbMessage, users, blocks, reports, redemptions } = params;
  const blockStats = computeBlockStatsFromData(blocks, reports);
  const leaderboard = buildLeaderboard(users, reports, blocks);

  let pendingReports = 0;
  let verifiedReports = 0;
  let resolvedReports = 0;
  let rejectedReports = 0;
  let totalKgReported = 0;

  const catTotals = new Map<ReportCategory, { count: number; totalKg: number }>();
  for (const key of Object.keys(REPORT_CATEGORIES) as ReportCategory[]) {
    catTotals.set(key, { count: 0, totalKg: 0 });
  }

  const sevTotals = new Map<ReportSeverity, number>([
    ['critica', 0],
    ['alta', 0],
    ['moderada', 0],
    ['baja', 0],
  ]);

  for (const r of reports) {
    if (r.status === 'pendiente') pendingReports++;
    else if (r.status === 'verificado') verifiedReports++;
    else if (r.status === 'resuelto') resolvedReports++;
    else if (r.status === 'rechazado') rejectedReports++;

    if (r.status !== 'rechazado') {
      totalKgReported += Number(r.estimated_kg || 0);
      const c = catTotals.get(r.category);
      if (c) {
        c.count++;
        c.totalKg += Number(r.estimated_kg || 0);
      }
      sevTotals.set(r.severity, (sevTotals.get(r.severity) ?? 0) + 1);
    }
  }

  const totalCitizens = users.filter((u) => u.role === 'citizen').length;
  const totalPointsIssued = users.reduce((acc, u) => acc + Number(u.total_puntos_ganados || 0), 0);
  const totalPointsRedeemed = redemptions.reduce((acc, r) => acc + Number(r.points_spent || 0), 0);

  const sortedBlocks = [...blockStats].sort((a, b) => b.severity_index - a.severity_index);
  const worstBlock = sortedBlocks[0];
  const criticalBlocksCount = blockStats.filter(
    (b) => b.heat_level === 'rojo' || b.heat_level === 'naranja'
  ).length;

  // Last 7 days trend
  const dailyTrend: AdminDashboardStats['dailyTrend'] = [];
  const today = new Date();
  const dayFormatter = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric' });
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const isoDay = d.toISOString().slice(0, 10);
    let count = 0;
    let verified = 0;
    let kg = 0;
    for (const r of reports) {
      if (r.created_at.slice(0, 10) === isoDay) {
        count++;
        if (r.status === 'verificado' || r.status === 'resuelto') verified++;
        if (r.status !== 'rechazado') kg += Number(r.estimated_kg || 0);
      }
    }
    dailyTrend.push({
      date: isoDay,
      label: dayFormatter.format(d),
      reports: count,
      verified,
      kg: Math.round(kg),
    });
  }

  return {
    engine,
    dbMessage,
    kpis: {
      totalReports: reports.length,
      pendingReports,
      verifiedReports,
      resolvedReports,
      rejectedReports,
      totalUsers: users.length,
      totalCitizens,
      totalPointsIssued,
      totalPointsRedeemed,
      totalRedemptions: redemptions.length,
      totalKgReported: Math.round(totalKgReported),
      criticalBlocksCount,
      worstBlockName: worstBlock && worstBlock.waste_reports > 0 ? worstBlock.name : 'Sin alertas críticas',
    },
    blocks: sortedBlocks,
    categoryBreakdown: Array.from(catTotals.entries())
      .map(([category, info]) => ({
        category,
        count: info.count,
        totalKg: Math.round(info.totalKg),
      }))
      .sort((a, b) => b.count - a.count),
    severityBreakdown: Array.from(sevTotals.entries()).map(([severity, count]) => ({
      severity,
      count,
    })),
    dailyTrend,
    leaderboard,
  };
}

export function buildPublicOverview(params: {
  engine: 'mysql' | 'local-fallback';
  users: SafeUser[];
  blocks: BlockRecord[];
  reports: ReportRecord[];
  redemptions: RedemptionRecord[];
  legacyProjects: LegacyProjectRecord[];
}): PublicOverviewStats {
  const { engine, users, blocks, reports, redemptions, legacyProjects } = params;
  const blockStats = computeBlockStatsFromData(blocks, reports);
  const blockMap = new Map(blocks.map((b) => [b.id, b]));
  const leaderboard = buildLeaderboard(users, reports, blocks);

  const verifiedReports = reports.filter(
    (r) => r.status === 'verificado' || r.status === 'resuelto'
  ).length;
  const totalKg = Math.round(
    reports
      .filter((r) => r.status !== 'rechazado')
      .reduce((acc, r) => acc + Number(r.estimated_kg || 0), 0)
  );
  const totalEcoPuntos = users.reduce((acc, u) => acc + Number(u.total_puntos_ganados || 0), 0);

  return {
    engine,
    totalCitizens: users.filter((u) => u.role === 'citizen').length,
    totalReports: reports.length,
    verifiedReports,
    totalEcoPuntos,
    totalRedemptions: redemptions.length,
    totalKg,
    blocks: blockStats,
    leaderboard,
    legacyProjects: legacyProjects.map((p) => {
      const b = blockMap.get(p.block_id);
      return {
        ...p,
        block_name: b?.name,
        block_code: b?.code,
      };
    }),
  };
}
