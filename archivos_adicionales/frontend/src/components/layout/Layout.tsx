import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWidgets } from './FloatingWidgets';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0D1F3F]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWidgets />
    </div>
  );
}
