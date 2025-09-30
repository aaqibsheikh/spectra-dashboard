"use client";
import { useAppState } from '@/lib/state';
import { useApiClient } from '@/lib/apiClient';
import { useQuery } from '@tanstack/react-query';
import { normalizePortfolioResponse } from '@/lib/types';
import { formatUsd } from '@/lib/format';

export default function PortfolioPanel() {
  const { walletAddress } = useAppState();
  const api = useApiClient();

  if (!walletAddress) return null;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['portfolio', api.defaults?.baseURL, walletAddress],
    queryFn: async () => {
      const res = await api.get(`/portfolio/${walletAddress}`);
      return normalizePortfolioResponse(res.data);
    },
    enabled: !!walletAddress,
  });

  if (isLoading) return <div className="card p-4 h-40 animate-pulse" />;
  if (isError || !data) return <div className="card p-4">Failed to load portfolio</div>;

  const total = data.positions.reduce((a, p) => a + (Number(p.usdValue) || 0), 0);
  const ptExposure = data.positions.filter(p => p.assetType==='PT').reduce((a,p)=>a+(Number(p.usdValue)||0),0);
  const ytExposure = data.positions.filter(p => p.assetType==='YT').reduce((a,p)=>a+(Number(p.usdValue)||0),0);

  return (
    <section aria-labelledby="portfolio">
      <h2 id="portfolio" className="text-lg font-semibold mb-2">Portfolio</h2>
      <div className="flex gap-2 mb-3">
        <span className="card px-3 py-1 text-sm">Total {formatUsd(total)}</span>
        <span className="card px-3 py-1 text-sm">PT {formatUsd(ptExposure)}</span>
        <span className="card px-3 py-1 text-sm">YT {formatUsd(ytExposure)}</span>
      </div>
      <div className="card overflow-hidden">
        <table className="min-w-full text-sm">
          <caption className="sr-only">Portfolio positions</caption>
          <thead className="bg-white/5">
            <tr className="text-left">
              <th className="px-3 py-2">Asset</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">USD Value</th>
              <th className="px-3 py-2">Pool</th>
              <th className="px-3 py-2">Accrued Yield</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {data.positions.map((p, i) => (
              <tr key={i}>
                <td className="px-3 py-2">{p.assetType} {p.symbol ?? ''}</td>
                <td className="px-3 py-2">{p.amount}</td>
                <td className="px-3 py-2">{formatUsd(p.usdValue)}</td>
                <td className="px-3 py-2"><code className="text-xs">{p.poolAddress}</code></td>
                <td className="px-3 py-2">{formatUsd(p.accruedYieldUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

