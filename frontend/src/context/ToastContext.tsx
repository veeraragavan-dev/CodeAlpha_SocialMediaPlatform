import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let nextId = 1;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = nextId++;
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => removeToast(id), 3500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 md:px-0">
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'error'
              ? AlertCircle
              : Info;
          const colorClass =
            toast.variant === 'success'
              ? 'border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-surface-dark text-slate-900 dark:text-slate-100'
              : toast.variant === 'error'
              ? 'border-rose-200 dark:border-rose-800/60 bg-white dark:bg-surface-dark text-slate-900 dark:text-slate-100'
              : 'border-slate-200 dark:border-surface-darkBorder bg-white dark:bg-surface-dark text-slate-900 dark:text-slate-100';
          const iconClass =
            toast.variant === 'success'
              ? 'text-emerald-500'
              : toast.variant === 'error'
              ? 'text-rose-500'
              : 'text-brand-500';

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto animate-slide-up flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/5 ${colorClass}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} />
              <p className="text-sm font-medium flex-1">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
