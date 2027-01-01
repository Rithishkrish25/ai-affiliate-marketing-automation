'use client';
import { createContext, useCallback, useContext, useState } from 'react';
const Ctx = createContext<(msg: string, kind?: 'success' | 'error') => void>(() => {});
export const useToast = () => useContext(Ctx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);
  const push = useCallback((msg: string, kind: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200);
  }, []);
  return <Ctx.Provider value={push}>{children}
    <div className="fixed bottom-5 right-5 z-50 space-y-2">
      {toasts.map(t => <div key={t.id} className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${t.kind === 'error' ? 'bg-red-700' : 'bg-ink'}`}>{t.msg}</div>)}
    </div></Ctx.Provider>;
}
