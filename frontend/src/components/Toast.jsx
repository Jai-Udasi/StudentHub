import { useEffect } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    container:
      'border-[#B8F3D5] bg-white/95 text-[#0F172A] dark:border-[#B8F3D5]/30 dark:bg-[#17172B]/95 dark:text-white',
    badge:
      'bg-[#B8F3D5]/70 text-[#17172B] dark:bg-[#B8F3D5]/20 dark:text-[#B8F3D5]',
    Icon: CheckCircle2,
  },
  warning: {
    container:
      'border-amber-200 bg-amber-50/95 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/90 dark:text-amber-100',
    badge:
      'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    Icon: AlertTriangle,
  },
  error: {
    container:
      'border-rose-200 bg-rose-50/95 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/90 dark:text-rose-200',
    badge: 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
    Icon: AlertCircle,
  },
};

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      onDismiss();
    }, 4500);

    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const variant = TOAST_STYLES[toast.type] || TOAST_STYLES.success;
  const { Icon } = variant;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 right-5 left-5 z-[60] sm:left-auto sm:w-full sm:max-w-sm"
    >
      <div
        className={`animate-toast-in flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-xl backdrop-blur-xl ${variant.container}`}
      >
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${variant.badge}`}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug">{toast.title}</p>
          {toast.message && (
            <p className="mt-0.5 text-xs font-medium opacity-80">
              {toast.message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="cursor-pointer rounded-lg p-1 opacity-65 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
