import { LocalFallbackStore } from './local-store';
import { MySQLStore } from './mysql-store';
import type { RelevoStore } from './types';

declare global {
  // eslint-disable-next-line no-var
  var __relevoMysqlStorePromise: Promise<MySQLStore> | undefined;
  // eslint-disable-next-line no-var
  var __relevoMysqlProbeFailedAt: number | undefined;
}

const MYSQL_RETRY_COOLDOWN_MS = 15_000;

async function resolveStore(): Promise<RelevoStore> {
  const mode = (process.env.DB_MODE || 'auto').toLowerCase();

  if (mode === 'local') {
    return new LocalFallbackStore('Modo local activo en la nube (DB_MODE=local)');
  }

  if (globalThis.__relevoMysqlStorePromise) {
    return globalThis.__relevoMysqlStorePromise;
  }

  const recentlyFailed =
    mode !== 'mysql' &&
    globalThis.__relevoMysqlProbeFailedAt !== undefined &&
    Date.now() - globalThis.__relevoMysqlProbeFailedAt < MYSQL_RETRY_COOLDOWN_MS;

  if (!recentlyFailed) {
    try {
      const mysqlPromise = MySQLStore.connectAndInitialize();
      const mysqlStore = await mysqlPromise;
      globalThis.__relevoMysqlStorePromise = Promise.resolve(mysqlStore);
      globalThis.__relevoMysqlProbeFailedAt = undefined;
      return mysqlStore;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error de conexión MySQL';
      if (mode === 'mysql') {
        throw new Error(
          `No se pudo conectar a MySQL (${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || 3306}). Detalle: ${msg}`
        );
      }
      globalThis.__relevoMysqlProbeFailedAt = Date.now();
      return new LocalFallbackStore(msg);
    }
  }

  // Always instantiate fresh LocalFallbackStore so HMR updates apply immediately
  return new LocalFallbackStore('MySQL en espera en 127.0.0.1:3306');
}

export async function getStore(): Promise<RelevoStore> {
  return resolveStore();
}

export function resetStoreCache(): void {
  globalThis.__relevoMysqlStorePromise = undefined;
  globalThis.__relevoMysqlProbeFailedAt = undefined;
}
