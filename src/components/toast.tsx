'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import { Icon } from './icons';
const Ctx = createContext<(msg: string, kind?: 'success' | 'error') => void>(() => {});
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);
  const push = useCallback((msg: string, kind: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t.slice(-2), { id, msg, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200);
  }, []);
  return <Ctx.Provider value={push}>{children}
    <div className="pointer-events-none fixed bottom-5 left-5 right-5 z-50 flex flex-col items-stretch gap-2 sm:left-auto sm:w-[360px]" role="status" aria-live="polite">
      {toasts.map(t => <div key={t.id} className={`flex items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 text-sm font-medium shadow-lift ${t.kind === 'error' ? 'border-red-200' : 'border-accent/25'}`}>
        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${t.kind === 'error' ? 'bg-red-600' : 'bg-accent'}`}>
          <Icon name={t.kind === 'error' ? 'x' : 'check'} className="h-3.5 w-3.5" /></span>
        <span className="leading-snug">{t.msg}</span>
      </div>)}
    </div></Ctx.Provider>;
}
