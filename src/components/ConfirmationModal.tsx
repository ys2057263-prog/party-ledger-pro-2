import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = 'Yes, Delete',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger'
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-rose-50 text-rose-500 border-rose-100',
          btnBg: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-rose-100',
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-50 text-amber-500 border-amber-100',
          btnBg: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-500 shadow-amber-100',
        };
      default:
        return {
          iconBg: 'bg-blue-50 text-blue-500 border-blue-100',
          btnBg: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 shadow-blue-100',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="confirm-modal-overlay">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm overflow-hidden transform transition-all duration-300">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <span className="font-extrabold text-slate-800 text-xs tracking-wider uppercase">{title}</span>
          <button 
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-all"
            id="confirm-modal-close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${styles.iconBg}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <p className="text-slate-600 text-xs font-semibold leading-relaxed px-2">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex space-x-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold text-xs rounded-lg transition-all"
            id="confirm-modal-btn-cancel"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2.5 text-white font-bold text-xs rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${styles.btnBg}`}
            id="confirm-modal-btn-ok"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
