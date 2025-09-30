import { z } from 'zod';

// Lenient common types
export const Address = z.string().startsWith('0x').min(10).optional();

// Pools (lenient, allow extra keys)
export const PoolSchema = z
  .object({
    poolAddress: Address,
    symbol: z.string().optional(),
    network: z.string().optional(),
    ibtAddress: Address,
    ibtName: z.string().optional(),
    ptPriceUsd: z.number().optional(),
    ytPriceUsd: z.number().optional(),
    ptDiscountPct: z.number().optional(),
    impliedApyPct: z.number().optional(),
    baseApyPct: z.number().optional(),
    tvlUsd: z.number().optional(),
    volume24hUsd: z.number().optional(),
    maturity: z.union([z.string(), z.number()]).optional(),
  })
  .passthrough();

export const PoolsResponseSchemaFlexible = z.union([
  z.object({ pools: z.array(PoolSchema) }),
  z.array(PoolSchema),
  z.object({ data: z.array(PoolSchema) }),
]);
export type Pool = z.infer<typeof PoolSchema>;

// Portfolio (lenient)
export const PositionSchema = z
  .object({
    assetType: z.union([z.enum(['PT', 'YT']), z.string()]).optional(),
    amount: z.number().optional(),
    usdValue: z.number().optional(),
    poolAddress: Address,
    symbol: z.string().optional(),
    accruedYieldUsd: z.number().optional(),
  })
  .passthrough();

export const PortfolioResponseSchemaFlexible = z.union([
  z.object({ positions: z.array(PositionSchema) }),
  z.array(PositionSchema),
  z.object({ data: z.array(PositionSchema) }),
]);
export type Position = z.infer<typeof PositionSchema>;

// Histories (lenient)
export const HistoryPointSchemaFlexible = z
  .object({
    // accept multiple shapes: {timestamp,value} or {time,apy} or {t,v}
    timestamp: z.number().optional(),
    value: z.number().optional(),
    time: z.number().optional(),
    apy: z.number().optional(),
    t: z.number().optional(),
    v: z.number().optional(),
  })
  .passthrough();

export const HistoryFlexibleSchema = z.union([
  z.object({ points: z.array(HistoryPointSchemaFlexible) }),
  z.array(HistoryPointSchemaFlexible),
  z.object({ data: z.array(HistoryPointSchemaFlexible) }),
  z.object({ history: z.array(HistoryPointSchemaFlexible) }),
  z.object({ samples: z.array(HistoryPointSchemaFlexible) }),
]);

export type HistoryPoint = { timestamp: number; value: number };

// Normalizers to strict shapes used by UI
export function normalizePoolsResponse(data: unknown): { pools: Pool[] } {
  const parsed = PoolsResponseSchemaFlexible.safeParse(data);
  if (!parsed.success) throw new Error('Invalid pools response');
  const rawArr: any[] = Array.isArray(parsed.data)
    ? (parsed.data as any[])
    : 'pools' in (parsed.data as any)
    ? ((parsed.data as any).pools as any[])
    : ((parsed.data as any).data as any[]);

  const pools: Pool[] = rawArr.map((item: any) => {
    const firstPool = Array.isArray(item.pools) && item.pools.length > 0 ? item.pools[0] : undefined;
    const ibt = item.ibt ?? {};
    const maturityIso = normalizeMaturity(item.maturity);
    const ptUnderlying = firstPool?.ptPrice?.underlying as number | undefined;
    const ptPriceUsd = firstPool?.ptPrice?.usd as number | undefined;
    const ytPriceUsd = firstPool?.ytPrice?.usd as number | undefined;
    const redeemUnderlying = item.maturityValue?.underlying as number | undefined;
    let ptDiscountPct: number | undefined = undefined;
    if (typeof ptUnderlying === 'number' && ptUnderlying > 0 && typeof redeemUnderlying === 'number' && redeemUnderlying > 0) {
      ptDiscountPct = (1 - ptUnderlying / redeemUnderlying) * 100;
    } else if (typeof ptUnderlying === 'number') {
      ptDiscountPct = (1 - ptUnderlying) * 100;
    }

    const baseApy = ibt?.apr?.details?.base ?? ibt?.apr?.total;

    // Map chainId to network name
    const getNetworkName = (chainId: number | undefined): string | undefined => {
      if (!chainId) return undefined;
      const networkMap: Record<number, string> = {
        1: 'mainnet',
        8453: 'base',
        42161: 'arbitrum',
        10: 'optimism',
        137: 'polygon',
        56: 'bsc',
      };
      return networkMap[chainId] ?? `chain-${chainId}`;
    };

    const mapped: Pool = {
      poolAddress: (firstPool?.address as string) ?? (item.address as string),
      symbol: item.symbol as string | undefined,
      network: getNetworkName(item.chainId),
      ibtAddress: ibt?.address as string | undefined,
      ibtName: (ibt?.name as string) ?? (ibt?.symbol as string) ?? undefined,
      ptPriceUsd: typeof ptPriceUsd === 'number' ? ptPriceUsd : undefined,
      ytPriceUsd: typeof ytPriceUsd === 'number' ? ytPriceUsd : undefined,
      ptDiscountPct: typeof ptDiscountPct === 'number' ? ptDiscountPct : undefined,
      impliedApyPct: typeof firstPool?.impliedApy === 'number' ? firstPool.impliedApy : undefined,
      baseApyPct: typeof baseApy === 'number' ? baseApy : undefined,
      tvlUsd: typeof item?.tvl?.usd === 'number' ? item.tvl.usd : undefined,
      volume24hUsd: undefined,
      maturity: maturityIso ?? undefined,
    } as any;
    return mapped;
  });
  return { pools };
}

function normalizeMaturity(m: unknown): string | undefined {
  if (typeof m === 'string') return m;
  if (typeof m === 'number') {
    const ms = m < 10_000_000_000 ? m * 1000 : m;
    return new Date(ms).toISOString();
  }
  return undefined;
}

export function normalizePortfolioResponse(data: unknown): { positions: Position[] } {
  const parsed = PortfolioResponseSchemaFlexible.safeParse(data);
  if (!parsed.success) throw new Error('Invalid portfolio response');
  const raw = Array.isArray(parsed.data)
    ? parsed.data
    : 'positions' in parsed.data
    ? (parsed.data as any).positions
    : (parsed.data as any).data;
  return { positions: raw as Position[] };
}

export function normalizeHistory(data: unknown): { points: HistoryPoint[] } {
  const parsed = HistoryFlexibleSchema.safeParse(data);
  if (!parsed.success) throw new Error('Invalid history response');
  const arr: any[] = Array.isArray(parsed.data)
    ? parsed.data
    : 'points' in parsed.data
    ? (parsed.data as any).points
    : 'data' in parsed.data
    ? (parsed.data as any).data
    : 'history' in parsed.data
    ? (parsed.data as any).history
    : (parsed.data as any).samples;
  const points = arr
    .map((p) => {
      const t = p.timestamp ?? p.time ?? p.t ?? p.ts ?? p.date;
      const v = p.value ?? p.apy ?? p.v ?? p.impliedApy ?? p.baseApy;
      if (typeof t !== 'number' || typeof v !== 'number') return null;
      return { timestamp: t, value: v } as HistoryPoint;
    })
    .filter(Boolean) as HistoryPoint[];
  points.sort((a, b) => a.timestamp - b.timestamp);
  return { points };
}


