import { NextResponse } from 'next/server';
import { createUserSession, hashPassword } from '@/lib/auth';
import { AVATAR_COLORS } from '@/lib/constants';
import { getStore } from '@/lib/db';
import type { ProfileType, UserRole } from '@/lib/types';

const ALLOWED_CITIZEN_PROFILES: ProfileType[] = [
  'habitante',
  'turista',
  'estudiante',
  'comerciante',
  'reciclador',
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = body.phone ? String(body.phone).trim() : null;
    const blockId = body.block_id ? String(body.block_id).trim() : null;
    const isCompany = body.account_type === 'company';

    const role: UserRole = isCompany ? 'company' : 'citizen';
    const profileType: ProfileType = isCompany
      ? 'empresa'
      : ALLOWED_CITIZEN_PROFILES.includes(body.profile_type)
        ? body.profile_type
        : 'habitante';

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Ingresa el nombre completo (mínimo 2 caracteres).' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Ingresa un correo electrónico válido.' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 6 caracteres.' },
        { status: 400 }
      );
    }

    const store = await getStore();
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: 'Ya existe una cuenta registrada con este correo.' },
        { status: 409 }
      );
    }

    const avatarColor = isCompany
      ? '#1E3A5F'
      : AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const user = await store.createUser({
      name,
      email,
      password_hash: hashPassword(password),
      role,
      profile_type: profileType,
      phone,
      block_id: blockId || 'bloque-malecon',
      avatar_color: avatarColor,
    });

    await createUserSession(user.id);

    return NextResponse.json(
      {
        user,
        message: isCompany
          ? 'Cuenta Empresa creada con éxito. Ya puedes confirmar y solucionar reportes.'
          : 'Cuenta creada con éxito. Recibiste +50 EcoPuntos de bienvenida.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json(
      { error: 'No se pudo completar el registro. Intenta de nuevo.' },
      { status: 500 }
    );
  }
}
