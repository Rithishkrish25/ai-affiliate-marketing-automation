import './globals.css';
import type { Metadata } from 'next';
import { ToastProvider } from '@/components/toast';
export const metadata: Metadata = { title: 'AffiliateFlow — AI Affiliate Marketing Automation', description: 'Manage affiliate products, generate AI promotional content, schedule posts, track clicks and measure performance in one automated workflow.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><ToastProvider>{children}</ToastProvider></body></html>;
}
