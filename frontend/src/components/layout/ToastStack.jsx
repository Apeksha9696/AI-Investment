import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { classNames } from '../../utils/formatters';

const TONE_STYLES = {
  brand: { icon: CheckCircle2, classes: 'border-brand-200 text-brand-700 bg-brand-50' },
  rose: { icon: AlertCircle, classes: 'border-rose-200 text-rose-700 bg-rose-50' },
};

export default function ToastStack() {
  const { toasts, dismissToast } = useAppContext();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 w-80 max-w-[calc(100vw-3rem)]">
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = TONE_STYLES[toast.tone] || TONE_STYLES.brand;
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className={classNames(
                'glass-card rounded-xl px-5 py-4 flex items-start gap-3 border shadow-lg',
                style.classes
              )}
            >
              <Icon className="w-5 h-5 mt-0.5 shrink-0 font-bold" aria-hidden="true" />
              <p className="text-sm font-bold flex-1">{toast.message}</p>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-current hover:opacity-70 transition-opacity"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
