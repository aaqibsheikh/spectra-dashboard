"use client";
import NetworkPicker from '@/components/NetworkPicker';
import KpiCards from '@/components/KpiCards';
import PoolsTable from '@/components/PoolsTable';
import MaturityTimeline from '@/components/MaturityTimeline';
import PortfolioPanel from '@/components/PortfolioPanel';

export const dynamic = 'force-dynamic';

export default function Page() {
  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Spectra Monitor</h1>
          <p className="text-white/60">Yields and portfolios across supported networks</p>
        </div>
        <NetworkPicker />
      </header>

      <KpiCards />
      <PoolsTable />
      <MaturityTimeline />
      <PortfolioPanel />
    </main>
  );
}

