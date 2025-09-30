"use client";
import { missingRequiredEnv } from '@/lib/env';

export default function EnvWarning() {
  const missing = missingRequiredEnv();
  if (!missing.length) return null;
  return (
    <div className="mb-4 card px-4 py-2 text-sm border border-red-500/40 text-red-200">
      Missing environment variables: {missing.join(', ')}
    </div>
  );
}

