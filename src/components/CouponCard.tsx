'use client';

import { useState } from 'react';
import { Check, Copy, Ticket } from 'lucide-react';
import { formatCOP } from '@/lib/constants';
import type { RedemptionRecord } from '@/lib/types';

function MiniQrMatrix({ code }: { code: string }) {
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let idx = 0; idx < 49; idx++) {
    const r = Math.floor(idx / 7);
    const c = idx % 7;
    const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
    if (isCorner) {
      cells.push(true);
    } else {
      const bit = ((hash >>> (idx % 24)) ^ (idx * 7)) & 1;
      cells.push(bit === 1);
    }
  }

  return (
    <div
      className="grid h-16 w-16 shrink-0 grid-cols-7 gap-0.5 rounded-lg border border-zinc-200 bg-white p-1.5"
      aria-label={`Código visual ${code}`}
    >
      {cells.map((filled, i) => (
        <span
          key={i}
          className={filled ? 'rounded-[1px] bg-zinc-900' : 'bg-transparent'}
        />
      ))}
    </div>
  );
}

export function CouponCard({ redemption }: { redemption: RedemptionRecord }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(redemption.coupon_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // noop
    }
  }

  const isUsed = redemption.status === 'usado';

  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        isUsed
          ? 'border-zinc-200 bg-zinc-50 opacity-75'
          : 'border-zinc-200 bg-white shadow-xs'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <MiniQrMatrix code={redemption.coupon_code} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isUsed
                  ? 'border-zinc-200 bg-zinc-100 text-zinc-600'
                  : 'border-[#C5DDD2] bg-[#EEF5F2] text-[#14533D]'
              }`}
            >
              <Ticket className="h-3 w-3" />
              {isUsed ? 'Canjeado en comercio' : 'Cupón activo'}
            </span>
            <span className="text-xs font-semibold text-zinc-600">
              -{redemption.points_spent} EcoPts
            </span>
          </div>

          <h4 className="mt-1.5 font-display text-sm font-bold text-zinc-900">
            {redemption.reward_title || `Recompensa #${redemption.reward_id}`}
          </h4>
          <p className="text-xs text-zinc-500">{redemption.reward_partner}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Código del cupón
              </p>
              <p className="font-mono text-sm font-bold tracking-wider text-zinc-900">
                {redemption.coupon_code}
              </p>
            </div>
            <button
              onClick={copyCode}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#1B6B50]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          {redemption.discount_cop ? (
            <p className="mt-2 text-[11px] text-zinc-500">
              Beneficio estimado:{' '}
              <span className="font-semibold text-[#1B6B50]">
                {formatCOP(redemption.discount_cop)}
              </span>{' '}
              (tarifa conceptual RELEVO Eco)
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
