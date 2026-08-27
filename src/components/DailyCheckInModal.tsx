import React, { useState } from 'react';
import {
  Gift,
  X,
  Sparkles,
  Droplets,
  Sprout,
  Coins,
  CheckCircle2,
  Flame,
  Clock,
  Zap,
  Award,
  Check,
  ArrowLeft
} from 'lucide-react';

interface DailyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  streak: number;
  canClaim: boolean;
  onClaim: () => Promise<void>;
  isClaiming: boolean;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  isOpen,
  onClose,
  streak,
  canClaim,
  onClaim,
  isClaiming
}) => {
  if (!isOpen) return null;

  // 7-day reward schedule
  const rewards = [
    {
      day: 1,
      title: 'Día 1',
      items: '2x Agua Básica',
      description: '+15% Velocidad por 24h',
      icon: Droplets,
      color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
      gold: null
    },
    {
      day: 2,
      title: 'Día 2',
      items: '2x Abono Compost',
      description: '+20% Producción de Oro',
      icon: Sprout,
      color: 'from-emerald-500/20 to-green-500/20 border-emerald-500/30 text-emerald-400',
      gold: null
    },
    {
      day: 3,
      title: 'Día 3',
      items: '2x Agua + 1x Abono',
      description: '+100 Monedas de Oro Bonus',
      icon: Coins,
      color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30 text-amber-400',
      gold: 100
    },
    {
      day: 4,
      title: 'Día 4',
      items: '2x Humus de Lombriz',
      description: '+1x Agua Mineralizada',
      icon: Sprout,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-300',
      gold: null
    },
    {
      day: 5,
      title: 'Día 5',
      items: '2x Riego Goteo Pro',
      description: '+200 Monedas de Oro Bonus',
      icon: Zap,
      color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30 text-purple-300',
      gold: 200
    },
    {
      day: 6,
      title: 'Día 6',
      items: '2x Abono Volcánico',
      description: '+1x Semilla Certificada',
      icon: Sprout,
      color: 'from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-400',
      gold: null
    },
    {
      day: 7,
      title: 'Día 7 (JACKPOT)',
      items: 'Pack Agua Glaciar + Bio-Fertilizante',
      description: '¡500 Monedas de Oro + Súper Insumos!',
      icon: Award,
      color: 'from-amber-500/30 via-yellow-400/20 to-amber-600/30 border-amber-400/50 text-amber-300 shadow-amber-500/20',
      gold: 500
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-[#14140f] border border-white/10 rounded-[28px] sm:rounded-[32px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col my-4 sm:my-8 max-h-[92vh]">
        
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-amber-950 via-[#1a150a] to-[#0c0c08] p-4 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3 sm:space-x-4 z-10">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 border border-amber-300/50 flex items-center justify-center text-stone-950 shadow-lg shadow-amber-500/20 flex-shrink-0">
              <Gift className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h2 className="text-base sm:text-xl font-black text-white tracking-tight">Recompensa Diaria</h2>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                  <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>Racha: {streak} {streak === 1 ? 'Día' : 'Días'}</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-300 mt-1">
                Conéctate todos los días para recibir agua, abono orgánico y monedas de oro gratis.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto space-x-2 z-10 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <button
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer shadow-md"
              title="Regresar a la cosecha"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Volver a la cosecha</span>
            </button>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 7-Day Rewards Grid */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Calendario de Recompensas de 7 Días</span>
            </span>
            <span className="text-[11px] text-gray-400 font-medium">
              Reinicia o continúa cada 24 horas
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rewards.map((r, idx) => {
              const isCurrent = streak === 0 ? r.day === 1 : (canClaim ? r.day === streak : r.day === streak);
              const isPastClaimed = !canClaim ? r.day <= streak : r.day < streak;
              const IconComp = r.icon;

              return (
                <div
                  key={r.day}
                  className={`relative p-3.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                    r.day === 7 ? 'col-span-2 sm:col-span-2 bg-gradient-to-br ' + r.color : 'bg-[#0c0c08] ' + r.color
                  } ${
                    isCurrent && canClaim
                      ? 'ring-2 ring-amber-400 scale-[1.02] shadow-lg shadow-amber-500/10'
                      : 'opacity-90'
                  }`}
                >
                  {/* Claimed overlay badge */}
                  {isPastClaimed && (
                    <div className="absolute top-2 right-2 bg-emerald-500 text-stone-950 p-1 rounded-full shadow-md">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                        {r.title}
                      </span>
                      <IconComp className="w-4 h-4 opacity-80" />
                    </div>

                    <h4 className="text-xs font-extrabold text-white leading-snug">
                      {r.items}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-1 line-clamp-1">
                      {r.description}
                    </p>
                  </div>

                  {r.gold && (
                    <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center space-x-1 text-[10px] font-black text-amber-300">
                      <Coins className="w-3 h-3 text-amber-400" />
                      <span>+{r.gold} Oro</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Claim Area */}
          <div className="bg-[#0c0c08] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-white">
                  {canClaim ? '¡Tu premio de hoy está listo!' : '¡Ya reclamaste el premio de hoy!'}
                </h4>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {canClaim
                    ? 'Haz clic abajo para recibir tus insumos de agua y fertilizante gratis.'
                    : 'Regresa mañana a las 00:00 para desbloquear el siguiente día de recompensa.'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={onClose}
                className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-amber-400" />
                <span>Volver a la cosecha</span>
              </button>

              <button
                onClick={onClaim}
                disabled={!canClaim || isClaiming}
                className={`flex-1 sm:flex-initial px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-lg cursor-pointer ${
                  canClaim
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 hover:brightness-110 active:scale-95 shadow-amber-500/20'
                    : 'bg-stone-800 text-gray-500 border border-white/5 cursor-not-allowed opacity-60'
                }`}
              >
                {isClaiming ? (
                  <span>Procesando...</span>
                ) : canClaim ? (
                  <>
                    <Gift className="w-4 h-4 text-stone-950" />
                    <span>Reclamar Premios</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Reclamado Hoy</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
