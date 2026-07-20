import React from 'react';
import { X, Keyboard, ShieldAlert } from 'lucide-react';

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
}

export default function ShortcutsHelpModal({
  isOpen,
  onClose,
  isDark = false
}: ShortcutsHelpModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      title: 'Navigation Shortcuts',
      shortcuts: [
        { keys: ['Alt', '1'], label: 'Switch to Dashboard' },
        { keys: ['Alt', '2'], label: 'Switch to Ledger Entry Form' },
        { keys: ['Alt', '3'], label: 'Switch to Party Statements' },
        { keys: ['Alt', '4'], label: 'Switch to Reports & Analytics' },
        { keys: ['Alt', '5'], label: 'Switch to Backup & Restore' },
        { keys: ['Alt', '6'], label: 'Switch to User Management' },
        { keys: ['Alt', '7'], label: 'Switch to App Settings' },
      ],
    },
    {
      title: 'Action Shortcuts',
      shortcuts: [
        { keys: ['Alt', 'N'], alternate: 'Alt + P', label: 'Add New Party' },
        { keys: ['Alt', 'C'], label: 'Add New Company / Book' },
        { keys: ['Alt', 'K'], alternate: '?', label: 'Show/Hide Keyboard Shortcuts' },
        { keys: ['Alt', 'L'], label: 'Logout Secures Session' },
        { keys: ['Esc'], label: 'Close Active Popups / Modals' },
      ],
    },
  ];

  return (
    <div 
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in"
      id="shortcuts-help-modal"
      onClick={onClose}
    >
      <div 
        className={`rounded-2xl border shadow-2xl w-full max-w-lg overflow-hidden transform transition-all duration-300 ${
          isDark 
            ? 'bg-slate-900 border-slate-800 text-slate-200' 
            : 'bg-white border-slate-200 text-slate-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`border-b px-5 py-4 flex items-center justify-between ${
          isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'
        }`}>
          <h3 className="font-extrabold text-xs tracking-wider uppercase flex items-center space-x-2">
            <Keyboard className="w-4 h-4 text-emerald-500" />
            <span>Keyboard Shortcuts Legend</span>
          </h3>
          <button 
            onClick={onClose}
            className={`p-1.5 rounded-full transition-all ${
              isDark 
                ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h4 className={`text-[10px] font-black uppercase tracking-wider ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                {section.title}
              </h4>
              <div className="grid grid-cols-1 gap-2">
                {section.shortcuts.map((shortcut, sIdx) => (
                  <div 
                    key={sIdx} 
                    className={`flex items-center justify-between p-2 rounded-xl border text-xs ${
                      isDark 
                        ? 'bg-slate-800/40 border-slate-800/60 hover:bg-slate-800/60' 
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/70'
                    } transition-all`}
                  >
                    <span className={`font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {shortcut.label}
                    </span>
                    <div className="flex items-center space-x-1.5">
                      {shortcut.keys.map((k, kIdx) => (
                        <React.Fragment key={kIdx}>
                          {kIdx > 0 && <span className="text-[10px] text-slate-400 font-bold">+</span>}
                          <kbd className={`px-2 py-0.5 text-[10px] font-bold rounded shadow-xs font-mono ${
                            isDark 
                              ? 'bg-slate-950 border border-slate-700 text-emerald-400' 
                              : 'bg-white border border-slate-200 text-emerald-600'
                          }`}>
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                      {shortcut.alternate && (
                        <>
                          <span className="text-[10px] text-slate-400 font-medium">or</span>
                          <kbd className={`px-1.5 py-0.5 text-[10px] font-bold rounded shadow-xs font-mono ${
                            isDark 
                              ? 'bg-slate-950 border border-slate-700 text-emerald-400' 
                              : 'bg-white border border-slate-200 text-emerald-600'
                          }`}>
                            {shortcut.alternate}
                          </kbd>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Quick tip */}
          <div className={`p-3 rounded-xl border flex items-start space-x-2.5 ${
            isDark 
              ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400' 
              : 'bg-emerald-50 border-emerald-100 text-emerald-700'
          }`}>
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="text-[10px] font-medium leading-relaxed">
              <strong>Super Fast Navigation:</strong> Using shortcuts keeps your hands on the keyboard for ultra-efficient daily billing and ledger entries. Press <kbd className="font-mono bg-white/40 px-1 rounded">Alt + K</kbd> anytime to open/close this helper.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
