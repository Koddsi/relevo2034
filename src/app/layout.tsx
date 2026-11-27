import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { getCurrentUser } from '@/lib/auth';
import { getStore } from '@/lib/db';
import { Navbar } from '@/components/Navbar';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RELEVO 2034 — Barranquilla Limpia, EcoPuntos y Legado Urbano',
  description:
    'El mundo llega. El futuro se queda. Plataforma ciudadana de reportes ambientales con foto, verificación de EcoPuntos, canje de recompensas, mapa de bloques y Brújula de Legado para Barranquilla 2034.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FFFFFF',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, store] = await Promise.all([
    getCurrentUser().catch(() => null),
    getStore().catch(() => null),
  ]);

  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="antialiased selection:bg-[#1B6B50]/15 selection:text-[#14533D]">
        <Navbar initialUser={user} engine={store?.engine ?? 'local-fallback'} />
        <main className="min-h-[calc(100dvh-4rem)] pb-24 md:pb-12">{children}</main>
      </body>
    </html>
  );
}
