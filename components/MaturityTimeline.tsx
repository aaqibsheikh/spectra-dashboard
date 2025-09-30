"use client";
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '@/lib/apiClient';
import { normalizePoolsResponse } from '@/lib/types';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { addDays, format, startOfDay } from 'date-fns';

export default function MaturityTimeline() {
  const api = useApiClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['pools', api.defaults?.baseURL],
    queryFn: async () => {
      const res = await api.get('/pools');
      return normalizePoolsResponse(res.data);
    },
  });

  if (isLoading) return <div className="card p-4 h-48 animate-pulse" />;
  if (isError || !data) return <div className="card p-4">Failed to load timeline</div>;

  const start = startOfDay(new Date());
  const days = Array.from({ length: 30 }).map((_, i) => startOfDay(addDays(start, i)));
  const buckets = days.map((d) => ({ date: format(d, 'MM-dd'), count: 0 }));

  for (const p of data.pools) {
    if (p.maturity == null) continue;
    const d = startOfDay(new Date(p.maturity as any));
    const idx = days.findIndex((x) => x.getTime() === d.getTime());
    if (idx >= 0 && idx < buckets.length) buckets[idx].count += 1;
  }

  return (
    <section aria-labelledby="timeline">
      <h2 id="timeline" className="text-lg font-semibold mb-2">Maturity Timeline (30d)</h2>
      <div className="card p-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={buckets} margin={{ left: 8, right: 8 }}>
            <XAxis dataKey="date" tick={{ fill: 'white', fontSize: 12 }} interval={4} />
            <YAxis tick={{ fill: 'white', fontSize: 12 }} allowDecimals={false} />
            <Tooltip contentStyle={{ background: '#0e1422', border: '1px solid rgba(255,255,255,0.1)' }} labelStyle={{ color: 'white' }} />
            <Area dataKey="count" stroke="#6ee7ff" fill="#6ee7ff" fillOpacity={0.25} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

