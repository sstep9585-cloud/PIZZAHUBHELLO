import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Toast: React.FC = () => {
  const { toastMessage, setToastMessage, lastRemovedItem, restoreLastRemoved } = useCart();

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toastMessage, setToastMessage]);

  return (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-none flex flex-col gap-2 max-w-md w-full px-4">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto bg-stone-900 text-white rounded-2xl p-4 shadow-2xl border border-stone-800 flex items-center justify-between gap-3"
            id="toast-notification"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-orange-400" />
              </div>
              <span className="text-sm font-medium text-stone-100">{toastMessage}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {lastRemovedItem && (
                <button
                  onClick={() => restoreLastRemoved()}
                  className="text-xs font-semibold px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-orange-400 rounded-lg flex items-center gap-1.5 transition-colors"
                  id="toast-undo-button"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Вернуть
                </button>
              )}
              <button
                onClick={() => setToastMessage(null)}
                className="text-stone-400 hover:text-white p-1 rounded-lg hover:bg-stone-800 transition-colors"
                id="toast-close-button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
