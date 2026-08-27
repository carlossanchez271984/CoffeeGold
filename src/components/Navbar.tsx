import React from 'react';
import { User } from '../types';
import coffeePlantLogo from '../assets/images/coffeegold_game_logo_1786389441725.jpg';
import { Coins, DollarSign, User as UserIcon, LogOut, ShieldCheck, ShoppingBag, Sprout, Wallet, Settings, HelpCircle, LifeBuoy, Headset, Gift, Flame } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  activeTab: 'farm' | 'shop' | 'wallet' | 'profile';
  setActiveTab: (tab: 'farm' | 'shop' | 'wallet' | 'profile') => void;
  onOpenAuth: () => void;
  onOpenGuides: () => void;
  onOpenSupport: () => void;
  onOpenDailyCheckIn?: () => void;
  canClaimDailyCheckIn?: boolean;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenGuides,
  onOpenSupport,
  onOpenDailyCheckIn,
  canClaimDailyCheckIn,
  onLogout
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#14140f]/90 backdrop-blur-md border-b border-white/5 text-gray-100 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group" onClick={() => setActiveTab('farm')}>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden border border-[#eab308]/50 shadow-[0_0_20px_rgba(234,179,8,0.35)] transition-transform group-hover:scale-105 bg-[#0c0c08] flex items-center justify-center flex-shrink-0">
            <img
              src={coffeePlantLogo}
              alt="Planta de Café"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center space-x-1.5 sm:space-x-2">
              <span className="font-extrabold text-base sm:text-xl tracking-tight text-white">
                CoffeeGold<span className="text-[#eab308]">.</span>
              </span>
              <span className="hidden xs:inline-block text-[10px] font-bold uppercase tracking-widest bg-white/5 text-amber-400 border border-white/10 px-2 py-0.5 rounded-full">
                Game-Fi
              </span>
            </div>
            <p className="text-[11px] text-gray-400 hidden sm:block">Granja Virtual Monetizada</p>
          </div>
        </div>

        {/* User Balance & Account */}
        <div className="flex items-center space-x-1.5 sm:space-x-3">
          {user ? (
            <>
              {/* Gold Balance Pill */}
              <div 
                onClick={() => setActiveTab('wallet')}
                className="cursor-pointer bg-[#0c0c08] border border-white/10 hover:border-[#eab308]/40 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-2xl flex items-center space-x-1.5 sm:space-x-2.5 transition-all hover:scale-[1.02]"
                title="Ver detalles de saldo y retirar"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#eab308]/20 flex items-center justify-center text-[#eab308] font-bold text-xs flex-shrink-0">
                  <Coins className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#eab308]" />
                </div>
                <div>
                  <div className="text-[11px] sm:text-xs font-bold text-[#eab308] leading-tight">
                    {user.goldBalance.toLocaleString()} <span className="text-[9px] sm:text-[10px] text-gray-400 font-normal">G</span>
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-gray-400 flex items-center">
                    <DollarSign className="w-2.5 h-2.5 text-green-400" />
                    <span>{(user.goldBalance / user.goldExchangeRate).toFixed(2)} USD</span>
                  </div>
                </div>
              </div>

              {/* USD Cash Balance Pill */}
              <div 
                onClick={() => setActiveTab('wallet')}
                className="hidden sm:flex cursor-pointer bg-[#0c0c08] border border-green-500/20 hover:border-green-500/40 px-3.5 py-1.5 rounded-2xl items-center space-x-2.5 transition-all hover:scale-[1.02]"
                title="Saldo USD Retirable"
              >
                <div className="w-6 h-6 rounded-lg bg-green-500/20 text-green-400 flex items-center justify-center font-bold text-xs">
                  $
                </div>
                <div>
                  <div className="text-xs font-extrabold text-green-400 leading-tight">
                    ${user.usdBalance.toFixed(2)} <span className="text-[10px] text-gray-400 font-normal">USD</span>
                  </div>
                  <div className="text-[10px] text-gray-400">Saldo Real</div>
                </div>
              </div>

              {/* Daily Check-In Reward Button */}
              {onOpenDailyCheckIn && (
                <button
                  onClick={onOpenDailyCheckIn}
                  className={`relative p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm cursor-pointer ${
                    canClaimDailyCheckIn
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 hover:brightness-110 border border-amber-300 animate-pulse'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                  }`}
                  title="Recompensa Diaria por Iniciar Sesión"
                >
                  <Gift className={`w-4 h-4 ${canClaimDailyCheckIn ? 'text-stone-950' : 'text-amber-400'}`} />
                  <span className="hidden md:inline">Regalo Diario</span>
                  {canClaimDailyCheckIn && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#14140f] animate-ping" />
                  )}
                  {canClaimDailyCheckIn && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#14140f]" />
                  )}
                </button>
              )}

              {/* Support 24/7 Button */}
              <button
                onClick={onOpenSupport}
                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:border-amber-400 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm cursor-pointer"
                title="Centro de Soporte 24/7 y Atención al Cliente"
              >
                <Headset className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">Soporte</span>
              </button>

              {/* Documentation Setup Guide Button */}
              <button
                onClick={onOpenGuides}
                className="hidden sm:block p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                title="Documentación DB y Configuración Stripe/PayPal"
              >
                <HelpCircle className="w-5 h-5" />
              </button>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                className="hidden sm:block p-2 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenSupport}
                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:border-amber-400 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm cursor-pointer"
                title="Centro de Soporte 24/7 y Atención al Cliente"
              >
                <Headset className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="hidden sm:inline">Soporte</span>
              </button>

              <button
                onClick={onOpenGuides}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                title="Guías de Configuración e Integración"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
              <button
                onClick={onOpenAuth}
                className="bg-green-600 hover:bg-green-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-[0_2px_10px_rgba(22,163,74,0.3)] transition-all cursor-pointer"
              >
                Iniciar Sesión / Registro
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Tab Navigation Bar - Fixed at Bottom (GRANJA, TIENDA, BILLETERA, PERFIL) */}
      {user && (
        <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#12120e]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2 flex justify-around items-center shadow-[0_-10px_35px_rgba(0,0,0,0.85)] max-w-xl mx-auto md:rounded-t-3xl md:border-x">
          <button
            onClick={() => setActiveTab('farm')}
            className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-2xl text-xs font-bold transition-all min-w-[70px] cursor-pointer ${
              activeTab === 'farm'
                ? 'text-[#eab308] bg-[#eab308]/15 border border-[#eab308]/40 shadow-sm scale-105'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sprout className={`w-5 h-5 mb-0.5 ${activeTab === 'farm' ? 'text-[#eab308]' : 'text-gray-400'}`} />
            <span>GRANJA</span>
          </button>

          <button
            onClick={() => setActiveTab('shop')}
            className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-2xl text-xs font-bold transition-all min-w-[70px] cursor-pointer ${
              activeTab === 'shop'
                ? 'text-[#eab308] bg-[#eab308]/15 border border-[#eab308]/40 shadow-sm scale-105'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShoppingBag className={`w-5 h-5 mb-0.5 ${activeTab === 'shop' ? 'text-[#eab308]' : 'text-gray-400'}`} />
            <span>TIENDA</span>
          </button>

          <button
            onClick={() => setActiveTab('wallet')}
            className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-2xl text-xs font-bold transition-all min-w-[70px] cursor-pointer ${
              activeTab === 'wallet'
                ? 'text-[#eab308] bg-[#eab308]/15 border border-[#eab308]/40 shadow-sm scale-105'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Wallet className={`w-5 h-5 mb-0.5 ${activeTab === 'wallet' ? 'text-[#eab308]' : 'text-gray-400'}`} />
            <span>BILLETERA</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-2xl text-xs font-bold transition-all min-w-[70px] cursor-pointer ${
              activeTab === 'profile'
                ? 'text-[#eab308] bg-[#eab308]/15 border border-[#eab308]/40 shadow-sm scale-105'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserIcon className={`w-5 h-5 mb-0.5 ${activeTab === 'profile' ? 'text-[#eab308]' : 'text-gray-400'}`} />
            <span>PERFIL</span>
          </button>
        </nav>
      )}
    </header>
  );
};
