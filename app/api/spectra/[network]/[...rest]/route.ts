import { NextRequest } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { network: string; rest: string[] } }
) {
  const network = params.network;
  const rest = params.rest.join('/');
  const url = new URL(req.url);
  const source = process.env.NEXT_PUBLIC_SPECTRA_SOURCE ?? '';
  const clientId = process.env.NEXT_PUBLIC_SPECTRA_CLIENT_ID ?? '';

  const upstream = new URL(`https://app.spectra.finance/api/v1/${network}/${rest}`);
  // Forward existing search params and ensure source
  url.searchParams.forEach((v, k) => upstream.searchParams.set(k, v));
  if (!upstream.searchParams.has('source')) upstream.searchParams.set('source', source);

  const resp = await fetch(upstream.toString(), {
    headers: {
      'x-client-id': clientId,
    },
    // No caching by default; upstream controls caching
    cache: 'no-store',
    // Next will perform fetch on the server
    next: { revalidate: 0 },
  });

  const body = await resp.arrayBuffer();
  return new Response(body, {
    status: resp.status,
    headers: {
      'content-type': resp.headers.get('content-type') || 'application/json',
    },
  });
}

