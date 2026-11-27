import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  Camera,
  Coins,
  Compass,
  Gift,
  Leaf,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { HEAT_LEVEL_META, PROFILE_TYPES } from '@/lib/constants';
import { LandingInteractive } from '@/components/LandingInteractive';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, store] = await Promise.all([getCurrentUser(), getStore()]);
  const overview = await store.getPublicOverview();

  const components = [
    {
      title: 'Barranquilla Limpia',
      desc: 'Reporta con foto y texto acumulaciones de basura, botaderos, arroyos o alcantarillas obstruidas desde tu celular.',
      href: '/reportar',
      icon: Camera,
      tag: 'Foto + Texto',
    },
    {
      title: 'RELEVO Maps',
      desc: 'Mapa territorial por bloques (BQ-01 a BQ-08) que prioriza puntos críticos con escala Verde a Rojo.',
      href: '/mapa',
      icon: MapPin,
      tag: '8 Bloques',
    },
    {
      title: 'RELEVO Eco',
      desc: 'Cada fotografía verificada por el administrador otorga EcoPuntos canjeables en alojamientos y comercios aliados.',
      href: '/canjear',
      icon: Gift,
      tag: 'EcoPuntos',
    },
    {
      title: 'Brújula de Legado',
      desc: 'Evalúa inversiones 2034 con 5 criterios ponderados antes de construir para asegurar utilidad permanente en 2035.',
      href: '/legado',
      icon: Compass,
      tag: '30/25/20/15/10%',
    },
    {
      title: 'RELEVO Legado',
      desc: 'Infraestructura de doble vida: alojamientos modulares → residencias estudiantiles; fan zones → parques comunitarios.',
      href: '/legado',
      icon: Building2,
      tag: '2034 → 2035',
    },
  ];

  const topBlocks = [...overview.blocks]
    .sort((a, b) => b.severity_index - a.severity_index)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:space-y-14 lg:py-10">
      {/* HERO SECTION — Clean Swiss Editorial White */}
      <section className="surface-panel rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-semibold text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-[#1B6B50]" />
              QUIJAM City Challenge · Barranquilla 2034
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-[54px]">
              El mundo llega.{' '}
              <span className="text-[#1B6B50]">El futuro se queda.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base lg:text-lg">
              Planificación inversa del legado urbano para Barranquilla. Sube fotos de puntos de
              basura o entregas de reciclaje, acumula{' '}
              <strong className="font-semibold text-zinc-900">EcoPuntos</strong> al ser verificados
              y canjéalos en comercios y alojamientos aliados mientras mapeamos cada bloque de la
              ciudad.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={user ? '/reportar' : '/registro'}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1B6B50] px-6 text-sm font-semibold text-white transition hover:bg-[#14533D] sm:text-base"
              >
                <Camera className="h-4 w-4" />
                {user ? 'Registrar foto y ganar EcoPuntos' : 'Registrarme y ganar +50 EcoPts'}
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/canjear"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 sm:text-base"
              >
                <Gift className="h-4 w-4 text-[#1B6B50]" />
                Ver recompensas
              </Link>

              {user?.role === 'admin' ? (
                <Link
                  href="/admin"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Dashboard Admin
                </Link>
              ) : !user ? (
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                  Acceso Admin / Login
                </Link>
              ) : null}
            </div>

            <p className="mt-6 border-l-2 border-[#1B6B50] pl-3 text-xs text-zinc-500">
              «¿De qué sirve construir más si no vivimos mejor? Diseñamos el después antes de
              construir el presente.»
            </p>
          </div>

          {/* Live Telemetry Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 bg-[#F7F8F7] p-5">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Pulso en vivo · RELEVO 2034
                  </p>
                  <p className="font-display text-sm font-bold text-zinc-900">
                    Datos ciudadanos verificados
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE0D6] bg-[#EEF5F2] px-2.5 py-1 text-[11px] font-semibold text-[#14533D]">
                  <span className="h-2 w-2 rounded-full bg-[#1B6B50]" />
                  En línea
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Camera className="h-3.5 w-3.5 text-[#1B6B50]" />
                    Reportes foto
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-zinc-900">
                    {overview.totalReports}
                  </p>
                  <p className="text-[11px] font-medium text-[#1B6B50]">
                    {overview.verifiedReports} verificados
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Coins className="h-3.5 w-3.5 text-amber-600" />
                    EcoPuntos
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-zinc-900">
                    {overview.totalEcoPuntos.toLocaleString('es-CO')}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {overview.totalRedemptions} canjes hechos
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Users className="h-3.5 w-3.5 text-zinc-600" />
                    Ciudadanos
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-zinc-900">
                    {overview.totalCitizens}
                  </p>
                  <p className="text-[11px] text-zinc-500">Red activa</p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <Leaf className="h-3.5 w-3.5 text-[#1B6B50]" />
                    Residuos mapeados
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-zinc-900">
                    {overview.totalKg}{' '}
                    <span className="text-sm font-normal text-zinc-500">kg</span>
                  </p>
                  <p className="text-[11px] text-zinc-500">En 8 bloques</p>
                </div>
              </div>

              {/* Context benchmark: Sudamericana 2026 */}
              <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Antecedente: Final Sudamericana 2026 (Referencia)
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="font-display text-base font-bold text-zinc-900">100%</p>
                    <p className="text-[10px] text-zinc-500">Ocupación hotelera</p>
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-[#1B6B50]">US$60M</p>
                    <p className="text-[10px] text-zinc-500">Impacto est.</p>
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-zinc-900">19 países</p>
                    <p className="text-[10px] text-zinc-500">Un solo partido</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 ECOSYSTEM COMPONENTS */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
              Arquitectura RELEVO 2034
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
              Cinco componentes integrados en una plataforma
            </h2>
          </div>
          <Link
            href="/mapa"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B6B50] hover:text-[#14533D]"
          >
            Ver mapa interactivo de bloques <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {components.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.title}
                href={c.href}
                className="surface-panel group flex flex-col justify-between rounded-2xl p-5 transition hover:border-zinc-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-[#1B6B50]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                      {c.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-zinc-900 group-hover:text-[#1B6B50]">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">{c.desc}</p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#1B6B50]">
                  Abrir módulo{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE 5 DIMENSIONS + ECOPUNTOS CALCULATOR */}
      <LandingInteractive />

      {/* BLOCKS SNAPSHOT + CITIZEN LEADERBOARD */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-panel rounded-2xl p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Alertas por Bloque · Barranquilla
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-zinc-900">
                Bloques con mayor atención ambiental
              </h2>
            </div>
            <Link
              href="/mapa"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Ver los 8 bloques
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {topBlocks.map((b) => {
              const heat = HEAT_LEVEL_META[b.heat_level];
              return (
                <div
                  key={b.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {b.code}
                      </span>
                      <h3 className="font-display text-sm font-bold text-zinc-900">{b.name}</h3>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${heat.bgClass} ${heat.borderClass} ${heat.textClass}`}
                      >
                        {heat.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{b.neighborhoods}</p>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div>
                      <p className="font-display text-lg font-bold text-zinc-900">
                        {b.waste_reports}
                      </p>
                      <p className="text-[11px] text-zinc-500">Incidentes</p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-[#1B6B50]">
                        {b.total_kg} kg
                      </p>
                      <p className="text-[11px] text-zinc-500">Reportados</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
            <Award className="h-4 w-4" />
            Ranking Ciudadano
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-zinc-900">
            Top Eco-Guardianes 2034
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Personas con mayor aporte verificado en Barranquilla Limpia y RELEVO Eco.
          </p>

          <div className="mt-4 space-y-2.5">
            {overview.leaderboard.slice(0, 5).map((entry, idx) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F7F8F7] px-3.5 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold ${
                      idx === 0
                        ? 'bg-[#1B6B50] text-white'
                        : 'border border-zinc-300 bg-white text-zinc-700'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">{entry.name}</p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {PROFILE_TYPES[entry.profile_type]} · {entry.verified_reports} verificados
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-sm font-bold text-[#1B6B50]">
                    {entry.total_puntos_ganados} pts
                  </p>
                  <p className="text-[10px] text-zinc-500">{entry.total_kg} kg</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href={user ? '/reportar' : '/registro'}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            <TrendingUp className="h-4 w-4 text-[#1B6B50]" />
            Subir en el ranking reportando hoy
          </Link>
        </div>
      </section>
    </div>
  );
}
