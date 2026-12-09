import type { Metadata } from 'next';
import { Manrope, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DOSSIA — Intelligence Documentaire & Conformité pour Cabinets',
  description:
    'Plateforme SaaS B2B d\'intelligence documentaire, de conformité, de suivi d\'exposition financière et de gestion de dossiers pour cabinets comptables, juridiques, fiscaux et financiers.',
  openGraph: {
    title: 'DOSSIA — Intelligence Documentaire & Conformité pour Cabinets',
    description:
      'Plateforme SaaS B2B d\'intelligence documentaire, de conformité et de gestion de dossiers.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DOSSIA — Intelligence Documentaire & Conformité',
    description:
      'Plateforme SaaS B2B d\'intelligence documentaire et de conformité pour professionnels du chiffre et du droit.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${ibmPlexMono.variable}`}>
      <body
        className="font-sans bg-[#F6F8FB] text-[#172033] antialiased selection:bg-[#2563EB]/15 selection:text-[#14263D]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

