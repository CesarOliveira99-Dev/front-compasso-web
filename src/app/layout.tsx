import { TextSizeProvider } from '@/modules/shared/presentation/text-size';
import type { Metadata } from 'next';
import { SupportLinks } from '@/modules/shared/presentation/support-links';
import './globals.css';
import './compasso.css';
import './customer-experience.css';
import './typography.css';
import '@/modules/marketing/presentation/landing.css';
import './accessibility.css';
import './christmas.css';
export const metadata: Metadata = {
  title: 'Compasso — Seu negócio, no seu ritmo',
  description: 'Agenda, clientes e cuidados em um só lugar.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body><TextSizeProvider>{children}<SupportLinks /></TextSizeProvider></body>
    </html>
  );
}
