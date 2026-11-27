import fs from 'fs';
import path from 'path';
import { generateCouponCode, hashPassword } from './crypto';
import { buildInitialSeedEntities, SEED_BLOCKS } from './seed-data';
import {
  buildAdminStats,
  buildPublicOverview,
  computeBlockStatsFromData,
} from './stats-helpers';
import type {
  AdminDashboardStats,
  BlockRecord,
  BlockStats,
  CreateReportInput,
  CreateRewardInput,
  CreateUserInput,
  LegacyProjectRecord,
  PointTransactionRecord,
  PublicOverviewStats,
  RedemptionRecord,
  RelevoStore,
  ReportCategory,
  ReportRecord,
  ReportStatus,
  RewardRecord,
  SafeUser,
  SessionRecord,
  UserRecord,
  VerifyReportInput,
} from './types';

interface LocalDatabaseState {
  blocks: BlockRecord[];
  users: UserRecord[];
  sessions: SessionRecord[];
  reports: ReportRecord[];
  rewards: RewardRecord[];
  redemptions: RedemptionRecord[];
  transactions: PointTransactionRecord[];
  legacyProjects: LegacyProjectRecord[];
  counters: {
    userId: number;
    reportId: number;
    rewardId: number;
    redemptionId: number;
    transactionId: number;
  };
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'relevo-local.json');

export class LocalFallbackStore implements RelevoStore {
  public readonly engine = 'local-fallback' as const;
  public readonly dbMessage: string;

  constructor(reason?: string) {
    this.dbMessage = reason
      ? `Respaldo local activo (MySQL no detectado: ${reason}). Inicia MySQL y ejecuta npm run db:init para usar MySQL.`
      : 'Respaldo local activo en desarrollo. Inicia MySQL para operar sobre la base relevo2034.';
  }

  private readState(): LocalDatabaseState {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const seed = buildInitialSeedEntities(hashPassword);
      const initial: LocalDatabaseState = {
        blocks: SEED_BLOCKS,
        users: seed.users,
        sessions: [],
        reports: seed.reports,
        rewards: seed.rewards,
        redemptions: seed.redemptions,
        transactions: seed.transactions,
        legacyProjects: seed.legacyProjects,
        counters: {
          userId: seed.users.length + 1,
          reportId: seed.reports.length + 1,
          rewardId: seed.rewards.length + 1,
          redemptionId: seed.redemptions.length + 1,
          transactionId: seed.transactions.length + 1,
        },
      };
      this.writeState(initial);
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const state = JSON.parse(raw) as LocalDatabaseState;
    // Auto-migrate existing local DB so the Company demo account is always available without losing user reports
    if (!state.users.some((u) => u.email.toLowerCase() === 'empresa@relevo2034.co')) {
      state.users.push({
        id: state.counters.userId++,
        name: 'Caribe Limpio S.A.S. (Empresa)',
        email: 'empresa@relevo2034.co',
        password_hash: hashPassword('Empresa2034!'),
        role: 'company',
        profile_type: 'empresa',
        phone: '3058802034',
        block_id: 'bloque-centro',
        ecopuntos: 0,
        total_puntos_ganados: 0,
        avatar_color: '#1E3A5F',
        created_at: new Date().toISOString(),
      });
      this.writeState(state);
    }
    return state;
  }

  private writeState(state: LocalDatabaseState): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
  }

  private toSafeUser(user: UserRecord, blocks: BlockRecord[]): SafeUser {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash, ...safe } = user;
    const block = blocks.find((b) => b.id === user.block_id);
    return {
      ...safe,
      block_name: block?.name ?? null,
    };
  }

  private hydrateReport(report: ReportRecord, state: LocalDatabaseState): ReportRecord {
    const user = state.users.find((u) => u.id === report.user_id);
    const block = state.blocks.find((b) => b.id === report.block_id);
    const resolver = report.resolved_by
      ? state.users.find((u) => u.id === report.resolved_by)
      : null;
    return {
      ...report,
      user_name: user?.name ?? 'Ciudadano',
      user_email: user?.email,
      user_profile_type: user?.profile_type,
      block_code: block?.code,
      block_name: block?.name,
      resolved_by_name: resolver?.name ?? null,
    };
  }

  private hydrateRedemption(rd: RedemptionRecord, state: LocalDatabaseState): RedemptionRecord {
    const user = state.users.find((u) => u.id === rd.user_id);
    const reward = state.rewards.find((rw) => rw.id === rd.reward_id);
    return {
      ...rd,
      user_name: user?.name,
      user_email: user?.email,
      reward_title: reward?.title,
      reward_partner: reward?.partner,
      reward_category: reward?.category,
      discount_cop: reward?.discount_cop,
    };
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const state = this.readState();
    const target = email.trim().toLowerCase();
    return state.users.find((u) => u.email.toLowerCase() === target) ?? null;
  }

  async findUserById(id: number): Promise<SafeUser | null> {
    const state = this.readState();
    const u = state.users.find((x) => x.id === id);
    return u ? this.toSafeUser(u, state.blocks) : null;
  }

  async createUser(input: CreateUserInput): Promise<SafeUser> {
    const state = this.readState();
    const emailNorm = input.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
      const dupErr = new Error('DUPLICATE_EMAIL') as Error & { code?: string };
      dupErr.code = 'ER_DUP_ENTRY';
      throw dupErr;
    }

    const role = input.role ?? 'citizen';
    const welcomeBonus = role === 'citizen' ? 50 : 0;
    const now = new Date().toISOString();
    const user: UserRecord = {
      id: state.counters.userId++,
      name: input.name.trim(),
      email: emailNorm,
      password_hash: input.password_hash,
      role,
      profile_type: input.profile_type,
      phone: input.phone?.trim() || null,
      block_id: input.block_id || null,
      ecopuntos: welcomeBonus,
      total_puntos_ganados: welcomeBonus,
      avatar_color: input.avatar_color || '#0D9488',
      created_at: now,
    };

    state.users.push(user);

    if (welcomeBonus > 0) {
      state.transactions.push({
        id: state.counters.transactionId++,
        user_id: user.id,
        amount: welcomeBonus,
        type: 'bienvenida',
        description: 'Bono de bienvenida por unirte a RELEVO 2034',
        reference_id: null,
        created_at: now,
      });
    }

    this.writeState(state);
    return this.toSafeUser(user, state.blocks);
  }

  async listUsers(): Promise<SafeUser[]> {
    const state = this.readState();
    return [...state.users]
      .sort((a, b) => (b.created_at > a.created_at ? 1 : -1))
      .map((u) => this.toSafeUser(u, state.blocks));
  }

  async createSession(userId: number, token: string, expiresAt: Date): Promise<void> {
    const state = this.readState();
    state.sessions.push({
      token,
      user_id: userId,
      expires_at: expiresAt.toISOString(),
      created_at: new Date().toISOString(),
    });
    this.writeState(state);
  }

  async findSessionUser(token: string): Promise<SafeUser | null> {
    const state = this.readState();
    const now = Date.now();
    const session = state.sessions.find(
      (s) => s.token === token && new Date(s.expires_at).getTime() > now
    );
    if (!session) return null;
    const user = state.users.find((u) => u.id === session.user_id);
    return user ? this.toSafeUser(user, state.blocks) : null;
  }

  async deleteSession(token: string): Promise<void> {
    const state = this.readState();
    state.sessions = state.sessions.filter((s) => s.token !== token);
    this.writeState(state);
  }

  async listBlocks(): Promise<BlockRecord[]> {
    const state = this.readState();
    return [...state.blocks].sort((a, b) => a.code.localeCompare(b.code));
  }

  async getBlockStats(): Promise<BlockStats[]> {
    const state = this.readState();
    const reports = state.reports.map((r) => this.hydrateReport(r, state));
    return computeBlockStatsFromData(state.blocks, reports);
  }

  async getPublicOverview(): Promise<PublicOverviewStats> {
    const state = this.readState();
    const users = state.users.map((u) => this.toSafeUser(u, state.blocks));
    const reports = state.reports.map((r) => this.hydrateReport(r, state));
    const redemptions = state.redemptions.map((rd) => this.hydrateRedemption(rd, state));
    return buildPublicOverview({
      engine: this.engine,
      users,
      blocks: state.blocks,
      reports,
      redemptions,
      legacyProjects: state.legacyProjects,
    });
  }

  async getAdminDashboardStats(): Promise<AdminDashboardStats> {
    const state = this.readState();
    const users = state.users.map((u) => this.toSafeUser(u, state.blocks));
    const reports = state.reports.map((r) => this.hydrateReport(r, state));
    const redemptions = state.redemptions.map((rd) => this.hydrateRedemption(rd, state));
    return buildAdminStats({
      engine: this.engine,
      dbMessage: this.dbMessage,
      users,
      blocks: state.blocks,
      reports,
      redemptions,
    });
  }

  async createReport(input: CreateReportInput): Promise<ReportRecord> {
    const state = this.readState();
    const report: ReportRecord = {
      id: state.counters.reportId++,
      user_id: input.user_id,
      block_id: input.block_id,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      severity: input.severity,
      address_detail: input.address_detail.trim(),
      estimated_kg: input.estimated_kg,
      photo_url: input.photo_url,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      status: 'pendiente',
      points_suggested: input.points_suggested,
      points_awarded: 0,
      admin_note: null,
      verified_by: null,
      verified_at: null,
      created_at: new Date().toISOString(),
    };
    state.reports.unshift(report);
    this.writeState(state);
    return this.hydrateReport(report, state);
  }

  async listReports(filters?: {
    userId?: number;
    blockId?: string;
    status?: ReportStatus;
    category?: ReportCategory;
    limit?: number;
  }): Promise<ReportRecord[]> {
    const state = this.readState();
    let list = state.reports.map((r) => this.hydrateReport(r, state));
    if (filters?.userId) list = list.filter((r) => r.user_id === filters.userId);
    if (filters?.blockId) list = list.filter((r) => r.block_id === filters.blockId);
    if (filters?.status) list = list.filter((r) => r.status === filters.status);
    if (filters?.category) list = list.filter((r) => r.category === filters.category);
    list.sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
    if (filters?.limit) list = list.slice(0, filters.limit);
    return list;
  }

  async getReportById(id: number): Promise<ReportRecord | null> {
    const state = this.readState();
    const r = state.reports.find((x) => x.id === id);
    return r ? this.hydrateReport(r, state) : null;
  }

  async verifyReport(input: VerifyReportInput): Promise<ReportRecord> {
    const state = this.readState();
    const report = state.reports.find((r) => r.id === input.report_id);
    if (!report) throw new Error('NOT_FOUND');

    const now = new Date().toISOString();
    const alreadyAwarded = Number(report.points_awarded || 0);
    let pointsToCredit = 0;

    if (input.action === 'verificado') {
      // Step 1: Confirm report is valid and queued for solution (points are NOT credited until resolved!)
      report.status = 'verificado';
      if (input.points_awarded !== undefined && input.points_awarded > 0) {
        report.points_suggested = Math.round(input.points_awarded);
      }
      report.admin_note = input.admin_note?.trim() || report.admin_note || 'Reporte confirmado. Pendiente de solución en campo para liberar EcoPuntos.';
      report.verified_by = input.actor_id;
      report.verified_at = now;
    } else if (input.action === 'resuelto') {
      // Step 2: Confirm & complete solution -> NOW credit EcoPuntos to the citizen!
      report.status = 'resuelto';
      if (!report.verified_by) {
        report.verified_by = input.actor_id;
        report.verified_at = now;
      }
      if (input.admin_note?.trim()) {
        report.admin_note = input.admin_note.trim();
      }
      if (input.resolution_note?.trim()) {
        report.resolution_note = input.resolution_note.trim();
      }
      if (input.resolution_photo_url) {
        report.resolution_photo_url = input.resolution_photo_url;
      }
      report.resolved_by = input.actor_id;
      report.resolved_at = now;

      if (alreadyAwarded === 0) {
        pointsToCredit = Math.max(
          0,
          Math.round(input.points_awarded ?? report.points_suggested)
        );
        report.points_awarded = pointsToCredit;
      }
    } else if (input.action === 'rechazado') {
      report.status = 'rechazado';
      report.points_awarded = 0;
      report.admin_note = input.admin_note?.trim() || report.admin_note || null;
      report.verified_by = input.actor_id;
      report.verified_at = now;
    }

    if (pointsToCredit > 0) {
      const user = state.users.find((u) => u.id === report.user_id);
      if (user) {
        user.ecopuntos += pointsToCredit;
        user.total_puntos_ganados += pointsToCredit;
        state.transactions.unshift({
          id: state.counters.transactionId++,
          user_id: user.id,
          amount: pointsToCredit,
          type: 'reporte_verificado',
          description: `Solución completada #${report.id}: ${report.title}`,
          reference_id: report.id,
          created_at: now,
        });
      }
    }

    this.writeState(state);
    return this.hydrateReport(report, state);
  }

  async listRewards(includeInactive = false): Promise<RewardRecord[]> {
    const state = this.readState();
    const list = includeInactive ? state.rewards : state.rewards.filter((r) => r.active);
    return [...list].sort((a, b) => a.points_cost - b.points_cost);
  }

  async createReward(input: CreateRewardInput): Promise<RewardRecord> {
    const state = this.readState();
    const reward: RewardRecord = {
      id: state.counters.rewardId++,
      title: input.title.trim(),
      partner: input.partner.trim(),
      category: input.category,
      description: input.description.trim(),
      points_cost: input.points_cost,
      discount_cop: input.discount_cop,
      base_price_cop: input.base_price_cop ?? null,
      stock: input.stock,
      badge_text: input.badge_text?.trim() || null,
      is_conceptual: input.is_conceptual !== false,
      active: true,
      created_at: new Date().toISOString(),
    };
    state.rewards.push(reward);
    this.writeState(state);
    return reward;
  }

  async redeemReward(
    userId: number,
    rewardId: number
  ): Promise<{ redemption: RedemptionRecord; newBalance: number }> {
    const state = this.readState();
    const user = state.users.find((u) => u.id === userId);
    if (!user) throw new Error('USER_NOT_FOUND');

    const reward = state.rewards.find((r) => r.id === rewardId && r.active);
    if (!reward) throw new Error('REWARD_NOT_FOUND');

    if (reward.stock <= 0) throw new Error('OUT_OF_STOCK');
    if (user.ecopuntos < reward.points_cost) throw new Error('INSUFFICIENT_POINTS');

    user.ecopuntos -= reward.points_cost;
    reward.stock -= 1;

    const couponCode = generateCouponCode();
    const now = new Date().toISOString();
    const redemption: RedemptionRecord = {
      id: state.counters.redemptionId++,
      user_id: userId,
      reward_id: rewardId,
      points_spent: reward.points_cost,
      coupon_code: couponCode,
      status: 'activo',
      created_at: now,
      used_at: null,
    };

    state.redemptions.unshift(redemption);
    state.transactions.unshift({
      id: state.counters.transactionId++,
      user_id: userId,
      amount: -reward.points_cost,
      type: 'canje_recompensa',
      description: `Canje: ${reward.title} (${couponCode})`,
      reference_id: redemption.id,
      created_at: now,
    });

    this.writeState(state);
    return {
      redemption: this.hydrateRedemption(redemption, state),
      newBalance: user.ecopuntos,
    };
  }

  async listRedemptions(filters?: { userId?: number }): Promise<RedemptionRecord[]> {
    const state = this.readState();
    let list = state.redemptions.map((rd) => this.hydrateRedemption(rd, state));
    if (filters?.userId) list = list.filter((rd) => rd.user_id === filters.userId);
    return list.sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
  }

  async markRedemptionUsed(redemptionId: number): Promise<RedemptionRecord> {
    const state = this.readState();
    const rd = state.redemptions.find((x) => x.id === redemptionId);
    if (!rd) throw new Error('NOT_FOUND');
    rd.status = 'usado';
    rd.used_at = new Date().toISOString();
    this.writeState(state);
    return this.hydrateRedemption(rd, state);
  }

  async listTransactions(userId: number): Promise<PointTransactionRecord[]> {
    const state = this.readState();
    return state.transactions
      .filter((tx) => tx.user_id === userId)
      .sort((a, b) => (b.created_at > a.created_at ? 1 : -1))
      .slice(0, 60);
  }

  async listLegacyProjects(): Promise<LegacyProjectRecord[]> {
    const state = this.readState();
    const blockMap = new Map(state.blocks.map((b) => [b.id, b]));
    return state.legacyProjects.map((p) => {
      const b = blockMap.get(p.block_id);
      return {
        ...p,
        block_name: b?.name,
        block_code: b?.code,
      };
    });
  }
}
