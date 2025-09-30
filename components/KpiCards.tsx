"use client";
import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '@/lib/apiClient';
import { normalizePoolsResponse } from '@/lib/types';
import { formatUsd, formatPct, daysTo, computeImpliedApy } from '@/lib/format';

export default function KpiCards() {
  const api = useApiClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['pools', api.defaults?.baseURL],
    queryFn: async () => {
      const res = await api.get('/pools');
      return normalizePoolsResponse(res.data);
    },
  });

  const shimmer = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card h-24 animate-pulse" />
      ))}
    </div>
  );

  if (isLoading) return shimmer;
  if (isError || !data) return (
    <div className="card p-4 text-white/70">Failed to load KPIs — {String((error as any)?.message ?? '')}</div>
  );

  const pools = data.pools;
  const totalTvl = pools.reduce((acc, p) => acc + (p.tvlUsd ?? 0), 0);
  const now = new Date();
  const next7 = pools.filter((p) => {
    if (p.maturity == null) return false;
    const d = new Date(p.maturity as any);
    const days = Math.max(0, Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    return days >= 0 && days <= 7;
  }).length;

  const weightedImplied = (() => {
    let tvlSum = 0;
    let weighted = 0;
    for (const p of pools) {
      const tvl = p.tvlUsd ?? 0;
      if (tvl <= 0) continue;
      let implied = p.impliedApyPct;
      if (implied == null && p.ptPriceUsd != null) {
        if (p.maturity == null) continue;
        const days = daysTo(p.maturity as string);
        implied = computeImpliedApy(1, p.ptPriceUsd, Math.max(1, days)) ?? undefined;
      }
      if (implied == null) continue;
      weighted += implied * tvl;
      tvlSum += tvl;
    }
    return tvlSum > 0 ? weighted / tvlSum : null;
  })();

  const cards = [
    { label: 'Total TVL', value: formatUsd(totalTvl) },
    { label: 'Avg Implied APY', value: formatPct(weightedImplied) },
    { label: 'Pools', value: String(pools.length) },
    { label: 'Next 7-Day Maturities', value: String(next7) },
  ];

  return (
    <section aria-labelledby="kpis">
      <h2 id="kpis" className="sr-only">KPIs</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <div className="text-sm text-white/60">{c.label}</div>
            <div className="mt-2 text-2xl font-semibold">{c.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

