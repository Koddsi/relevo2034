export type UserRole = 'citizen' | 'company' | 'admin';

export type ProfileType =
  | 'habitante'
  | 'turista'
  | 'estudiante'
  | 'comerciante'
  | 'reciclador'
  | 'empresa'
  | 'administrador';

export type ReportCategory =
  | 'acumulacion_residuos'
  | 'botadero_informal'
  | 'arroyo_residuos'
  | 'alcantarilla_obstruida'
  | 'espacio_deteriorado'
  | 'reciclaje_eco';

export type ReportSeverity = 'baja' | 'moderada' | 'alta' | 'critica';

export type ReportStatus = 'pendiente' | 'verificado' | 'rechazado' | 'resuelto';

export type RewardCategory =
  | 'alojamiento'
  | 'restaurante'
  | 'movilidad'
  | 'comercio'
  | 'impacto';

export type HeatLevel = 'verde' | 'amarillo' | 'naranja' | 'rojo' | 'gris';

export type TransactionType =
  | 'bienvenida'
  | 'reporte_verificado'
  | 'canje_recompensa'
  | 'bono_admin';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  profile_type: ProfileType;
  phone: string | null;
  block_id: string | null;
  ecopuntos: number;
  total_puntos_ganados: number;
  avatar_color: string;
  created_at: string;
}

export type SafeUser = Omit<UserRecord, 'password_hash'> & {
  block_name?: string | null;
};

export interface SessionRecord {
  token: string;
  user_id: number;
  expires_at: string;
  created_at: string;
}

export interface BlockRecord {
  id: string;
  code: string;
  name: string;
  neighborhoods: string;
  zone_type: string;
  population_est: number;
  map_x: number;
  map_y: number;
  lat: number;
  lng: number;
  legacy_priority: string;
}

export interface ReportRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  user_profile_type?: ProfileType;
  block_id: string;
  block_code?: string;
  block_name?: string;
  title: string;
  description: string;
  category: ReportCategory;
  severity: ReportSeverity;
  address_detail: string;
  estimated_kg: number;
  photo_url: string;
  lat: number | null;
  lng: number | null;
  status: ReportStatus;
  points_suggested: number;
  points_awarded: number;
  admin_note: string | null;
  verified_by: number | null;
  verified_at: string | null;
  resolution_photo_url?: string | null;
  resolution_note?: string | null;
  resolved_by?: number | null;
  resolved_by_name?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

export interface RewardRecord {
  id: number;
  title: string;
  partner: string;
  category: RewardCategory;
  description: string;
  points_cost: number;
  discount_cop: number;
  base_price_cop: number | null;
  stock: number;
  badge_text: string | null;
  is_conceptual: boolean;
  active: boolean;
  created_at: string;
}

export interface RedemptionRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  reward_id: number;
  reward_title?: string;
  reward_partner?: string;
  reward_category?: RewardCategory;
  discount_cop?: number;
  points_spent: number;
  coupon_code: string;
  status: 'activo' | 'usado' | 'cancelado';
  created_at: string;
  used_at: string | null;
}

export interface PointTransactionRecord {
  id: number;
  user_id: number;
  amount: number;
  type: TransactionType;
  description: string;
  reference_id: number | null;
  created_at: string;
}

export interface LegacyProjectRecord {
  id: number;
  name: string;
  block_id: string;
  block_name?: string;
  block_code?: string;
  use_2034: string;
  use_2035: string;
  initial_state: string;
  score_utilidad: number;
  score_necesidad: number;
  score_beneficiarios: number;
  score_sostenibilidad: number;
  score_viabilidad: number;
  operator_proposed: string;
  estimated_beneficiaries: number;
  status: string;
}

export interface BlockStats extends BlockRecord {
  total_reports: number;
  pending_reports: number;
  verified_reports: number;
  resolved_reports: number;
  rejected_reports: number;
  waste_reports: number;
  recycling_reports: number;
  critical_reports: number;
  total_kg: number;
  severity_index: number;
  heat_level: HeatLevel;
  top_category: ReportCategory | null;
  last_report_at: string | null;
}

export interface LeaderboardEntry {
  id: number;
  name: string;
  profile_type: ProfileType;
  block_name: string | null;
  avatar_color: string;
  ecopuntos: number;
  total_puntos_ganados: number;
  verified_reports: number;
  total_kg: number;
}

export interface AdminDashboardStats {
  engine: 'mysql' | 'local-fallback';
  dbMessage: string;
  kpis: {
    totalReports: number;
    pendingReports: number;
    verifiedReports: number;
    resolvedReports: number;
    rejectedReports: number;
    totalUsers: number;
    totalCitizens: number;
    totalPointsIssued: number;
    totalPointsRedeemed: number;
    totalRedemptions: number;
    totalKgReported: number;
    criticalBlocksCount: number;
    worstBlockName: string;
  };
  blocks: BlockStats[];
  categoryBreakdown: Array<{
    category: ReportCategory;
    count: number;
    totalKg: number;
  }>;
  severityBreakdown: Array<{
    severity: ReportSeverity;
    count: number;
  }>;
  dailyTrend: Array<{
    date: string;
    label: string;
    reports: number;
    verified: number;
    kg: number;
  }>;
  leaderboard: LeaderboardEntry[];
}

export interface PublicOverviewStats {
  engine: 'mysql' | 'local-fallback';
  totalCitizens: number;
  totalReports: number;
  verifiedReports: number;
  totalEcoPuntos: number;
  totalRedemptions: number;
  totalKg: number;
  blocks: BlockStats[];
  leaderboard: LeaderboardEntry[];
  legacyProjects: LegacyProjectRecord[];
}

export interface CreateUserInput {
  name: string;
  email: string;
  password_hash: string;
  role?: UserRole;
  profile_type: ProfileType;
  phone?: string | null;
  block_id?: string | null;
  avatar_color?: string;
}

export interface CreateReportInput {
  user_id: number;
  block_id: string;
  title: string;
  description: string;
  category: ReportCategory;
  severity: ReportSeverity;
  address_detail: string;
  estimated_kg: number;
  photo_url: string;
  lat?: number | null;
  lng?: number | null;
  points_suggested: number;
}

export interface VerifyReportInput {
  report_id: number;
  actor_id: number;
  action: 'verificado' | 'rechazado' | 'resuelto';
  points_awarded?: number;
  admin_note?: string | null;
  resolution_photo_url?: string | null;
  resolution_note?: string | null;
}

export interface CreateRewardInput {
  title: string;
  partner: string;
  category: RewardCategory;
  description: string;
  points_cost: number;
  discount_cop: number;
  base_price_cop?: number | null;
  stock: number;
  badge_text?: string | null;
  is_conceptual?: boolean;
}

export interface RelevoStore {
  readonly engine: 'mysql' | 'local-fallback';
  readonly dbMessage: string;

  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: number): Promise<SafeUser | null>;
  createUser(input: CreateUserInput): Promise<SafeUser>;
  listUsers(): Promise<SafeUser[]>;
  createSession(userId: number, token: string, expiresAt: Date): Promise<void>;
  findSessionUser(token: string): Promise<SafeUser | null>;
  deleteSession(token: string): Promise<void>;

  listBlocks(): Promise<BlockRecord[]>;
  getBlockStats(): Promise<BlockStats[]>;
  getPublicOverview(): Promise<PublicOverviewStats>;
  getAdminDashboardStats(): Promise<AdminDashboardStats>;

  createReport(input: CreateReportInput): Promise<ReportRecord>;
  listReports(filters?: {
    userId?: number;
    blockId?: string;
    status?: ReportStatus;
    category?: ReportCategory;
    limit?: number;
  }): Promise<ReportRecord[]>;
  getReportById(id: number): Promise<ReportRecord | null>;
  verifyReport(input: VerifyReportInput): Promise<ReportRecord>;

  listRewards(includeInactive?: boolean): Promise<RewardRecord[]>;
  createReward(input: CreateRewardInput): Promise<RewardRecord>;
  redeemReward(userId: number, rewardId: number): Promise<{
    redemption: RedemptionRecord;
    newBalance: number;
  }>;
  listRedemptions(filters?: { userId?: number }): Promise<RedemptionRecord[]>;
  markRedemptionUsed(redemptionId: number): Promise<RedemptionRecord>;

  listTransactions(userId: number): Promise<PointTransactionRecord[]>;
  listLegacyProjects(): Promise<LegacyProjectRecord[]>;
}
