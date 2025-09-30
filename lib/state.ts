"use client";
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SupportedNetwork = 'mainnet' | 'arbitrum' | 'optimism' | 'base' | 'sonic' | 'hemi' | 'hyperevm';

type AppState = {
  network: SupportedNetwork;
  walletAddress: string;
  setNetwork: (n: SupportedNetwork) => void;
  setWalletAddress: (addr: string) => void;
};

export const useAppState = create<AppState>()(
  persist(
    (set) => ({
      network: 'mainnet',
      walletAddress: '',
      setNetwork: (network) => set({ network }),
      setWalletAddress: (walletAddress) => set({ walletAddress }),
    }),
    { name: 'spectra-monitor-state' }
  )
);

