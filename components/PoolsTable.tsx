"use client";
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '@/lib/apiClient';
import { Pool, normalizePoolsResponse, normalizeHistory } from '@/lib/types';
import { formatUsd, formatPct, shortAddr, computeImpliedApy } from '@/lib/format';
import { useEffect, useRef, useState as useReactState } from 'react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

export default function PoolsTable() {
  const api = useApiClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['pools', api.defaults?.baseURL],
    queryFn: async () => {
      const res = await api.get('/pools');
      return normalizePoolsResponse(res.data);
    },
  });

  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const pools = useMemo(() => data?.pools ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    const sorted = [...pools].sort((a, b) => (b.tvlUsd ?? 0) - (a.tvlUsd ?? 0));
    if (!q) return sorted;
    return sorted.filter((p) =>
      [p.symbol, p.network, p.ibtName, p.poolAddress].some((v) => v?.toLowerCase().includes(q))
    );
  }, [pools, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (isLoading) {
    return <div className="card p-4 h-64 animate-pulse" />;
  }
  if (isError) {
    return <div className="card p-4">Failed to load pools — {String((error as any)?.message ?? '')}</div>;
  }

  return (
    <section aria-labelledby="pools">
      <div className="flex items-center justify-between mb-2">
        <h2 id="pools" className="text-lg font-semibold">Pools</h2>
        <input
          className="card px-3 py-2 text-sm bg-card/80 placeholder-white/40 w-64"
          placeholder="Search pools"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
        />
      </div>
      <div className="card overflow-hidden">
        <table className="min-w-full text-sm">
          <caption className="sr-only">Pools table</caption>
          <thead className="bg-white/5 sticky top-0">
            <tr className="text-left">
              <th className="px-3 py-2">Pool / Symbol</th>
              <th className="px-3 py-2">Underlying (iBT)</th>
              <th className="px-3 py-2">PT Price / Discount / Implied</th>
              <th className="px-3 py-2">YT Price / Base / Delta</th>
              <th className="px-3 py-2">TVL / 24h Vol</th>
              <th className="px-3 py-2">Maturity</th>
              <th className="px-3 py-2">Pool</th>
              <th className="px-3 py-2">Implied APY (7D)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {pageItems.map((p, i) => (
              <Row key={p.poolAddress ?? `${p.symbol ?? 'row'}-${i}` } pool={p} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between mt-3 text-sm">
        <span className="text-white/60">{filtered.length} results</span>
        <div className="flex items-center gap-2">
          <button className="card px-3 py-1 disabled:opacity-50" disabled={page===1} onClick={() => setPage((p) => Math.max(1, p-1))}>Prev</button>
          <span>Page {page} / {totalPages}</span>
          <button className="card px-3 py-1 disabled:opacity-50" disabled={page===totalPages} onClick={() => setPage((p) => Math.min(totalPages, p+1))}>Next</button>
        </div>
      </div>
    </section>
  );
}

function Row({ pool }: { pool: Pool }) {
  const implied = pool.impliedApyPct ?? (pool.ptPriceUsd != null ? computeImpliedApy(1, pool.ptPriceUsd, 7) ?? undefined : undefined);
  const delta = pool.baseApyPct != null && implied != null ? pool.baseApyPct - implied : undefined;
  const api = useApiClient();
  const poolAddress = (pool.poolAddress as unknown as string) || '';

  // Lazy load implied APY history when row is visible
  const ref = useRef<HTMLTableRowElement | null>(null);
  const [visible, setVisible] = useReactState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setVisible(true);
    }, { rootMargin: '200px' });
    obs.observe(node);
    return () => obs.disconnect();
  }, [setVisible]);

  const { data: history } = useQuery({
    queryKey: ['implied-apy', api.defaults?.baseURL, poolAddress],
    queryFn: async () => {
      const res = await api.get(`/implied-apy/${poolAddress}`);
      return normalizeHistory(res.data);
    },
    enabled: visible && !!poolAddress,
  });

  return (
    <tr ref={ref}>
      <td className="px-3 py-2">
        <div className="font-medium">{pool.symbol ?? '—'} <span className="text-xs text-white/60">[{pool.network}]</span></div>
      </td>
      <td className="px-3 py-2">
        <div>{pool.ibtName ?? '—'}</div>
        <div className="text-xs text-white/60">{pool.ibtAddress ? shortAddr(pool.ibtAddress) : '—'}</div>
      </td>
      <td className="px-3 py-2">
        <div className="text-white/90">{formatUsd(pool.ptPriceUsd)}</div>
        <div className="text-xs text-white/60">{formatPct(pool.ptDiscountPct)} / {formatPct(implied)}</div>
      </td>
      <td className="px-3 py-2">
        <div className="text-white/90">{formatUsd(pool.ytPriceUsd)}</div>
        <div className="text-xs text-white/60">{formatPct(pool.baseApyPct)} / Δ {formatPct(delta)}</div>
      </td>
      <td className="px-3 py-2">
        <div>{formatUsd(pool.tvlUsd)}</div>
        <div className="text-xs text-white/60">{pool.volume24hUsd != null ? formatUsd(pool.volume24hUsd) : '—'}</div>
      </td>
      <td className="px-3 py-2">
        <div className="text-white/90">{pool.maturity != null ? new Date(pool.maturity as any).toUTCString() : '—'}</div>
      </td>
      <td className="px-3 py-2">
        <code className="text-xs">{shortAddr(pool.poolAddress)}</code>
      </td>
      <td className="px-3 py-2 w-32">
        {poolAddress && history?.points?.length ? (
          <div className="h-8">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history.points.slice(-7)}>
                <Line type="monotone" dataKey="value" stroke="#6ee7ff" dot={false} strokeWidth={1} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <span className="text-white/40">—</span>
        )}
      </td>
    </tr>
  );
}


