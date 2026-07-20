import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  onCloseToast: (id: string) => void;
}

export default function Toast({ toasts, onCloseToast }: ToastProps) {
  return (
    <div className="fixed bottom-5 right-5 space-y-2 z-[9999] pointer-events-none max-w-sm w-full" id="toast-wrapper">
      {toasts.map((toast) => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onClose={() => onCloseToast(toast.id)} 
        />
      ))}
    </div>
  );
}

interface ToastItemProps {
  key?: string;
  toast: ToastMessage;
  onClose: () => void;
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  // Automatically close toast after 3.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50 shrink-0" />,
    error: <AlertTriangle className="w-5 h-5 text-rose-500 fill-rose-50 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-500 fill-blue-50 shrink-0" />
  };

  const bgColors = {
    success: 'bg-emerald-50 border-emerald-100 shadow-emerald-100/50 text-emerald-800',
    error: 'bg-rose-50 border-rose-100 shadow-rose-100/50 text-rose-800',
    info: 'bg-blue-50 border-blue-100 shadow-blue-100/50 text-blue-800'
  };

  return (
    <div 
      className={`p-3.5 rounded-xl border shadow-lg flex items-start space-x-3 pointer-events-auto animate-slide-in ${bgColors[toast.type]}`}
      role="alert"
    >
      {icons[toast.type]}
      <div className="flex-1 text-xs font-semibold leading-relaxed">
        {toast.text}
      </div>
      <button 
        onClick={onClose}
        className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
