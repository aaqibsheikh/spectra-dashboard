import { differenceInCalendarDays, parseISO } from 'date-fns';

export function formatUsd(value?: number | null): string {
  if (value == null || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

export function formatPct(value?: number | null, maxFractionDigits = 2): string {
  if (value == null || Number.isNaN(value)) return '—';
  return `${value.toFixed(maxFractionDigits)}%`;
}

export function shortAddr(addr?: string): string {
  if (!addr) return '—';
  return addr.length > 10 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;
}

export function daysTo(dateIso: string | Date): number {
  const target = typeof dateIso === 'string' ? parseISO(dateIso) : dateIso;
  const now = new Date();
  return differenceInCalendarDays(target, now);
}

export function computeImpliedApy(
  redeemValue: number,
  ptPrice: number,
  daysToMaturity: number
): number | null {
  if (!ptPrice || ptPrice <= 0 || !daysToMaturity || daysToMaturity <= 0) return null;
  try {
    const ratio = redeemValue / ptPrice;
    const exponent = 365 / daysToMaturity;
    const apy = Math.pow(ratio, exponent) - 1;
    return apy * 100;
  } catch {
    return null;
  }
}

