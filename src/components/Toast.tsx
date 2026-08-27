import React, { useEffect } from 'react';
import { Gift, CheckCircle2, AlertTriangle, Info, X, Sparkles, Droplets, Sprout, Coins } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'reward' | 'error' | 'info';
  title: string;
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 5500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isReward = toast.type === 'reward';
  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-md w-full animate-slide-down">
      <div className={`p-4 rounded-2xl border shadow-2xl backdrop-blur-xl flex items-start space-x-3.5 transition-all ${
        isReward
          ? 'bg-[#18150c]/95 border-amber-500/40 text-amber-200 shadow-amber-500/20'
          : isSuccess
          ? 'bg-[#0a1811]/95 border-emerald-500/40 text-emerald-200 shadow-emerald-500/20'
          : isError
          ? 'bg-[#1e0d0d]/95 border-red-500/40 text-red-200 shadow-red-500/20'
          : 'bg-[#121216]/95 border-blue-500/40 text-blue-200 shadow-blue-500/20'
      }`}>
        {/* Icon */}
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
          isReward
            ? 'bg-gradient-to-tr from-amber-500 to-yellow-400 text-stone-950 font-bold'
            : isSuccess
            ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
            : isError
            ? 'bg-red-500/20 border border-red-500/30 text-red-400'
            : 'bg-blue-500/20 border border-blue-500/30 text-blue-400'
        }`}>
          {isReward ? (
            <Gift className="w-5 h-5 stroke-[2.5]" />
          ) : isSuccess ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : isError ? (
            <AlertTriangle className="w-5 h-5" />
          ) : (
            <Info className="w-5 h-5" />
          )}
        </div>

        {/* Text */}
        <div className="flex-1 pr-2">
          <div className="flex items-center space-x-1.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-white">
              {toast.title}
            </h4>
            {isReward && <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />}
          </div>
          <p className="text-xs text-gray-300 mt-0.5 leading-snug">
            {toast.message}
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
