import React, { useEffect, useRef } from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SITE_SHORTCUTS = [
  { keys: ['?'], desc: 'Open or close this keyboard shortcuts dialog' },
  { keys: ['Esc'], desc: 'Close open dialog or mobile menu' },
  { keys: ['Tab'], desc: 'Move focus to the next interactive control' },
  { keys: ['Shift', 'Tab'], desc: 'Move focus to the previous interactive control' },
  { keys: ['Enter'], desc: 'Activate focused link or button' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="vela-dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      onClick={onClose}
    >
      <div
        className="vela-dialog-panel w-full max-w-lg bg-vela-surface border border-vela-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-h-[52px] bg-vela-surface-elevated border-b border-vela-border px-5 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-vela-accent-secondary" aria-hidden="true" />
            <h2
              id="shortcuts-modal-title"
              className="font-semibold text-sm text-vela-text"
            >
              Keyboard shortcuts
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-vela-text-muted hover:text-vela-text hover:bg-vela-surface rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <ul className="space-y-1.5">
            {SITE_SHORTCUTS.map((sc) => (
              <li
                key={sc.desc}
                className="flex items-center justify-between gap-4 py-2.5 px-3 rounded-lg hover:bg-vela-surface-elevated text-xs sm:text-sm transition-colors"
              >
                <span className="text-vela-text-secondary">{sc.desc}</span>
                <div className="flex items-center gap-1 shrink-0">
                  {sc.keys.map((k) => (
                    <kbd
                      key={k}
                      className="px-2 py-0.5 bg-vela-surface-elevated border border-vela-border rounded font-mono text-xs text-vela-text"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </li>
            ))}
          </ul>

          <p className="text-xs text-vela-text-muted leading-relaxed px-1">
            Only active website navigation shortcuts are listed here. Desktop reader shortcuts can
            be added once verified against the packaged Windows build.
          </p>
        </div>
      </div>
    </div>
  );
};
