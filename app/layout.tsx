import './globals.css';
import type { Metadata } from 'next';
import { ReactQueryProvider } from '@/lib/rq-provider';
import RateLimitBanner from '@/components/RateLimitBanner';
import EnvWarning from '@/components/EnvWarning';

export const metadata: Metadata = {
  title: 'Spectra Monitor',
  description: 'Monitor Spectra pools, yields, and portfolio across networks',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <ReactQueryProvider>
          <div className="container-max py-6">
            <RateLimitBanner />
            <EnvWarning />
            {children}
          </div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}

