import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { haptics } from '../services/haptics';
import { soundManager } from '../services/soundEffects';

interface BottomSheetProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  accentBorderClass?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  title,
  subtitle,
  icon,
  onClose,
  children,
  footer,
  accentBorderClass = 'border-slate-700/80'
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        haptics.cancel();
        soundManager.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleDismiss = () => {
    haptics.cancel();
    soundManager.playCancel();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full sm:max-w-lg bg-slate-900 border-t sm:border ${accentBorderClass} rounded-t-3xl sm:rounded-3xl shadow-2xl text-slate-100 max-h-[90dvh] flex flex-col overflow-hidden pb-safe`}
      >
        {/* Material 3 Drag Handle (Mobile Sheet Affordance) */}
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-lg shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-100 truncate">{title}</h2>
              {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={`Cerrar ${title}`}
            className="min-w-[44px] min-h-[44px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer active:scale-95 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">{children}</div>

        {/* Optional Pinned Footer */}
        {footer && (
          <div className="px-4 sm:px-5 py-3 border-t border-slate-800 bg-slate-900/95 shrink-0">
            {footer}
          </div>
        )}
      </motion.div>
    </div>
  );
};
