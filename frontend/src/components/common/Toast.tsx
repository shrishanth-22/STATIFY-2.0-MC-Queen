import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'error' | 'success' | 'info';
  text: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onClose }) => {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full font-sans">
      <AnimatePresence>
        {toasts.map((toast) => {
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className={`p-4 rounded-xl shadow-lg border flex items-start justify-between gap-3 text-left ${
                toast.type === 'error'
                  ? 'bg-red-950/85 border-red-500/20 text-red-200'
                  : toast.type === 'success'
                  ? 'bg-emerald-950/85 border-emerald-500/20 text-emerald-200'
                  : 'bg-indigo-950/85 border-indigo-500/20 text-indigo-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5">
                  {toast.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 text-brand-danger shrink-0" />
                  ) : toast.type === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-brand-accent shrink-0" />
                  ) : (
                    <Info className="w-4 h-4 text-brand-primary shrink-0" />
                  )}
                </span>
                <span className="text-xs font-semibold leading-relaxed">{toast.text}</span>
              </div>
              <button
                onClick={() => onClose(toast.id)}
                className="text-gray-400 hover:text-white p-0.5 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
