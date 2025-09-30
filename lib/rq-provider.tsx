"use client";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useState } from 'react';

export function ReactQueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchInterval: 10_000,
        staleTime: 15_000,
        retry: (failureCount, error: any) => {
          const status = error?.response?.status;
          if (status && status >= 400 && status < 500 && status !== 429) return false;
          return failureCount < 3;
        },
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      },
    },
  }));

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

