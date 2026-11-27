import { NextResponse } from 'next/server';
import { createUserSession, verifyPassword } from '@/lib/auth';
import { getStore } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Ingresa tu correo y contraseña.' },
        { status: 400 }
      );
    }

    const store = await getStore();
    const userRecord = await store.findUserByEmail(email);
    if (!userRecord || !verifyPassword(password, userRecord.password_hash)) {
      return NextResponse.json(
        { error: 'Correo o contraseña incorrectos.' },
        { status: 401 }
      );
    }

    await createUserSession(userRecord.id);
    const safeUser = await store.findUserById(userRecord.id);

    return NextResponse.json({
      user: safeUser,
      engine: store.engine,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Error al iniciar sesión.' },
      { status: 500 }
    );
  }
}
