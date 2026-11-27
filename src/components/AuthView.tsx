'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Coins,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { PROFILE_TYPES } from '@/lib/constants';
import type { BlockRecord, ProfileType } from '@/lib/types';

interface AuthViewProps {
  defaultTab: 'login' | 'register';
  blocks: BlockRecord[];
}

const CITIZEN_PROFILES: ProfileType[] = [
  'habitante',
  'estudiante',
  'turista',
  'reciclador',
  'comerciante',
];

export function AuthView({ defaultTab, blocks }: AuthViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAccountType, setRegAccountType] = useState<'citizen' | 'company'>('citizen');
  const [regProfile, setRegProfile] = useState<ProfileType>('habitante');
  const [regBlock, setRegBlock] = useState(blocks[2]?.id || 'bloque-malecon');
  const [regPassword, setRegPassword] = useState('');

  async function submitLogin(email: string, password: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }
      const target =
        data.user?.role === 'admin'
          ? '/admin'
          : data.user?.role === 'company'
            ? '/empresa'
            : '/dashboard';
      router.push(target);
      router.refresh();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitLogin(loginEmail, loginPassword);
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone,
          account_type: regAccountType,
          profile_type: regAccountType === 'company' ? 'empresa' : regProfile,
          block_id: regBlock,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al crear tu cuenta.');
        setLoading(false);
        return;
      }
      router.push(regAccountType === 'company' ? '/empresa' : '/dashboard?welcome=1');
      router.refresh();
    } catch {
      setError('Error de conexión al registrar.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-6xl items-center justify-center px-4 py-6 sm:px-6 lg:py-10">
      <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Clean Info Column */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-[#1B6B50]" />
              Barranquilla Sede Mundial 2034
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-zinc-900 sm:text-3xl lg:text-4xl">
              El mundo llega.{' '}
              <span className="text-[#1B6B50]">El futuro se queda.</span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Reporta basura, botaderos o reciclaje con fotografía desde tu celular. Cada foto
              verificada suma <strong className="text-zinc-900">EcoPuntos</strong> canjeables en
              alojamientos, restaurantes y comercios aliados.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5">
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B50]" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900">Foto + Texto + Bloque</p>
                  <p className="text-xs text-zinc-500">
                    Sube evidencias directo desde la cámara de tu teléfono.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5">
                <Coins className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B50]" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    +50 EcoPuntos al registrarte
                  </p>
                  <p className="text-xs text-zinc-500">
                    Canjea descuentos en red RELEVO Eco (ej. $20.000 en alojamiento).
                  </p>
                </div>
              </div>
              <div className="hidden items-start gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5 sm:flex">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B50]" />
                <div>
                  <p className="text-sm font-semibold text-zinc-900">Verificación transparente</p>
                  <p className="text-xs text-zinc-500">
                    El panel Admin valida cada foto y actualiza el mapa de bloques RELEVO Maps.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 hidden border-t border-zinc-200 pt-4 text-xs text-zinc-500 lg:block">
            «Diseñamos el después antes de construir el presente.» — RELEVO 2034
          </p>
        </div>

        {/* Right Clean White Form Card */}
        <div className="surface-panel rounded-3xl p-5 sm:p-8 lg:col-span-7">
          <div className="grid grid-cols-2 rounded-xl border border-zinc-200 bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === 'login'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === 'register'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Crear cuenta Persona
            </button>
          </div>

          {error ? (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none focus:ring-2 focus:ring-[#1B6B50]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-12 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none focus:ring-2 focus:ring-[#1B6B50]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B50] text-base font-semibold text-white transition hover:bg-[#14533D] disabled:opacity-60"
              >
                {loading ? 'Ingresando...' : 'Entrar a RELEVO 2034'}
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Quick Demo Access */}
              <div className="mt-6 rounded-2xl border border-zinc-200 bg-[#F7F8F7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  Acceso rápido de demostración (1 toque)
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Prueba los 3 roles: Persona, Empresa operadora o Administrador.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('camila@relevo2034.co', 'Relevo2034!')}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left transition hover:border-[#1B6B50]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900">Persona</p>
                      <p className="truncate text-[10px] text-zinc-500">camila@relevo2034.co</p>
                    </div>
                    <User className="h-4 w-4 shrink-0 text-[#1B6B50]" />
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('empresa@relevo2034.co', 'Empresa2034!')}
                    className="flex items-center justify-between rounded-xl border border-[#CBE0D6] bg-[#EEF5F2]/60 px-3 py-2.5 text-left transition hover:border-[#1B6B50]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900">Empresa</p>
                      <p className="truncate text-[10px] text-zinc-600">empresa@relevo2034.co</p>
                    </div>
                    <Building2 className="h-4 w-4 shrink-0 text-[#1B6B50]" />
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('admin@relevo2034.co', 'Admin2034!')}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left transition hover:border-zinc-900"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-zinc-900">Admin</p>
                      <p className="truncate text-[10px] text-zinc-500">admin@relevo2034.co</p>
                    </div>
                    <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-800" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
              {/* Account Type Switch: Persona vs Empresa */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRegAccountType('citizen')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    regAccountType === 'citizen'
                      ? 'border-[#1B6B50] bg-[#EEF5F2] text-[#14533D]'
                      : 'border-zinc-200 bg-white text-zinc-600'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Cuenta Persona (+50 pts)
                </button>
                <button
                  type="button"
                  onClick={() => setRegAccountType('company')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    regAccountType === 'company'
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-white text-zinc-600'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  Cuenta Empresa aliada
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                    {regAccountType === 'company' ? 'Nombre de la empresa *' : 'Nombre completo *'}
                  </label>
                  <div className="relative">
                    {regAccountType === 'company' ? (
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    ) : (
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    )}
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={
                        regAccountType === 'company' ? 'Ej. Aseo Caribe S.A.S.' : 'Ej. Andrés Gómez'
                      }
                      className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                    Teléfono / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="300 000 0000"
                      className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  Correo electrónico *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {regAccountType === 'citizen' ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                      Tipo de perfil
                    </label>
                    <select
                      value={regProfile}
                      onChange={(e) => setRegProfile(e.target.value as ProfileType)}
                      className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
                    >
                      {CITIZEN_PROFILES.map((p) => (
                        <option key={p} value={p}>
                          {PROFILE_TYPES[p]}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                      Rol operativo
                    </label>
                    <div className="flex h-12 items-center rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-700">
                      Empresa / Operador aliado
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                    {regAccountType === 'company' ? 'Bloque sede principal' : 'Tu Bloque en Barranquilla'}
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <select
                      value={regBlock}
                      onChange={(e) => setRegBlock(e.target.value)}
                      className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-3 text-sm text-zinc-900 focus:border-[#1B6B50] focus:outline-none"
                    >
                      {blocks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.code} · {b.name.replace('Bloque ', '')}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  Contraseña (mín. 6 caracteres) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Crea una contraseña segura"
                    className="h-12 w-full rounded-xl border border-zinc-300 bg-white pl-10 pr-12 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-[#1B6B50] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1B6B50] text-base font-semibold text-white transition hover:bg-[#14533D] disabled:opacity-60"
              >
                {loading
                  ? 'Creando cuenta...'
                  : regAccountType === 'company'
                    ? 'Registrar cuenta Empresa'
                    : 'Registrarme y recibir +50 EcoPuntos'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-zinc-500">
                ¿Ya tienes cuenta?{' '}
                <Link
                  href="/login"
                  onClick={() => setTab('login')}
                  className="font-semibold text-[#1B6B50] hover:underline"
                >
                  Inicia sesión aquí
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
