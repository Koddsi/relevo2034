import { cookies } from 'next/headers';
import { getStore } from './db';
import { generateSessionToken } from './crypto';
import type { SafeUser } from './types';

export { hashPassword, verifyPassword, generateCouponCode } from './crypto';

export const SESSION_COOKIE_NAME = 'relevo_session';
const SESSION_DAYS = 7;

export async function createUserSession(userId: number): Promise<string> {
  const store = await getStore();
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await store.createSession(userId, token, expiresAt);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  return token;
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const store = await getStore();
    await store.deleteSession(token);
  }
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const store = await getStore();
  return store.findSessionUser(token);
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}

export async function requireCompanyOrAdmin(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (user.role !== 'company' && user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}
