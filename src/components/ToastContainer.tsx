import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, Trash2, X } from 'lucide-react';
import { useStore } from '../store/useStore';

export const ToastContainer: React.FC = () => {
  const toasts = useStore((s) => s.toasts);
  const dismissToast = useStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-full max-w-xs flex-col gap-2 px-2 sm:bottom-6 sm:right-6 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex items-start gap-3 border border-[#292929] bg-[#0A0A0A]/95 p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center ${
                toast.tone === 'accent'
                  ? 'bg-[#C5FF00] text-[#050505]'
                  : toast.tone === 'warning'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-[#1A1A1A] text-[#C5FF00]'
              }`}
            >
              {toast.tone === 'warning' ? (
                <Trash2 className="h-3.5 w-3.5" />
              ) : toast.tone === 'accent' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Info className="h-3.5 w-3.5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-white">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#A1A1AA]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
