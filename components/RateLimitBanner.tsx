"use client";
import { useEffect } from 'react';
import { useErrorState } from '@/lib/error-state';

export default function RateLimitBanner() {
  const { lastHttpStatus, setLastHttpStatus } = useErrorState();
  useEffect(() => {
    if (!lastHttpStatus) return;
    const t = setTimeout(() => setLastHttpStatus(null), 5000);
    return () => clearTimeout(t);
  }, [lastHttpStatus, setLastHttpStatus]);
  if (lastHttpStatus !== 429 && !(lastHttpStatus && lastHttpStatus >= 500)) return null;
  return (
    <div role="status" className="mb-4 card px-4 py-2 text-sm border border-yellow-400/40 text-yellow-200">
      Rate-limited; auto-retrying…
    </div>
  );
}

