'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Camera,
  Coins,
  Compass,
  Gift,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { SafeUser } from '@/lib/types';

interface NavbarProps {
  initialUser: SafeUser | null;
  engine: 'mysql' | 'local-fallback';
}

export function Navbar({ initialUser, engine }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(initialUser);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.user !== undefined) {
          setUser(data.user);
        }
      } catch {
        // ignore
      }
    };
    sync();
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setMobileMenuOpen(false);
    router.push('/login');
    router.refresh();
  }

  const navLinks = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/reportar', label: 'Reportar', icon: Camera },
    { href: '/canjear', label: 'Canjear', icon: Gift },
    { href: '/mapa', label: 'Mapa', icon: MapPin },
    { href: '/legado', label: 'Legado 2035', icon: Compass },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B6B50] text-white">
              <span className="font-display text-sm font-bold tracking-tight">R34</span>
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-zinc-900 sm:text-lg">
                  RELEVO <span className="text-[#1B6B50]">2034</span>
                </span>
                <span
                  title={engine === 'mysql' ? 'Conectado a MySQL' : 'Modo local'}
                  className="hidden sm:inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500"
                >
                  {engine === 'mysql' ? 'MySQL' : 'Local'}
                </span>
              </div>
              <p className="hidden text-[11px] text-zinc-500 sm:block">
                Barranquilla Limpia · EcoPuntos
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-[#EEF5F2] text-[#14533D]'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {user?.role === 'company' || user?.role === 'admin' ? (
              <Link
                href="/empresa"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive('/empresa')
                    ? 'bg-[#EEF5F2] text-[#14533D]'
                    : 'text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <Building2 className="h-4 w-4 text-[#1B6B50]" />
                Empresa
              </Link>
            ) : null}
            {user?.role === 'admin' ? (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive('/admin')
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-800 hover:bg-zinc-100'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-[#1B6B50]" />
                Admin
              </Link>
            ) : null}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'citizen' ? (
                  <Link
                    href="/canjear"
                    className="flex items-center gap-1.5 rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-3 py-1.5 text-xs font-semibold text-[#14533D] transition hover:bg-[#E1EFE9] sm:text-sm"
                  >
                    <Coins className="h-3.5 w-3.5 text-[#1B6B50]" />
                    <span>{user.ecopuntos.toLocaleString('es-CO')}</span>
                    <span className="hidden text-[11px] font-normal text-[#1B6B50] sm:inline">
                      EcoPts
                    </span>
                  </Link>
                ) : null}

                <Link
                  href={
                    user.role === 'admin'
                      ? '/admin'
                      : user.role === 'company'
                        ? '/empresa'
                        : '/dashboard'
                  }
                  className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 sm:flex"
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: user.avatar_color }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="hidden rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 md:inline-flex"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="rounded-lg bg-[#1B6B50] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#14533D] sm:text-sm"
                >
                  Registrarse
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menú"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen ? (
          <div className="border-t border-zinc-200 bg-white px-4 pb-5 pt-3 md:hidden">
            {user ? (
              <div className="mb-3 flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full font-bold text-white"
                    style={{ backgroundColor: user.avatar_color }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{user.name}</p>
                    <p className="text-xs text-zinc-500">
                      {user.role === 'admin'
                        ? 'Administrador'
                        : user.role === 'company'
                          ? 'Empresa operadora'
                          : `${user.ecopuntos} EcoPuntos`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Salir
                </button>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                      isActive(item.href)
                        ? 'border-[#C5DDD2] bg-[#EEF5F2] text-[#14533D]'
                        : 'border-zinc-200 bg-white text-zinc-700'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#1B6B50]" />
                    {item.label}
                  </Link>
                );
              })}
              {user ? (
                <Link
                  href={
                    user.role === 'admin'
                      ? '/admin'
                      : user.role === 'company'
                        ? '/empresa'
                        : '/dashboard'
                  }
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-zinc-900 bg-zinc-900 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  {user.role === 'admin' ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : user.role === 'company' ? (
                    <Building2 className="h-4 w-4" />
                  ) : (
                    <LayoutDashboard className="h-4 w-4" />
                  )}
                  {user.role === 'admin'
                    ? 'Panel Admin'
                    : user.role === 'company'
                      ? 'Portal Empresa'
                      : 'Mi Panel'}
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#1B6B50] bg-[#1B6B50] px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        ) : null}
      </header>

      {/* Clean Light Mobile Bottom Bar */}
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center px-1 pb-[env(safe-area-inset-bottom)] pt-1.5">
          <Link
            href="/"
            className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium ${
              isActive('/') ? 'text-[#1B6B50]' : 'text-zinc-500'
            }`}
          >
            <Home className="h-5 w-5" />
            Inicio
          </Link>

          <Link
            href="/mapa"
            className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium ${
              isActive('/mapa') ? 'text-[#1B6B50]' : 'text-zinc-500'
            }`}
          >
            <MapPin className="h-5 w-5" />
            Bloques
          </Link>

          <Link href="/reportar" className="flex flex-col items-center -mt-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B6B50] text-white shadow-sm ring-4 ring-white">
              <Camera className="h-5 w-5" />
            </span>
            <span className="mt-1 text-[11px] font-semibold text-zinc-900">Reportar</span>
          </Link>

          <Link
            href="/canjear"
            className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium ${
              isActive('/canjear') ? 'text-[#1B6B50]' : 'text-zinc-500'
            }`}
          >
            <Gift className="h-5 w-5" />
            Canjear
          </Link>

          <Link
            href={
              user
                ? user.role === 'admin'
                  ? '/admin'
                  : user.role === 'company'
                    ? '/empresa'
                    : '/dashboard'
                : '/login'
            }
            className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium ${
              isActive('/dashboard') ||
              isActive('/admin') ||
              isActive('/empresa') ||
              isActive('/login')
                ? 'text-[#1B6B50]'
                : 'text-zinc-500'
            }`}
          >
            {user?.role === 'admin' ? (
              <ShieldCheck className="h-5 w-5" />
            ) : user?.role === 'company' ? (
              <Building2 className="h-5 w-5" />
            ) : (
              <UserIcon className="h-5 w-5" />
            )}
            {user
              ? user.role === 'admin'
                ? 'Admin'
                : user.role === 'company'
                  ? 'Empresa'
                  : 'Perfil'
              : 'Entrar'}
          </Link>
        </div>
      </nav>
    </>
  );
}
