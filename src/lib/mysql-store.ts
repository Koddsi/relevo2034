import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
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
  UserRecord,
  VerifyReportInput,
} from './types';

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function toMysqlDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function mapUser(row: RowDataPacket): UserRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    password_hash: String(row.password_hash),
    role: row.role,
    profile_type: row.profile_type,
    phone: row.phone ? String(row.phone) : null,
    block_id: row.block_id ? String(row.block_id) : null,
    ecopuntos: Number(row.ecopuntos || 0),
    total_puntos_ganados: Number(row.total_puntos_ganados || 0),
    avatar_color: String(row.avatar_color || '#0D9488'),
    created_at: toIso(row.created_at),
  };
}

function mapSafeUser(row: RowDataPacket): SafeUser {
  const u = mapUser(row);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password_hash, ...safe } = u;
  return {
    ...safe,
    block_name: row.block_name ? String(row.block_name) : null,
  };
}

function mapBlock(row: RowDataPacket): BlockRecord {
  return {
    id: String(row.id),
    code: String(row.code),
    name: String(row.name),
    neighborhoods: String(row.neighborhoods),
    zone_type: String(row.zone_type),
    population_est: Number(row.population_est || 0),
    map_x: Number(row.map_x),
    map_y: Number(row.map_y),
    lat: Number(row.lat),
    lng: Number(row.lng),
    legacy_priority: String(row.legacy_priority),
  };
}

function mapReport(row: RowDataPacket): ReportRecord {
  return {
    id: Number(row.id),
    user_id: Number(row.user_id),
    user_name: row.user_name ? String(row.user_name) : undefined,
    user_email: row.user_email ? String(row.user_email) : undefined,
    user_profile_type: row.user_profile_type || undefined,
    block_id: String(row.block_id),
    block_code: row.block_code ? String(row.block_code) : undefined,
    block_name: row.block_name ? String(row.block_name) : undefined,
    title: String(row.title),
    description: String(row.description),
    category: row.category,
    severity: row.severity,
    address_detail: String(row.address_detail),
    estimated_kg: Number(row.estimated_kg || 0),
    photo_url: String(row.photo_url),
    lat: row.lat !== null && row.lat !== undefined ? Number(row.lat) : null,
    lng: row.lng !== null && row.lng !== undefined ? Number(row.lng) : null,
    status: row.status,
    points_suggested: Number(row.points_suggested || 0),
    points_awarded: Number(row.points_awarded || 0),
    admin_note: row.admin_note ? String(row.admin_note) : null,
    verified_by: row.verified_by ? Number(row.verified_by) : null,
    verified_at: row.verified_at ? toIso(row.verified_at) : null,
    resolution_photo_url: row.resolution_photo_url ? String(row.resolution_photo_url) : null,
    resolution_note: row.resolution_note ? String(row.resolution_note) : null,
    resolved_by: row.resolved_by ? Number(row.resolved_by) : null,
    resolved_by_name: row.resolved_by_name ? String(row.resolved_by_name) : null,
    resolved_at: row.resolved_at ? toIso(row.resolved_at) : null,
    created_at: toIso(row.created_at),
  };
}

function mapReward(row: RowDataPacket): RewardRecord {
  return {
    id: Number(row.id),
    title: String(row.title),
    partner: String(row.partner),
    category: row.category,
    description: String(row.description),
    points_cost: Number(row.points_cost),
    discount_cop: Number(row.discount_cop || 0),
    base_price_cop: row.base_price_cop !== null ? Number(row.base_price_cop) : null,
    stock: Number(row.stock || 0),
    badge_text: row.badge_text ? String(row.badge_text) : null,
    is_conceptual: Boolean(row.is_conceptual),
    active: Boolean(row.active),
    created_at: toIso(row.created_at),
  };
}

function mapRedemption(row: RowDataPacket): RedemptionRecord {
  return {
    id: Number(row.id),
    user_id: Number(row.user_id),
    user_name: row.user_name ? String(row.user_name) : undefined,
    user_email: row.user_email ? String(row.user_email) : undefined,
    reward_id: Number(row.reward_id),
    reward_title: row.reward_title ? String(row.reward_title) : undefined,
    reward_partner: row.reward_partner ? String(row.reward_partner) : undefined,
    reward_category: row.reward_category || undefined,
    discount_cop: row.discount_cop !== undefined ? Number(row.discount_cop) : undefined,
    points_spent: Number(row.points_spent),
    coupon_code: String(row.coupon_code),
    status: row.status,
    created_at: toIso(row.created_at),
    used_at: row.used_at ? toIso(row.used_at) : null,
  };
}

function mapTransaction(row: RowDataPacket): PointTransactionRecord {
  return {
    id: Number(row.id),
    user_id: Number(row.user_id),
    amount: Number(row.amount),
    type: row.type,
    description: String(row.description),
    reference_id: row.reference_id ? Number(row.reference_id) : null,
    created_at: toIso(row.created_at),
  };
}

function mapLegacyProject(row: RowDataPacket): LegacyProjectRecord {
  return {
    id: Number(row.id),
    name: String(row.name),
    block_id: String(row.block_id),
    block_name: row.block_name ? String(row.block_name) : undefined,
    block_code: row.block_code ? String(row.block_code) : undefined,
    use_2034: String(row.use_2034),
    use_2035: String(row.use_2035),
    initial_state: String(row.initial_state),
    score_utilidad: Number(row.score_utilidad),
    score_necesidad: Number(row.score_necesidad),
    score_beneficiarios: Number(row.score_beneficiarios),
    score_sostenibilidad: Number(row.score_sostenibilidad),
    score_viabilidad: Number(row.score_viabilidad),
    operator_proposed: String(row.operator_proposed),
    estimated_beneficiaries: Number(row.estimated_beneficiaries),
    status: String(row.status),
  };
}

export class MySQLStore implements RelevoStore {
  public readonly engine = 'mysql' as const;
  public readonly dbMessage: string;
  private pool: Pool;

  constructor(pool: Pool, hostLabel: string) {
    this.pool = pool;
    this.dbMessage = `Conectado a MySQL (${hostLabel})`;
  }

  static async connectAndInitialize(): Promise<MySQLStore> {
    let host = process.env.DB_HOST || '127.0.0.1';
    let port = Number(process.env.DB_PORT || 3306);
    let user = process.env.DB_USER || 'root';
    let password = process.env.DB_PASSWORD || '';
    let database = process.env.DB_NAME || 'relevo2034';
    let useSsl = (process.env.DB_SSL || '').toLowerCase() === 'true';

    const urlStr = process.env.MYSQL_URL || process.env.DATABASE_URL;
    if (urlStr && !process.env.DB_HOST) {
      const parsed = new URL(urlStr);
      host = parsed.hostname || host;
      port = parsed.port ? Number(parsed.port) : port;
      user = decodeURIComponent(parsed.username || user);
      password = decodeURIComponent(parsed.password || password);
      const dbPath = parsed.pathname.replace(/^\//, '');
      if (dbPath) database = dbPath;
      if (parsed.searchParams.get('ssl') || parsed.searchParams.get('sslaccept')) {
        useSsl = true;
      }
    }

    const isRemote = host !== '127.0.0.1' && host !== 'localhost';
    const timeoutMs = isRemote ? 8000 : 2500;
    const sslOption = useSsl
      ? { minVersion: 'TLSv1.2' as const, rejectUnauthorized: false }
      : undefined;

    // Ensure database exists first (managed cloud MySQL may restrict CREATE DATABASE)
    const bootstrapConn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      ssl: sslOption,
      connectTimeout: timeoutMs,
    });
    try {
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } catch {
      // Cloud DB users often have permissions restricted to an already-provisioned schema
    } finally {
      await bootstrapConn.end();
    }

    const pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      ssl: sslOption,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: timeoutMs,
      timezone: 'Z',
    });

    const store = new MySQLStore(pool, `${host}:${port}/${database}`);
    await store.ensureSchemaAndSeed();
    return store;
  }

  private async ensureSchemaAndSeed(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS blocks (
        id VARCHAR(50) NOT NULL PRIMARY KEY,
        code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL,
        neighborhoods VARCHAR(255) NOT NULL,
        zone_type VARCHAR(80) NOT NULL,
        population_est INT NOT NULL DEFAULT 0,
        map_x DECIMAL(5,2) NOT NULL,
        map_y DECIMAL(5,2) NOT NULL,
        lat DECIMAL(9,6) NOT NULL,
        lng DECIMAL(9,6) NOT NULL,
        legacy_priority VARCHAR(180) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('citizen', 'company', 'admin') NOT NULL DEFAULT 'citizen',
        profile_type ENUM('habitante', 'turista', 'estudiante', 'comerciante', 'reciclador', 'empresa', 'administrador') NOT NULL DEFAULT 'habitante',
        phone VARCHAR(40) NULL,
        block_id VARCHAR(50) NULL,
        ecopuntos INT NOT NULL DEFAULT 0,
        total_puntos_ganados INT NOT NULL DEFAULT 0,
        avatar_color VARCHAR(20) NOT NULL DEFAULT '#0D9488',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_users_block FOREIGN KEY (block_id) REFERENCES blocks(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        token VARCHAR(128) NOT NULL PRIMARY KEY,
        user_id INT NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        block_id VARCHAR(50) NOT NULL,
        title VARCHAR(160) NOT NULL,
        description TEXT NOT NULL,
        category ENUM('acumulacion_residuos','botadero_informal','arroyo_residuos','alcantarilla_obstruida','espacio_deteriorado','reciclaje_eco') NOT NULL,
        severity ENUM('baja','moderada','alta','critica') NOT NULL DEFAULT 'moderada',
        address_detail VARCHAR(220) NOT NULL,
        estimated_kg DECIMAL(7,2) NOT NULL DEFAULT 5.00,
        photo_url VARCHAR(500) NOT NULL,
        lat DECIMAL(9,6) NULL,
        lng DECIMAL(9,6) NULL,
        status ENUM('pendiente','verificado','rechazado','resuelto') NOT NULL DEFAULT 'pendiente',
        points_suggested INT NOT NULL DEFAULT 80,
        points_awarded INT NOT NULL DEFAULT 0,
        admin_note VARCHAR(320) NULL,
        verified_by INT NULL,
        verified_at DATETIME NULL,
        resolution_photo_url VARCHAR(500) NULL,
        resolution_note VARCHAR(320) NULL,
        resolved_by INT NULL,
        resolved_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_reports_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_reports_block FOREIGN KEY (block_id) REFERENCES blocks(id),
        CONSTRAINT fk_reports_verifier FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_reports_resolver FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS rewards (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(160) NOT NULL,
        partner VARCHAR(120) NOT NULL,
        category ENUM('alojamiento','restaurante','movilidad','comercio','impacto') NOT NULL,
        description TEXT NOT NULL,
        points_cost INT NOT NULL,
        discount_cop INT NOT NULL DEFAULT 0,
        base_price_cop INT NULL,
        stock INT NOT NULL DEFAULT 50,
        badge_text VARCHAR(60) NULL,
        is_conceptual TINYINT(1) NOT NULL DEFAULT 1,
        active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS redemptions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        reward_id INT NOT NULL,
        points_spent INT NOT NULL,
        coupon_code VARCHAR(40) NOT NULL UNIQUE,
        status ENUM('activo','usado','cancelado') NOT NULL DEFAULT 'activo',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        used_at DATETIME NULL,
        CONSTRAINT fk_redemptions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_redemptions_reward FOREIGN KEY (reward_id) REFERENCES rewards(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS point_transactions (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        amount INT NOT NULL,
        type ENUM('bienvenida','reporte_verificado','canje_recompensa','bono_admin') NOT NULL,
        description VARCHAR(255) NOT NULL,
        reference_id INT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS legacy_projects (
        id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        block_id VARCHAR(50) NOT NULL,
        use_2034 VARCHAR(160) NOT NULL,
        use_2035 VARCHAR(160) NOT NULL,
        initial_state VARCHAR(200) NOT NULL,
        score_utilidad INT NOT NULL,
        score_necesidad INT NOT NULL,
        score_beneficiarios INT NOT NULL,
        score_sostenibilidad INT NOT NULL,
        score_viabilidad INT NOT NULL,
        operator_proposed VARCHAR(140) NOT NULL,
        estimated_beneficiaries INT NOT NULL,
        status VARCHAR(80) NOT NULL DEFAULT 'Propuesta conceptual',
        CONSTRAINT fk_legacy_block FOREIGN KEY (block_id) REFERENCES blocks(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [rows] = await this.pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM blocks');
    if (Number(rows[0]?.cnt ?? 0) > 0) return;

    const seed = buildInitialSeedEntities(hashPassword);

    for (const b of SEED_BLOCKS) {
      await this.pool.execute(
        `INSERT INTO blocks (id, code, name, neighborhoods, zone_type, population_est, map_x, map_y, lat, lng, legacy_priority)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.id,
          b.code,
          b.name,
          b.neighborhoods,
          b.zone_type,
          b.population_est,
          b.map_x,
          b.map_y,
          b.lat,
          b.lng,
          b.legacy_priority,
        ]
      );
    }

    for (const u of seed.users) {
      await this.pool.execute(
        `INSERT INTO users (id, name, email, password_hash, role, profile_type, phone, block_id, ecopuntos, total_puntos_ganados, avatar_color, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          u.id,
          u.name,
          u.email,
          u.password_hash,
          u.role,
          u.profile_type,
          u.phone,
          u.block_id,
          u.ecopuntos,
          u.total_puntos_ganados,
          u.avatar_color,
          toMysqlDateTime(new Date(u.created_at)),
        ]
      );
    }

    for (const rw of seed.rewards) {
      await this.pool.execute(
        `INSERT INTO rewards (id, title, partner, category, description, points_cost, discount_cop, base_price_cop, stock, badge_text, is_conceptual, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          rw.id,
          rw.title,
          rw.partner,
          rw.category,
          rw.description,
          rw.points_cost,
          rw.discount_cop,
          rw.base_price_cop,
          rw.stock,
          rw.badge_text,
          rw.is_conceptual ? 1 : 0,
          rw.active ? 1 : 0,
          toMysqlDateTime(new Date(rw.created_at)),
        ]
      );
    }

    for (const r of seed.reports) {
      await this.pool.execute(
        `INSERT INTO reports (id, user_id, block_id, title, description, category, severity, address_detail, estimated_kg, photo_url, lat, lng, status, points_suggested, points_awarded, admin_note, verified_by, verified_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.id,
          r.user_id,
          r.block_id,
          r.title,
          r.description,
          r.category,
          r.severity,
          r.address_detail,
          r.estimated_kg,
          r.photo_url,
          r.lat,
          r.lng,
          r.status,
          r.points_suggested,
          r.points_awarded,
          r.admin_note,
          r.verified_by,
          r.verified_at ? toMysqlDateTime(new Date(r.verified_at)) : null,
          toMysqlDateTime(new Date(r.created_at)),
        ]
      );
    }

    for (const red of seed.redemptions) {
      await this.pool.execute(
        `INSERT INTO redemptions (id, user_id, reward_id, points_spent, coupon_code, status, created_at, used_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          red.id,
          red.user_id,
          red.reward_id,
          red.points_spent,
          red.coupon_code,
          red.status,
          toMysqlDateTime(new Date(red.created_at)),
          red.used_at ? toMysqlDateTime(new Date(red.used_at)) : null,
        ]
      );
    }

    for (const tx of seed.transactions) {
      await this.pool.execute(
        `INSERT INTO point_transactions (id, user_id, amount, type, description, reference_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          tx.id,
          tx.user_id,
          tx.amount,
          tx.type,
          tx.description,
          tx.reference_id,
          toMysqlDateTime(new Date(tx.created_at)),
        ]
      );
    }

    for (const lp of seed.legacyProjects) {
      await this.pool.execute(
        `INSERT INTO legacy_projects (id, name, block_id, use_2034, use_2035, initial_state, score_utilidad, score_necesidad, score_beneficiarios, score_sostenibilidad, score_viabilidad, operator_proposed, estimated_beneficiaries, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          lp.id,
          lp.name,
          lp.block_id,
          lp.use_2034,
          lp.use_2035,
          lp.initial_state,
          lp.score_utilidad,
          lp.score_necesidad,
          lp.score_beneficiarios,
          lp.score_sostenibilidad,
          lp.score_viabilidad,
          lp.operator_proposed,
          lp.estimated_beneficiaries,
          lp.status,
        ]
      );
    }
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email.trim()]
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async findUserById(id: number): Promise<SafeUser | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT u.*, b.name AS block_name
       FROM users u
       LEFT JOIN blocks b ON b.id = u.block_id
       WHERE u.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] ? mapSafeUser(rows[0]) : null;
  }

  async createUser(input: CreateUserInput): Promise<SafeUser> {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      const welcomeBonus = (input.role ?? 'citizen') === 'citizen' ? 50 : 0;
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO users (name, email, password_hash, role, profile_type, phone, block_id, ecopuntos, total_puntos_ganados, avatar_color)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.name.trim(),
          input.email.trim().toLowerCase(),
          input.password_hash,
          input.role ?? 'citizen',
          input.profile_type,
          input.phone?.trim() || null,
          input.block_id || null,
          welcomeBonus,
          welcomeBonus,
          input.avatar_color || '#0D9488',
        ]
      );

      const userId = res.insertId;
      if (welcomeBonus > 0) {
        await conn.execute(
          `INSERT INTO point_transactions (user_id, amount, type, description)
           VALUES (?, ?, 'bienvenida', ?)`,
          [userId, welcomeBonus, 'Bono de bienvenida por unirte a RELEVO 2034']
        );
      }

      await conn.commit();
      const created = await this.findUserById(userId);
      if (!created) throw new Error('Error al recuperar usuario creado');
      return created;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async listUsers(): Promise<SafeUser[]> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `SELECT u.*, b.name AS block_name
       FROM users u
       LEFT JOIN blocks b ON b.id = u.block_id
       ORDER BY u.created_at DESC`
    );
    return rows.map(mapSafeUser);
  }

  async createSession(userId: number, token: string, expiresAt: Date): Promise<void> {
    await this.pool.execute(
      'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)',
      [token, userId, toMysqlDateTime(expiresAt)]
    );
  }

  async findSessionUser(token: string): Promise<SafeUser | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT u.*, b.name AS block_name
       FROM sessions s
       INNER JOIN users u ON u.id = s.user_id
       LEFT JOIN blocks b ON b.id = u.block_id
       WHERE s.token = ? AND s.expires_at > UTC_TIMESTAMP()
       LIMIT 1`,
      [token]
    );
    return rows[0] ? mapSafeUser(rows[0]) : null;
  }

  async deleteSession(token: string): Promise<void> {
    await this.pool.execute('DELETE FROM sessions WHERE token = ?', [token]);
  }

  async listBlocks(): Promise<BlockRecord[]> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      'SELECT * FROM blocks ORDER BY code ASC'
    );
    return rows.map(mapBlock);
  }

  async getBlockStats(): Promise<BlockStats[]> {
    const [blocks, reports] = await Promise.all([this.listBlocks(), this.listReports()]);
    return computeBlockStatsFromData(blocks, reports);
  }

  async getPublicOverview(): Promise<PublicOverviewStats> {
    const [users, blocks, reports, redemptions, legacyProjects] = await Promise.all([
      this.listUsers(),
      this.listBlocks(),
      this.listReports(),
      this.listRedemptions(),
      this.listLegacyProjects(),
    ]);
    return buildPublicOverview({
      engine: this.engine,
      users,
      blocks,
      reports,
      redemptions,
      legacyProjects,
    });
  }

  async getAdminDashboardStats(): Promise<AdminDashboardStats> {
    const [users, blocks, reports, redemptions] = await Promise.all([
      this.listUsers(),
      this.listBlocks(),
      this.listReports(),
      this.listRedemptions(),
    ]);
    return buildAdminStats({
      engine: this.engine,
      dbMessage: this.dbMessage,
      users,
      blocks,
      reports,
      redemptions,
    });
  }

  async createReport(input: CreateReportInput): Promise<ReportRecord> {
    const [res] = await this.pool.execute<ResultSetHeader>(
      `INSERT INTO reports (user_id, block_id, title, description, category, severity, address_detail, estimated_kg, photo_url, lat, lng, status, points_suggested, points_awarded)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente', ?, 0)`,
      [
        input.user_id,
        input.block_id,
        input.title.trim(),
        input.description.trim(),
        input.category,
        input.severity,
        input.address_detail.trim(),
        input.estimated_kg,
        input.photo_url,
        input.lat ?? null,
        input.lng ?? null,
        input.points_suggested,
      ]
    );
    const created = await this.getReportById(res.insertId);
    if (!created) throw new Error('Error al crear reporte');
    return created;
  }

  async listReports(filters?: {
    userId?: number;
    blockId?: string;
    status?: ReportStatus;
    category?: ReportCategory;
    limit?: number;
  }): Promise<ReportRecord[]> {
    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (filters?.userId) {
      clauses.push('r.user_id = ?');
      params.push(filters.userId);
    }
    if (filters?.blockId) {
      clauses.push('r.block_id = ?');
      params.push(filters.blockId);
    }
    if (filters?.status) {
      clauses.push('r.status = ?');
      params.push(filters.status);
    }
    if (filters?.category) {
      clauses.push('r.category = ?');
      params.push(filters.category);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const limitSql = filters?.limit ? `LIMIT ${Math.max(1, Math.min(200, Number(filters.limit)))}` : '';

    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT r.*,
              u.name AS user_name, u.email AS user_email, u.profile_type AS user_profile_type,
              b.code AS block_code, b.name AS block_name,
              ru.name AS resolved_by_name
       FROM reports r
       INNER JOIN users u ON u.id = r.user_id
       INNER JOIN blocks b ON b.id = r.block_id
       LEFT JOIN users ru ON ru.id = r.resolved_by
       ${where}
       ORDER BY r.created_at DESC
       ${limitSql}`,
      params
    );
    return rows.map(mapReport);
  }

  async getReportById(id: number): Promise<ReportRecord | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT r.*,
              u.name AS user_name, u.email AS user_email, u.profile_type AS user_profile_type,
              b.code AS block_code, b.name AS block_name,
              ru.name AS resolved_by_name
       FROM reports r
       INNER JOIN users u ON u.id = r.user_id
       INNER JOIN blocks b ON b.id = r.block_id
       LEFT JOIN users ru ON ru.id = r.resolved_by
       WHERE r.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] ? mapReport(rows[0]) : null;
  }

  async verifyReport(input: VerifyReportInput): Promise<ReportRecord> {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute<RowDataPacket[]>(
        'SELECT * FROM reports WHERE id = ? FOR UPDATE',
        [input.report_id]
      );
      const existing = rows[0];
      if (!existing) throw new Error('NOT_FOUND');

      const alreadyAwarded = Number(existing.points_awarded || 0);
      let pointsToCredit = 0;

      if (input.action === 'verificado') {
        // Step 1: Confirm report only — EcoPuntos are released once solved!
        const nextSuggested =
          input.points_awarded !== undefined && input.points_awarded > 0
            ? Math.round(input.points_awarded)
            : Number(existing.points_suggested || 100);
        await conn.execute(
          `UPDATE reports
           SET status = 'verificado', points_suggested = ?, admin_note = ?, verified_by = ?, verified_at = UTC_TIMESTAMP()
           WHERE id = ?`,
          [
            nextSuggested,
            input.admin_note?.trim() ||
              existing.admin_note ||
              'Reporte confirmado. En proceso de solución para liberar EcoPuntos.',
            input.actor_id,
            input.report_id,
          ]
        );
      } else if (input.action === 'resuelto') {
        // Step 2: Confirm & complete solution -> credit EcoPuntos now!
        let finalAwarded = alreadyAwarded;
        if (alreadyAwarded === 0) {
          pointsToCredit = Math.max(
            0,
            Math.round(input.points_awarded ?? Number(existing.points_suggested || 100))
          );
          finalAwarded = pointsToCredit;
        }
        await conn.execute(
          `UPDATE reports
           SET status = 'resuelto',
               points_awarded = ?,
               admin_note = COALESCE(?, admin_note),
               verified_by = COALESCE(verified_by, ?),
               verified_at = COALESCE(verified_at, UTC_TIMESTAMP()),
               resolution_photo_url = COALESCE(?, resolution_photo_url),
               resolution_note = COALESCE(?, resolution_note),
               resolved_by = ?,
               resolved_at = UTC_TIMESTAMP()
           WHERE id = ?`,
          [
            finalAwarded,
            input.admin_note?.trim() || null,
            input.actor_id,
            input.resolution_photo_url || null,
            input.resolution_note?.trim() || null,
            input.actor_id,
            input.report_id,
          ]
        );
      } else if (input.action === 'rechazado') {
        await conn.execute(
          `UPDATE reports
           SET status = 'rechazado', points_awarded = 0, admin_note = ?, verified_by = ?, verified_at = UTC_TIMESTAMP()
           WHERE id = ?`,
          [input.admin_note?.trim() || existing.admin_note || null, input.actor_id, input.report_id]
        );
      }

      if (pointsToCredit > 0) {
        await conn.execute(
          `UPDATE users
           SET ecopuntos = ecopuntos + ?, total_puntos_ganados = total_puntos_ganados + ?
           WHERE id = ?`,
          [pointsToCredit, pointsToCredit, existing.user_id]
        );
        await conn.execute(
          `INSERT INTO point_transactions (user_id, amount, type, description, reference_id)
           VALUES (?, ?, 'reporte_verificado', ?, ?)`,
          [
            existing.user_id,
            pointsToCredit,
            `Solución completada #${existing.id}: ${existing.title}`,
            existing.id,
          ]
        );
      }

      await conn.commit();
      const updated = await this.getReportById(input.report_id);
      if (!updated) throw new Error('NOT_FOUND');
      return updated;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async listRewards(includeInactive = false): Promise<RewardRecord[]> {
    const where = includeInactive ? '' : 'WHERE active = 1';
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `SELECT * FROM rewards ${where} ORDER BY points_cost ASC`
    );
    return rows.map(mapReward);
  }

  async createReward(input: CreateRewardInput): Promise<RewardRecord> {
    const [res] = await this.pool.execute<ResultSetHeader>(
      `INSERT INTO rewards (title, partner, category, description, points_cost, discount_cop, base_price_cop, stock, badge_text, is_conceptual, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        input.title.trim(),
        input.partner.trim(),
        input.category,
        input.description.trim(),
        input.points_cost,
        input.discount_cop,
        input.base_price_cop ?? null,
        input.stock,
        input.badge_text?.trim() || null,
        input.is_conceptual === false ? 0 : 1,
      ]
    );
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM rewards WHERE id = ? LIMIT 1',
      [res.insertId]
    );
    return mapReward(rows[0]);
  }

  async redeemReward(
    userId: number,
    rewardId: number
  ): Promise<{ redemption: RedemptionRecord; newBalance: number }> {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      const [userRows] = await conn.execute<RowDataPacket[]>(
        'SELECT * FROM users WHERE id = ? FOR UPDATE',
        [userId]
      );
      const user = userRows[0];
      if (!user) throw new Error('USER_NOT_FOUND');

      const [rewardRows] = await conn.execute<RowDataPacket[]>(
        'SELECT * FROM rewards WHERE id = ? AND active = 1 FOR UPDATE',
        [rewardId]
      );
      const reward = rewardRows[0];
      if (!reward) throw new Error('REWARD_NOT_FOUND');

      const cost = Number(reward.points_cost);
      const stock = Number(reward.stock);
      const balance = Number(user.ecopuntos);

      if (stock <= 0) throw new Error('OUT_OF_STOCK');
      if (balance < cost) throw new Error('INSUFFICIENT_POINTS');

      const couponCode = generateCouponCode();
      const newBalance = balance - cost;

      await conn.execute('UPDATE users SET ecopuntos = ? WHERE id = ?', [newBalance, userId]);
      await conn.execute('UPDATE rewards SET stock = stock - 1 WHERE id = ?', [rewardId]);

      const [redRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO redemptions (user_id, reward_id, points_spent, coupon_code, status)
         VALUES (?, ?, ?, ?, 'activo')`,
        [userId, rewardId, cost, couponCode]
      );

      await conn.execute(
        `INSERT INTO point_transactions (user_id, amount, type, description, reference_id)
         VALUES (?, ?, 'canje_recompensa', ?, ?)`,
        [userId, -cost, `Canje: ${reward.title} (${couponCode})`, redRes.insertId]
      );

      await conn.commit();

      const [createdRows] = await this.pool.execute<RowDataPacket[]>(
        `SELECT rd.*, u.name AS user_name, u.email AS user_email,
                rw.title AS reward_title, rw.partner AS reward_partner,
                rw.category AS reward_category, rw.discount_cop
         FROM redemptions rd
         INNER JOIN users u ON u.id = rd.user_id
         INNER JOIN rewards rw ON rw.id = rd.reward_id
         WHERE rd.id = ? LIMIT 1`,
        [redRes.insertId]
      );

      return {
        redemption: mapRedemption(createdRows[0]),
        newBalance,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async listRedemptions(filters?: { userId?: number }): Promise<RedemptionRecord[]> {
    const where = filters?.userId ? 'WHERE rd.user_id = ?' : '';
    const params = filters?.userId ? [filters.userId] : [];
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT rd.*, u.name AS user_name, u.email AS user_email,
              rw.title AS reward_title, rw.partner AS reward_partner,
              rw.category AS reward_category, rw.discount_cop
       FROM redemptions rd
       INNER JOIN users u ON u.id = rd.user_id
       INNER JOIN rewards rw ON rw.id = rd.reward_id
       ${where}
       ORDER BY rd.created_at DESC`,
      params
    );
    return rows.map(mapRedemption);
  }

  async markRedemptionUsed(redemptionId: number): Promise<RedemptionRecord> {
    await this.pool.execute(
      `UPDATE redemptions SET status = 'usado', used_at = UTC_TIMESTAMP() WHERE id = ?`,
      [redemptionId]
    );
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT rd.*, u.name AS user_name, u.email AS user_email,
              rw.title AS reward_title, rw.partner AS reward_partner,
              rw.category AS reward_category, rw.discount_cop
       FROM redemptions rd
       INNER JOIN users u ON u.id = rd.user_id
       INNER JOIN rewards rw ON rw.id = rd.reward_id
       WHERE rd.id = ? LIMIT 1`,
      [redemptionId]
    );
    if (!rows[0]) throw new Error('NOT_FOUND');
    return mapRedemption(rows[0]);
  }

  async listTransactions(userId: number): Promise<PointTransactionRecord[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM point_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 60',
      [userId]
    );
    return rows.map(mapTransaction);
  }

  async listLegacyProjects(): Promise<LegacyProjectRecord[]> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `SELECT lp.*, b.name AS block_name, b.code AS block_code
       FROM legacy_projects lp
       INNER JOIN blocks b ON b.id = lp.block_id
       ORDER BY lp.id ASC`
    );
    return rows.map(mapLegacyProject);
  }
}
