import React, { useState } from 'react';
import { User, Transaction, WithdrawalRequest } from '../types';
import {
  Wallet,
  Coins,
  DollarSign,
  ArrowRightLeft,
  CreditCard,
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

interface WalletModalProps {
  user: User;
  transactions: Transaction[];
  withdrawals: WithdrawalRequest[];
  onConvertGold: (goldAmount: number) => Promise<void>;
  onRequestWithdrawal: (
    amountUSD: number,
    destinationType: 'bank_account' | 'paypal',
    accountDetails: { iban?: string; bankName?: string; accountHolder?: string; paypalEmail?: string }
  ) => Promise<void>;
  onDepositUSD?: (amountUSD: number, paymentMethod: string) => Promise<void>;
  onRefreshData: () => Promise<void>;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  user,
  transactions,
  withdrawals,
  onConvertGold,
  onRequestWithdrawal,
  onDepositUSD,
  onRefreshData
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'withdraw' | 'convert'>('overview');
  
  // Convert state
  const [convertGoldInput, setConvertGoldInput] = useState<string>('1000');
  const [isConverting, setIsConverting] = useState<boolean>(false);

  // Withdraw state
  const [withdrawAmountUSD, setWithdrawAmountUSD] = useState<string>('20');
  const [destinationType, setDestinationType] = useState<'bank_account' | 'paypal'>('bank_account');
  // Load saved payout card details from localStorage if available
  const [iban, setIban] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`saved_payout_card_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.iban) return parsed.iban;
      }
    } catch (e) {}
    return '4532 8812 9012 3456';
  });

  const [bankName, setBankName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`saved_payout_card_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.bankName) return parsed.bankName;
      }
    } catch (e) {}
    return 'Banco Santander';
  });

  const [accountHolder, setAccountHolder] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`saved_payout_card_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.accountHolder) return parsed.accountHolder;
      }
    } catch (e) {}
    return user.name;
  });

  const [savePayoutCard, setSavePayoutCard] = useState<boolean>(true);
  const [paypalEmail, setPaypalEmail] = useState<string>(user.email);
  const [isWithdrawing, setIsWithdrawing] = useState<boolean>(false);
  const [isRefreshingManual, setIsRefreshingManual] = useState<boolean>(false);

  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const handleManualRefresh = async () => {
    setIsRefreshingManual(true);
    setFeedbackError(null);
    setFeedbackSuccess(null);
    try {
      await onRefreshData();
      setFeedbackSuccess('¡Saldo actualizado correctamente con tus datos más recientes!');
    } catch (err: any) {
      setFeedbackError('Error al actualizar el saldo.');
    } finally {
      setIsRefreshingManual(false);
    }
  };

  // Calculations for withdrawal
  const numWithdrawUSD = parseFloat(withdrawAmountUSD) || 0;
  const withdrawalFee = Math.round((numWithdrawUSD * 0.025) * 100) / 100;
  const netWithdrawUSD = Math.max(0, numWithdrawUSD - withdrawalFee);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setFeedbackSuccess(null);
    const amount = parseInt(convertGoldInput, 10);
    if (isNaN(amount) || amount <= 0) {
      setFeedbackError('Ingresa un monto válido de monedas de oro.');
      return;
    }
    setIsConverting(true);
    try {
      await onConvertGold(amount);
      setFeedbackSuccess(`¡Conversión exitosa! Convertiste ${amount} Oro en $${(amount / 100).toFixed(2)} USD.`);
      setConvertGoldInput('');
      await onRefreshData();
    } catch (err: any) {
      setFeedbackError(err.message || 'Error en la conversión.');
    } finally {
      setIsConverting(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setFeedbackSuccess(null);

    if (numWithdrawUSD < 10) {
      setFeedbackError('El monto mínimo para retirar es de $10.00 USD.');
      return;
    }

    if (user.usdBalance < numWithdrawUSD) {
      setFeedbackError(`Saldo insuficiente en tu cuenta USD ($${user.usdBalance.toFixed(2)} USD disponible).`);
      return;
    }

    setIsWithdrawing(true);
    try {
      if (destinationType === 'bank_account' && savePayoutCard) {
        localStorage.setItem(
          `saved_payout_card_${user.id}`,
          JSON.stringify({ iban, bankName, accountHolder })
        );
      }
      await onRequestWithdrawal(numWithdrawUSD, destinationType, {
        iban: destinationType === 'bank_account' ? iban : undefined,
        bankName: destinationType === 'bank_account' ? bankName : undefined,
        accountHolder: destinationType === 'bank_account' ? accountHolder : undefined,
        paypalEmail: destinationType === 'paypal' ? paypalEmail : undefined
      });
      setFeedbackSuccess(`¡Solicitud de retiro enviada con éxito! Tu transferencia de $${netWithdrawUSD.toFixed(2)} USD ha sido procesada y se enviará a tu ${destinationType === 'bank_account' ? 'tarjeta/cuenta bancaria vinculada' : 'cuenta de PayPal'}.`);
      await onRefreshData();
    } catch (err: any) {
      setFeedbackError(err.message || 'Error al solicitar el retiro.');
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Wallet Banner - Bento Hero Cell */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-[#eab308] text-xs font-bold uppercase tracking-widest mb-1">
              <Wallet className="w-4 h-4" />
              <span>Billetera y Centro de Pagos</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Cartera de <span className="text-[#eab308] font-serif italic">Oro & Retiros USD</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1 max-w-xl">
              Gestiona tus ganancias de café en oro, realiza conversiones a USD y retira dinero directamente a tu cuenta bancaria o PayPal.
            </p>
          </div>

          <button
            onClick={handleManualRefresh}
            disabled={isRefreshingManual}
            className="px-5 py-3 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:brightness-110 text-stone-950 rounded-2xl flex items-center space-x-2 text-xs font-black shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer border border-amber-300 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 text-stone-950 ${isRefreshingManual ? 'animate-spin' : ''}`} />
            <span>{isRefreshingManual ? 'Actualizando...' : 'Actualizar Saldo'}</span>
          </button>
        </div>

        {/* Balances Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {/* Gold Balance */}
          <div className="bg-[#0c0c08] border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-inner">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/20 flex items-center justify-center text-[#eab308]">
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Oro Virtual Acumulado</span>
                <div className="text-xl font-bold text-[#eab308]">
                  {user.goldBalance.toLocaleString()} <span className="text-xs text-gray-400 font-normal">G</span>
                </div>
              </div>
            </div>
          </div>

          {/* USD Equivalent */}
          <div className="bg-[#0c0c08] border border-green-500/20 rounded-2xl p-4 flex items-center justify-between shadow-inner">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Valor en USD (100 G = $1)</span>
                <div className="text-xl font-bold text-green-400">
                  ${(user.goldBalance / user.goldExchangeRate).toFixed(2)} <span className="text-xs text-gray-400 font-normal">USD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Direct USD Balance */}
          <div className="bg-[#0c0c08] border border-blue-500/20 rounded-2xl p-4 flex items-center justify-between shadow-inner sm:col-span-2 lg:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Saldo USD Retirable</span>
                <div className="text-xl font-bold text-blue-400">
                  ${user.usdBalance.toFixed(2)} <span className="text-xs text-gray-400 font-normal">USD</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Tabs Navigation */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/5">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Historial de Transacciones
          </button>
          <button
            onClick={() => setActiveTab('convert')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
              activeTab === 'convert'
                ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-[#eab308]" />
            <span>Convertir Oro a USD</span>
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer ${
              activeTab === 'withdraw'
                ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-green-400" />
            <span>Retirar Dinero Real</span>
          </button>
        </div>
      </div>

      {feedbackSuccess && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{feedbackSuccess}</span>
        </div>
      )}

      {feedbackError && (
        <div className="bg-rose-950/80 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{feedbackError}</span>
        </div>
      )}

      {/* CONVERT TAB */}
      {activeTab === 'convert' && (
        <div className="bg-stone-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl max-w-xl mx-auto space-y-4">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-stone-100">Conversor de Oro a USD</h3>
              <p className="text-xs text-stone-400">Tasa de conversión fija: 100 Monedas de Oro = $1.00 USD</p>
            </div>
          </div>

          <form onSubmit={handleConvert} className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-stone-300 block mb-1">
                Monedas de Oro a Convertir
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="100"
                  step="100"
                  value={convertGoldInput}
                  onChange={e => setConvertGoldInput(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-3 px-4 text-stone-100 text-lg font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="absolute right-4 top-3 text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg">
                  ORO
                </span>
              </div>
            </div>

            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 flex justify-between items-center text-sm">
              <span className="text-stone-400">Recibirás en tu Saldo USD:</span>
              <span className="text-xl font-extrabold text-emerald-400">
                ${((parseInt(convertGoldInput, 10) || 0) / 100).toFixed(2)} USD
              </span>
            </div>

            <button
              type="submit"
              disabled={isConverting}
              className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-stone-950 font-extrabold py-3.5 rounded-2xl shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              {isConverting ? 'Procesando Conversión...' : 'Confirmar Conversión Instantánea'}
            </button>
          </form>
        </div>
      )}

      {/* WITHDRAW TAB */}
      {activeTab === 'withdraw' && (
        <div className="bg-stone-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl max-w-2xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-stone-100">Solicitud de Retiro a Dinero Real</h3>
                <p className="text-xs text-stone-400">Retiro mínimo: $10.00 USD. Comisión de procesamiento: 2.5%</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshingManual}
              className="px-3.5 py-2 bg-stone-950 border border-amber-500/30 hover:bg-stone-800 text-amber-400 rounded-xl flex items-center space-x-2 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRefreshingManual ? 'animate-spin' : ''}`} />
              <span>{isRefreshingManual ? 'Actualizando...' : 'Actualizar Saldo'}</span>
            </button>
          </div>

          <form onSubmit={handleWithdraw} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-300 block mb-1">
                Monto en USD a Retirar
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="10"
                  step="1"
                  value={withdrawAmountUSD}
                  onChange={e => setWithdrawAmountUSD(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-3 px-4 text-stone-100 text-lg font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="absolute right-4 top-3 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg">
                  USD
                </span>
              </div>
            </div>

            {/* Destination Selection */}
            <div>
              <label className="text-xs font-bold text-stone-300 block mb-2">
                Método de Destino de Fondos
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDestinationType('bank_account')}
                  className={`p-3 rounded-2xl border flex items-center space-x-3 transition-all ${
                    destinationType === 'bank_account'
                      ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                      : 'border-stone-800 bg-stone-950 text-stone-400 hover:border-stone-700'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                  <div className="text-left">
                    <div className="text-xs font-bold">Cuenta Bancaria</div>
                    <div className="text-[10px] text-stone-400">IBAN / CLABE / SWIFT</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDestinationType('paypal')}
                  className={`p-3 rounded-2xl border flex items-center space-x-3 transition-all ${
                    destinationType === 'paypal'
                      ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                      : 'border-stone-800 bg-stone-950 text-stone-400 hover:border-stone-700'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <div className="text-left">
                    <div className="text-xs font-bold">PayPal</div>
                    <div className="text-[10px] text-stone-400">Transferencia Directa</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Destination details form */}
            {destinationType === 'bank_account' ? (
              <div className="space-y-3 bg-stone-950 p-4 rounded-2xl border border-stone-800 text-xs">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <div className="flex items-center space-x-2 text-amber-400 font-bold">
                    <CreditCard className="w-4 h-4" />
                    <span>Datos de tu Tarjeta Bancaria / Cuenta para Recibir Pagos</span>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] font-bold">
                    Cobro Directo
                  </span>
                </div>

                <div>
                  <label className="text-stone-400 block mb-1 font-semibold">Número de Tarjeta de Débito/Crédito o IBAN / CLABE</label>
                  <input
                    type="text"
                    value={iban}
                    placeholder="4532 8812 9012 3456 o ES91 2100..."
                    onChange={e => setIban(e.target.value)}
                    className="w-full bg-stone-900 border border-stone-800 rounded-xl py-2 px-3 text-stone-100 font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-stone-400 block mb-1 font-semibold">Banco Emisor</label>
                    <input
                      type="text"
                      value={bankName}
                      placeholder="Ej. BBVA, Santander, Bank of America"
                      onChange={e => setBankName(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-800 rounded-xl py-2 px-3 text-stone-100 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-stone-400 block mb-1 font-semibold">Titular de la Tarjeta / Cuenta</label>
                    <input
                      type="text"
                      value={accountHolder}
                      placeholder="Ej. Carlos Sánchez"
                      onChange={e => setAccountHolder(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-800 rounded-xl py-2 px-3 text-stone-100 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={savePayoutCard}
                      onChange={e => setSavePayoutCard(e.target.checked)}
                      className="rounded border-stone-800 bg-stone-900 text-amber-500 focus:ring-amber-500"
                    />
                    <span className="text-stone-300 text-[11px]">Vincular y guardar como tarjeta de cobro predeterminada</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem(
                        `saved_payout_card_${user.id}`,
                        JSON.stringify({ iban, bankName, accountHolder })
                      );
                      setFeedbackSuccess('¡Tarjeta Bancaria vinculada con éxito! Todos tus retiros y pagos se enviarán a esta tarjeta.');
                    }}
                    className="text-[11px] font-bold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                  >
                    Vincular Tarjeta Ahora
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 text-xs">
                <label className="text-stone-400 block mb-1 font-semibold">Correo Electrónico de PayPal para Recibir Pagos</label>
                <input
                  type="email"
                  value={paypalEmail}
                  onChange={e => setPaypalEmail(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-xl py-2 px-3 text-stone-100 text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            {/* Breakdown summary */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-800 space-y-1 text-xs">
              <div className="flex justify-between text-stone-400">
                <span>Monto Solicitado:</span>
                <span className="font-bold text-stone-200">${numWithdrawUSD.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between text-stone-400">
                <span>Comisión de Servicio (2.5%):</span>
                <span className="font-bold text-rose-400">-${withdrawalFee.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between text-stone-200 pt-2 border-t border-stone-800 text-sm font-extrabold">
                <span>Monto Neto a Recibir:</span>
                <span className="text-emerald-400">${netWithdrawUSD.toFixed(2)} USD</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isWithdrawing}
              className="w-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-500 text-stone-950 font-extrabold py-3.5 rounded-2xl shadow-lg hover:brightness-110 transition-all cursor-pointer"
            >
              {isWithdrawing ? 'Procesando Solicitud...' : 'Solicitar Retiro a Dinero Real'}
            </button>
          </form>
        </div>
      )}

      {/* OVERVIEW / HISTORY TABLE TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Withdrawals Requests List */}
          <div className="bg-stone-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-stone-100 mb-3 flex items-center space-x-2">
              <Send className="w-5 h-5 text-amber-400" />
              <span>Solicitudes de Retiro a Cuentas</span>
            </h3>

            <div className="mb-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 text-xs text-amber-200/90 flex items-start space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-300 font-bold block mb-0.5">¿Qué significa el estado "Pendiente" (Pending)?</strong>
                Significa que tu solicitud de retiro ha sido registrada correctamente. El sistema está validando la transferencia bancaria para abonar el dinero a tu tarjeta o cuenta PayPal vinculada.
              </div>
            </div>

            {withdrawals.length === 0 ? (
              <p className="text-xs text-stone-500 italic">No has realizado ninguna solicitud de retiro aún.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-stone-300">
                  <thead className="bg-stone-950 text-stone-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Referencia</th>
                      <th className="p-3">Destino</th>
                      <th className="p-3">Bruto USD</th>
                      <th className="p-3">Comisión</th>
                      <th className="p-3">Neto USD</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800">
                    {withdrawals.map(w => (
                      <tr key={w.id} className="hover:bg-stone-800/40">
                        <td className="p-3 font-mono text-amber-300">{w.txHashOrRef || w.id}</td>
                        <td className="p-3 capitalize">{w.destinationType.replace('_', ' ')}</td>
                        <td className="p-3 font-bold">${w.amountUSD.toFixed(2)}</td>
                        <td className="p-3 text-rose-400">-${w.feeUSD.toFixed(2)}</td>
                        <td className="p-3 font-extrabold text-emerald-400">${w.netUSD.toFixed(2)}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase border ${
                            w.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : w.status === 'processing'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                              : w.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          }`}>
                            {w.status === 'pending' && 'Pendiente (En Proceso)'}
                            {w.status === 'processing' && 'Enviando a Banco'}
                            {w.status === 'completed' && 'Completado'}
                            {w.status === 'rejected' && 'Rechazado'}
                          </span>
                        </td>
                        <td className="p-3 text-stone-400">{new Date(w.requestedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Transactions Log */}
          <div className="bg-stone-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-stone-100 mb-4 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <span>Historial de Movimientos</span>
            </h3>

            {transactions.length === 0 ? (
              <p className="text-xs text-stone-500 italic">Sin transacciones registradas.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-stone-300">
                  <thead className="bg-stone-950 text-stone-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Concepto</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Monto USD</th>
                      <th className="p-3">Monto Oro</th>
                      <th className="p-3">Método</th>
                      <th className="p-3">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800">
                    {transactions.map(t => (
                      <tr key={t.id} className="hover:bg-stone-800/40">
                        <td className="p-3 font-medium text-stone-200">{t.referenceNote}</td>
                        <td className="p-3 uppercase font-bold text-amber-400">{t.type}</td>
                        <td className="p-3 font-bold text-emerald-400">
                          {t.amountUSD > 0 ? `$${t.amountUSD.toFixed(2)}` : '-'}
                        </td>
                        <td className="p-3 font-bold text-amber-300">
                          {t.amountGold > 0 ? `${t.amountGold} Oro` : '-'}
                        </td>
                        <td className="p-3 uppercase text-[10px] text-stone-400">{t.paymentMethod || 'Sistema'}</td>
                        <td className="p-3 text-stone-400">{new Date(t.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
