import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import crypto from 'crypto';

// Simple .env.local loader without extra dependency
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(process.cwd(), '.env.local'));
loadEnvFile(path.join(process.cwd(), '.env'));

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'relevo2034';

  console.log(`\n[RELEVO 2034] Conectando a MySQL en ${host}:${port} (usuario: ${user})...`);

  let conn;
  try {
    conn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
      connectTimeout: 5000,
    });
  } catch (err) {
    console.error('\n[ERROR] No se pudo conectar a MySQL.');
    console.error('Detalle:', err.message);
    console.error('\nAsegúrate de:');
    console.error('  1. Tener MySQL / MariaDB encendido (XAMPP, Laragon, MySQL Server o Docker).');
    console.error('  2. Revisar DB_HOST, DB_PORT, DB_USER y DB_PASSWORD en .env.local');
    process.exit(1);
  }

  try {
    const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8').replace(/relevo2034/g, database);
    await conn.query(schemaSql);
    console.log(`[OK] Base de datos "${database}" y tablas creadas/verificadas correctamente.`);

    const [rows] = await conn.query('SELECT COUNT(*) AS cnt FROM blocks');
    if (Number(rows[0].cnt) === 0) {
      console.log('[INFO] La base de datos está lista. Al iniciar "npm run dev", la aplicación cargará automáticamente los datos semilla (bloques, cuentas demo, reportes y recompensas) en MySQL.');
    } else {
      console.log(`[OK] Bloques existentes encontrados: ${rows[0].cnt}.`);
    }

    // Ensure demo admin exists if table is empty
    const [uRows] = await conn.query('SELECT COUNT(*) AS cnt FROM users');
    if (Number(uRows[0].cnt) === 0) {
      const adminHash = hashPassword('Admin2034!');
      console.log('[INFO] Admin listo para sembrarse automáticamente (admin@relevo2034.co / Admin2034!).', adminHash.slice(0, 8));
    }

    console.log('\n[LISTO] MySQL configurado para RELEVO 2034.\n');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
