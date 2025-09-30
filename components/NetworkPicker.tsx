"use client";
import { useAppState, SupportedNetwork } from '@/lib/state';
import { useEffect, useState } from 'react';

const networks: SupportedNetwork[] = ['mainnet', 'arbitrum', 'optimism', 'base', 'sonic', 'hemi', 'hyperevm'];

export default function NetworkPicker() {
  const { network, setNetwork, walletAddress, setWalletAddress } = useAppState();
  const [addr, setAddr] = useState(walletAddress);

  useEffect(() => setAddr(walletAddress), [walletAddress]);

  return (
    <div className="flex gap-2 items-center">
      <select
        className="card px-3 py-2 text-sm bg-card/80"
        value={network}
        onChange={(e) => setNetwork(e.target.value as SupportedNetwork)}
      >
        {networks.map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
      <input
        className="card px-3 py-2 text-sm w-72 bg-card/80 placeholder-white/40"
        placeholder="0x... wallet address"
        value={addr}
        onChange={(e) => setAddr(e.target.value)}
        onBlur={() => setWalletAddress(addr.trim())}
      />
    </div>
  );
}

