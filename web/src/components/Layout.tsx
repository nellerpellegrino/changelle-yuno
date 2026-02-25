import type { ReactNode } from 'react';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen text-gray-100">
      <header className="glass border-b border-neon-cyan/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.3)]">
              <span className="text-dark-bg font-black text-sm">V</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-[0.2em] neon-text text-neon-cyan">VITORA</h1>
              <p className="text-[10px] uppercase tracking-[0.3em] text-neon-purple/70">EU VAT Calculator</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
              <span className="font-mono">SYS ONLINE</span>
            </div>
            <span className="text-xs text-gray-600 hidden sm:block font-mono">BCN / ES</span>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
