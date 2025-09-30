"use client";
import axios from 'axios';
import { useAppState } from './state';
import { useErrorState, setLastHttpStatus } from './error-state';
import { NEXT_PUBLIC_SPECTRA_CLIENT_ID, NEXT_PUBLIC_SPECTRA_SOURCE } from './env';

export type HttpClient = ReturnType<typeof createApiClient>;

export function createApiClient(network: string) {
  // Use internal proxy to avoid CORS and attach headers server-side
  const baseURL = `/api/spectra/${network}`;
  const client = axios.create({ baseURL });

  client.interceptors.request.use((config) => {
    const source = NEXT_PUBLIC_SPECTRA_SOURCE;
    config.headers = config.headers ?? {};
    // No x-client-id header from browser to avoid CORS; proxy adds it
    config.params = { ...(config.params || {}), source: source ?? '' };
    return config;
  });

  client.interceptors.response.use(
    (resp) => resp,
    (err) => {
      const status = err?.response?.status as number | undefined;
      if (status && (status === 429 || status >= 500)) {
        try { setLastHttpStatus(status); } catch {}
      }
      return Promise.reject(err);
    }
  );

  return client;
}

export function useApiClient() {
  const { network } = useAppState();
  return createApiClient(network);
}

