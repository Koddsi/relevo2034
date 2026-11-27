'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  CheckCircle2,
  Coins,
  Gift,
  Tag,
  Ticket,
} from 'lucide-react';
import { formatCOP, REWARD_CATEGORIES } from '@/lib/constants';
import type {
  RedemptionRecord,
  RewardCategory,
  RewardRecord,
  SafeUser,
} from '@/lib/types';
import { CouponCard } from './CouponCard';

interface RewardsCatalogClientProps {
  initialUser: SafeUser | null;
  initialRewards: RewardRecord[];
  initialRedemptions: RedemptionRecord[];
}

const CATEGORIES: Array<{ id: 'all' | RewardCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'alojamiento', label: 'Alojamientos RELEVO' },
  { id: 'restaurante', label: 'Restaurantes' },
  { id: 'movilidad', label: 'Movilidad' },
  { id: 'comercio', label: 'Comercio y Cultura' },
  { id: 'impacto', label: 'Impacto Verde' },
];

export function RewardsCatalogClient({
  initialUser,
  initialRewards,
  initialRedemptions,
}: RewardsCatalogClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(initialUser);
  const [rewards, setRewards] = useState<RewardRecord[]>(initialRewards);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>(initialRedemptions);
  const [category, setCategory] = useState<'all' | RewardCategory>('all');
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [freshRedemption, setFreshRedemption] = useState<RedemptionRecord | null>(null);

  const filtered =
    category === 'all' ? rewards : rewards.filter((r) => r.category === category);

  async function handleRedeem(reward: RewardRecord) {
    if (!user) {
      router.push('/login');
      return;
    }
    setError(null);
    setFreshRedemption(null);
    setRedeemingId(reward.id);

    try {
      const res = await fetch('/api/rewards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reward_id: reward.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo realizar el canje.');
        setRedeemingId(null);
        return;
      }

      setUser((prev) => (prev ? { ...prev, ecopuntos: data.newBalance } : prev));
      setRewards((prev) =>
        prev.map((item) =>
          item.id === reward.id ? { ...item, stock: Math.max(0, item.stock - 1) } : item
        )
      );
      setRedemptions((prev) => [data.redemption, ...prev]);
      setFreshRedemption(data.redemption);
      setRedeemingId(null);
      router.refresh();
    } catch {
      setError('Error de conexión al canjear recompensa.');
      setRedeemingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:py-8">
      {/* Header Banner */}
      <div className="surface-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B50]">
              <Gift className="h-3.5 w-3.5" />
              RELEVO Eco · Catálogo de Beneficios
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-4xl">
              Canjea tus EcoPuntos
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600">
              Convierte tus fotos verificadas y entregas de reciclaje en descuentos en alojamientos
              RELEVO, gastronomía del Malecón, movilidad limpia y siembra de árboles en tu bloque.
            </p>
          </div>

          {user ? (
            <div className="shrink-0 rounded-2xl border border-zinc-200 bg-[#F7F8F7] p-4 text-left md:min-w-[230px] md:text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Tu saldo disponible
              </p>
              <p className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-[#1B6B50] md:justify-end">
                <Coins className="h-6 w-6" />
                {user.ecopuntos.toLocaleString('es-CO')}
              </p>
              <Link
                href="/reportar"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-[#1B6B50] hover:underline"
              >
                <Camera className="h-3.5 w-3.5" />
                Ganar más EcoPuntos subiendo foto
              </Link>
            </div>
          ) : (
            <Link
              href="/registro"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14533D]"
            >
              Regístrate (+50 EcoPts gratis)
            </Link>
          )}
        </div>
      </div>

      {/* Freshly redeemed coupon alert */}
      {freshRedemption ? (
        <div className="rounded-2xl border border-[#CBE0D6] bg-[#EEF5F2] p-5">
          <div className="mb-3 flex items-center gap-2 text-[#14533D]">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-display text-base font-bold text-zinc-900">
              Canje realizado con éxito. Presenta este cupón en el comercio aliado:
            </h2>
          </div>
          <div className="max-w-lg">
            <CouponCard redemption={freshRedemption} />
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`shrink-0 rounded-lg border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              category === c.id
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((reward) => {
          const catMeta = REWARD_CATEGORIES[reward.category];
          const canAfford = user ? user.ecopuntos >= reward.points_cost : false;
          const outOfStock = reward.stock <= 0;
          const finalCop =
            reward.base_price_cop !== null
              ? Math.max(0, reward.base_price_cop - reward.discount_cop)
              : null;

          return (
            <div
              key={reward.id}
              className="surface-panel flex flex-col justify-between rounded-2xl p-5 transition hover:border-zinc-300 hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catMeta.badgeClass}`}
                  >
                    {catMeta.label}
                  </span>
                  {reward.badge_text ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                      <Tag className="h-3 w-3" />
                      {reward.badge_text}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 font-display text-lg font-bold leading-snug text-zinc-900">
                  {reward.title}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-[#1B6B50]">{reward.partner}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">
                  {reward.description}
                </p>

                <div className="mt-4 rounded-xl border border-zinc-200 bg-[#F7F8F7] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500">Beneficio estimado</span>
                    <span className="font-bold text-[#1B6B50]">
                      -{formatCOP(reward.discount_cop)}
                    </span>
                  </div>
                  {reward.base_price_cop && finalCop !== null ? (
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="text-zinc-500">
                        Base: <s className="text-zinc-400">{formatCOP(reward.base_price_cop)}</s>
                      </span>
                      <span className="font-semibold text-zinc-900">
                        Queda en {formatCOP(finalCop)}
                      </span>
                    </div>
                  ) : null}
                  {reward.is_conceptual ? (
                    <p className="mt-1.5 text-[10px] text-zinc-400">
                      * Tarifa conceptual RELEVO Eco sujeta a convenios aliados
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                <div>
                  <p className="flex items-center gap-1 font-display text-xl font-bold text-zinc-900">
                    <Coins className="h-4 w-4 text-[#1B6B50]" />
                    {reward.points_cost}
                    <span className="text-xs font-normal text-zinc-500">pts</span>
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {outOfStock ? 'Agotado' : `${reward.stock} cupos disponibles`}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={
                    redeemingId === reward.id ||
                    outOfStock ||
                    (Boolean(user) && !canAfford)
                  }
                  onClick={() => handleRedeem(reward)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    !user
                      ? 'bg-[#1B6B50] text-white hover:bg-[#14533D]'
                      : outOfStock
                        ? 'cursor-not-allowed bg-zinc-100 text-zinc-400'
                        : canAfford
                          ? 'bg-[#1B6B50] text-white hover:bg-[#14533D]'
                          : 'cursor-not-allowed border border-zinc-200 bg-zinc-50 text-zinc-500'
                  }`}
                >
                  {redeemingId === reward.id
                    ? 'Canjeando...'
                    : !user
                      ? 'Entrar para canjear'
                      : outOfStock
                        ? 'Sin cupo'
                        : canAfford
                          ? 'Canjear ahora'
                          : `Faltan ${reward.points_cost - (user?.ecopuntos ?? 0)} pts`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* My Coupons Section */}
      {user ? (
        <section className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-[#1B6B50]" />
            <h2 className="font-display text-xl font-bold text-zinc-900">
              Mis cupones canjeados ({redemptions.length})
            </h2>
          </div>

          {redemptions.length === 0 ? (
            <div className="surface-panel rounded-2xl p-6 text-center text-sm text-zinc-500">
              Aún no has canjeado recompensas. Elige un beneficio arriba y genera tu primer cupón.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {redemptions.map((rd) => (
                <CouponCard key={rd.id} redemption={rd} />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
