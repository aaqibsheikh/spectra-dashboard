export const NEXT_PUBLIC_SPECTRA_CLIENT_ID = process.env.NEXT_PUBLIC_SPECTRA_CLIENT_ID;
export const NEXT_PUBLIC_SPECTRA_SOURCE = process.env.NEXT_PUBLIC_SPECTRA_SOURCE;

export function missingRequiredEnv(): string[] {
  const missing: string[] = [];
  if (!NEXT_PUBLIC_SPECTRA_CLIENT_ID) missing.push('NEXT_PUBLIC_SPECTRA_CLIENT_ID');
  if (!NEXT_PUBLIC_SPECTRA_SOURCE) missing.push('NEXT_PUBLIC_SPECTRA_SOURCE');
  return missing;
}

