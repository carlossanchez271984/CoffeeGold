import React, { useEffect, useState, useCallback } from 'react';
import { User, FarmPlot, InventoryItem, Transaction, WithdrawalRequest } from './types';
import { api, authStorage } from './lib/api';
import { Navbar } from './components/Navbar';
import { FarmGrid } from './components/FarmGrid';
import { ShopModal } from './components/ShopModal';
import { WalletModal } from './components/WalletModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AuthModal } from './components/AuthModal';
import { SetupGuidesModal } from './components/SetupGuidesModal';
import { SupportModal } from './components/SupportModal';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { Toast, ToastMessage } from './components/Toast';
import { Sprout, Coins, DollarSign, Loader2, Sparkles, AlertTriangle, Headset } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [plots, setPlots] = useState<FarmPlot[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  
  const [activeTab, setActiveTab] = useState<'farm' | 'shop' | 'wallet' | 'profile'>('farm');
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showGuidesModal, setShowGuidesModal] = useState<boolean>(false);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);
  const [showDailyCheckInModal, setShowDailyCheckInModal] = useState<boolean>(false);
  const [checkInStreak, setCheckInStreak] = useState<number>(0);
  const [canClaimDailyCheckIn, setCanClaimDailyCheckIn] = useState<boolean>(false);
  const [isClaimingDaily, setIsClaimingDaily] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [appError, setAppError] = useState<string | null>(null);

  // Theme state: 'night' (default) vs 'day' (cream & light green)
  const [theme, setTheme] = useState<'night' | 'day'>(() => {
    const saved = localStorage.getItem('coffeegold_theme');
    return (saved === 'day' || saved === 'night') ? saved : 'night';
  });

  useEffect(() => {
    localStorage.setItem('coffeegold_theme', theme);
    if (theme === 'day') {
      document.documentElement.classList.add('theme-day');
      document.body.classList.add('theme-day');
    } else {
      document.documentElement.classList.remove('theme-day');
      document.body.classList.remove('theme-day');
    }
  }, [theme]);

  const handleToggleTheme = (newTheme: 'night' | 'day') => {
    setTheme(newTheme);
  };

  // Load initial farm data
  const loadData = useCallback(async () => {
    try {
      setAppError(null);
      const token = authStorage.getToken();
      if (!token) {
        // Auto demo login if no token stored yet
        const demoRes = await api.login('carlossanchez271984@gmail.com', 'demo1234');
        authStorage.setToken(demoRes.token);
        setUser(demoRes.user);
      } else {
        const meRes = await api.getCurrentUser();
        setUser(meRes.user);
      }

      const farmData = await api.getFarmState();
      setPlots(farmData.plots);
      setInventory(farmData.inventory);
      setUser(farmData.user);

      const txData = await api.getTransactions();
      setTransactions(txData.transactions);

      const wthData = await api.getWithdrawals();
      setWithdrawals(wthData.withdrawals);

      // Check daily check-in status
      try {
        const checkInStatus = await api.getDailyCheckInStatus();
        setCheckInStreak(checkInStatus.streak);
        setCanClaimDailyCheckIn(checkInStatus.canClaim);
      } catch (e) {
        console.error('Error fetching check-in status:', e);
      }
    } catch (err: any) {
      console.error('Error loading app data:', err);
      // Fallback reset token if invalid
      if (err.message && err.message.includes('Token')) {
        authStorage.removeToken();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Periodic poll to keep yield counters fresh
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      api.getFarmState().then(res => {
        setPlots(res.plots);
        setUser(res.user);
      }).catch(() => {});
    }, 12000); // Poll every 12 seconds
    return () => clearInterval(interval);
  }, [user]);

  // Auth Handlers
  const handleLogin = async (e: string, p: string) => {
    const res = await api.login(e, p);
    authStorage.setToken(res.token);
    setUser(res.user);
    await loadData();
  };

  const handleRegister = async (e: string, p: string, n: string) => {
    const res = await api.register(e, p, n);
    authStorage.setToken(res.token);
    setUser(res.user);
    await loadData();
  };

  const handleSocialLogin = async (e: string, n: string, provider: 'google' | 'facebook') => {
    const res = await api.socialLogin(e, n, provider);
    authStorage.setToken(res.token);
    setUser(res.user);
    await loadData();
  };

  const handleLogout = () => {
    authStorage.removeToken();
    setUser(null);
    setShowAuthModal(true);
  };

  // Game Action Handlers
  const handleHarvest = async (plotId?: number) => {
    const res = await api.harvest(plotId);
    setUser(res.user);
    setPlots(res.plots);
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleBuyPlant = async (plotId: number, varietyId: string, currency: 'USD' | 'GOLD') => {
    const res = await api.buyPlant(plotId, varietyId, currency);
    setUser(res.user);
    setPlots(prev => prev.map(p => p.id === plotId ? res.plot : p));
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleApplySupply = async (plotId: number, supplyId: string) => {
    const res = await api.applySupply(plotId, supplyId);
    setPlots(prev => prev.map(p => p.id === plotId ? res.plot : p));
    setInventory(res.inventory);
  };

  const handleBuySupply = async (supplyId: string, quantity: number, currency: 'USD' | 'GOLD') => {
    const res = await api.buySupply(supplyId, quantity, currency);
    setUser(res.user);
    setInventory(res.inventory);
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleConvertGold = async (goldAmount: number) => {
    const res = await api.convertGold(goldAmount);
    setUser(res.user);
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleRequestWithdrawal = async (
    amountUSD: number,
    destinationType: 'bank_account' | 'paypal',
    accountDetails: any
  ) => {
    const res = await api.requestWithdrawal(amountUSD, destinationType, accountDetails);
    setUser(res.user);
    setWithdrawals(prev => [res.withdrawal, ...prev]);
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleDepositUSD = async (amountUSD: number, paymentMethod: string) => {
    const res = await api.depositUSD(amountUSD, paymentMethod);
    setUser(res.user);
    const txRes = await api.getTransactions();
    setTransactions(txRes.transactions);
  };

  const handleToggle2FA = async (enabled: boolean) => {
    const res = await api.toggle2FA(enabled);
    setUser(res.user);
  };

  const handleUpdateAvatar = async (avatarUrl: string) => {
    const res = await api.updateAvatar(avatarUrl);
    setUser(res.user);
  };

  const handleClaimDailyCheckIn = async () => {
    try {
      setIsClaimingDaily(true);
      const res = await api.claimDailyCheckIn();
      setUser(res.user);
      setInventory(res.inventory);
      setCanClaimDailyCheckIn(false);
      setCheckInStreak(res.streak);

      setToast({
        id: 'toast_' + Date.now(),
        type: 'reward',
        title: `¡Recompensa Día ${res.streak} Reclamada! 🎁`,
        message: `${res.rewardText} agregada a tu inventario.`
      });

      const txRes = await api.getTransactions();
      setTransactions(txRes.transactions);
    } catch (err: any) {
      setToast({
        id: 'toast_err_' + Date.now(),
        type: 'error',
        title: 'Recompensa Diaria',
        message: err.message || 'No se pudo reclamar la recompensa.'
      });
    } finally {
      setIsClaimingDaily(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-lg shadow-amber-500/20 animate-bounce">
          <Sprout className="w-6 h-6 text-stone-950 font-bold" />
        </div>
        <div className="flex items-center space-x-2 text-stone-400 text-sm font-semibold">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          <span>Cargando Granja Virtual Café Oro...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0c08] text-gray-100 selection:bg-[#eab308] selection:text-[#0c0c08] font-sans">
      {/* Top Navigation */}
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenGuides={() => setShowGuidesModal(true)}
        onOpenSupport={() => setShowSupportModal(true)}
        onOpenDailyCheckIn={() => setShowDailyCheckInModal(true)}
        canClaimDailyCheckIn={canClaimDailyCheckIn}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12">
        {user ? (
          <>
            {activeTab === 'farm' && (
              <FarmGrid
                plots={plots}
                inventory={inventory}
                user={user}
                onHarvest={handleHarvest}
                onBuyPlant={handleBuyPlant}
                onApplySupply={handleApplySupply}
                onOpenShop={() => setActiveTab('shop')}
                onOpenDailyCheckIn={() => setShowDailyCheckInModal(true)}
                canClaimDailyCheckIn={canClaimDailyCheckIn}
              />
            )}

            {activeTab === 'shop' && (
              <ShopModal
                user={user}
                inventory={inventory}
                plots={plots}
                onBuySupply={handleBuySupply}
                onBuyPlantDirect={handleBuyPlant}
                onDepositUSD={handleDepositUSD}
                onRefreshData={loadData}
              />
            )}

            {activeTab === 'wallet' && (
              <WalletModal
                user={user}
                transactions={transactions}
                withdrawals={withdrawals}
                onConvertGold={handleConvertGold}
                onRequestWithdrawal={handleRequestWithdrawal}
                onDepositUSD={handleDepositUSD}
                onRefreshData={loadData}
              />
            )}

            {activeTab === 'profile' && (
              <UserProfileModal
                user={user}
                plots={plots}
                inventory={inventory}
                transactions={transactions}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onToggle2FA={handleToggle2FA}
                onUpdateAvatar={handleUpdateAvatar}
                onLogin={handleLogin}
                onSocialLogin={handleSocialLogin}
                onLogout={handleLogout}
              />
            )}
          </>
        ) : (
          <div className="py-20 text-center max-w-xl mx-auto space-y-6">
            <div className="w-20 h-20 mx-auto rounded-[28px] bg-[#14140f] border border-white/10 flex items-center justify-center text-[#eab308] shadow-[0_0_30px_rgba(234,179,8,0.2)]">
              <Sprout className="w-10 h-10 font-bold" />
            </div>

            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Bienvenido a <span className="text-[#eab308] font-serif italic">CoffeeGold</span>
            </h1>
            <p className="text-gray-400 text-sm leading-relaxed">
              La plataforma Game-Fi interactiva de granja virtual de café. Compra variedades gourmet, cosecha frutos de oro en tiempo real y retira tus ganancias en USD.
            </p>

            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-green-600 hover:bg-green-500 text-white font-bold px-8 py-3.5 rounded-2xl shadow-[0_4px_20px_rgba(22,163,74,0.3)] hover:scale-[1.02] active:scale-95 transition-all text-sm cursor-pointer"
            >
              Comenzar a Cosechar Oro Ahora
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onSocialLogin={handleSocialLogin}
        />
      )}

      {showGuidesModal && (
        <SetupGuidesModal
          onClose={() => setShowGuidesModal(false)}
        />
      )}

      {/* Support Center 24/7 Modal */}
      <SupportModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
        userEmail={user?.email}
        userName={user?.name}
      />

      {/* Daily Check-In Modal */}
      <DailyCheckInModal
        isOpen={showDailyCheckInModal}
        onClose={() => setShowDailyCheckInModal(false)}
        streak={checkInStreak}
        canClaim={canClaimDailyCheckIn}
        onClaim={handleClaimDailyCheckIn}
        isClaiming={isClaimingDaily}
      />

      {/* Floating Support Button 24/7 */}
      <button
        onClick={() => setShowSupportModal(true)}
        className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-stone-950 font-black px-4 py-3 rounded-full shadow-[0_8px_30px_rgba(234,179,8,0.45)] border border-amber-200/50 hover:scale-105 active:scale-95 transition-all flex items-center space-x-2.5 cursor-pointer group"
        title="Soporte y Ayuda 24/7"
      >
        <div className="relative">
          <Headset className="w-5 h-5 text-stone-950 stroke-[2.5] group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-amber-400 animate-pulse" />
        </div>
        <span className="text-xs font-black tracking-tight">Soporte 24/7</span>
      </button>

      {/* Global Notification Toast */}
      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
