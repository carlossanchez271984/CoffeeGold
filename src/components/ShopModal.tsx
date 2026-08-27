import React, { useState } from 'react';
import { CoffeeVariety, SupplyItem, InventoryItem, User, FarmPlot } from '../types';
import { COFFEE_VARIETIES, SUPPLY_ITEMS } from '../server/catalogData';
import caturraImg from '../assets/images/caturra_plant_1786088145416.jpg';
import robustaImg from '../assets/images/robusta_plant_1786088489951.jpg';
import arabicaImg from '../assets/images/arabica_plant_1786088505728.jpg';
import bourbonImg from '../assets/images/bourbon_plant_1786088517299.jpg';
import geshaImg from '../assets/images/gesha_plant_1786088533403.jpg';
import waterImg from '../assets/images/water_supply_realistic_1786089124438.jpg';
import fertilizerImg from '../assets/images/fertilizer_supply_realistic_1786089162309.jpg';
import soilImg from '../assets/images/soil_supply_realistic_1786089174534.jpg';
import seedImg from '../assets/images/seed_supply_realistic_1786089184908.jpg';
import goldCoinsImg from '../assets/images/gold_coins_realistic_1786090796076.jpg';
import {
  ShoppingBag,
  Coins,
  DollarSign,
  Droplets,
  Sprout,
  Zap,
  Check,
  AlertTriangle,
  Package,
  Sparkles,
  Layers,
  Filter,
  CreditCard,
  Plus
} from 'lucide-react';

interface ShopModalProps {
  user: User;
  inventory: InventoryItem[];
  plots?: FarmPlot[];
  onBuySupply: (supplyId: string, quantity: number, currency: 'USD' | 'GOLD') => Promise<void>;
  onBuyPlantDirect?: (plotId: number, varietyId: string, currency: 'USD' | 'GOLD') => Promise<void>;
  onDepositUSD?: (amountUSD: number, paymentMethod: 'stripe' | 'paypal') => Promise<void>;
  onRefreshData?: () => Promise<void>;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  user,
  inventory,
  plots = [],
  onBuySupply,
  onBuyPlantDirect,
  onDepositUSD,
  onRefreshData
}) => {
  const [activeCategory, setActiveCategory] = useState<'varieties' | 'supplies' | 'deposits'>('varieties');
  const [supplyFilter, setSupplyFilter] = useState<'all' | 'water' | 'fertilizer' | 'soil' | 'seed'>('all');
  const [varietyFilter, setVarietyFilter] = useState<'all' | 'Común' | 'Rara' | 'Épica' | 'Legendaria' | 'Mítica'>('all');
  const [loadingSupplyId, setLoadingSupplyId] = useState<string | null>(null);
  const [loadingVarietyKey, setLoadingVarietyKey] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Selected plot for direct planting
  const [selectedPlotId, setSelectedPlotId] = useState<number>(() => {
    if (plots && plots.length > 0) {
      const empty = plots.find(p => !p.plantVarietyId);
      return empty ? empty.id : plots[0].id;
    }
    return 1;
  });

  const handleBuyPlant = async (varietyId: string, varietyName: string, currency: 'USD' | 'GOLD') => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoadingVarietyKey(`${varietyId}-${currency}`);
    try {
      if (onBuyPlantDirect) {
        await onBuyPlantDirect(selectedPlotId, varietyId, currency);
        const targetPlot = plots.find(p => p.id === selectedPlotId);
        const plotNumStr = targetPlot ? `#${targetPlot.plotNumber}` : `#${selectedPlotId}`;
        setSuccessMessage(`¡Variedad ${varietyName} sembrada con éxito en la Parcela ${plotNumStr}!`);
        setTimeout(() => setSuccessMessage(null), 4000);
        if (onRefreshData) {
          await onRefreshData();
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al sembrar la variedad de café.');
    } finally {
      setLoadingVarietyKey(null);
    }
  };

  // Recargas (Deposit) State
  const [depositAmountUSD, setDepositAmountUSD] = useState<string>('25');
  const [depositPaymentMethod, setDepositPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [isDepositing, setIsDepositing] = useState<boolean>(false);

  // Card linking fields
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardHolder, setCardHolder] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvc, setCardCvc] = useState<string>('');
  const [saveCard, setSaveCard] = useState<boolean>(true);

  // PayPal authentication fields
  const [paypalDepositEmail, setPaypalDepositEmail] = useState<string>(user.email || '');
  const [paypalDepositPassword, setPaypalDepositPassword] = useState<string>('');

  const handleDeposit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const amount = parseFloat(depositAmountUSD);
    if (isNaN(amount) || amount <= 0) {
      setErrorMessage('Ingresa una cantidad válida de Oros.');
      return;
    }

    if (depositPaymentMethod === 'stripe') {
      if (!cardNumber.trim() || !cardHolder.trim() || !cardExpiry.trim() || !cardCvc.trim()) {
        setErrorMessage('Por favor completa todos los campos para vincular tu tarjeta bancaria (Número, Titular, Expiración y CVC).');
        return;
      }
    } else if (depositPaymentMethod === 'paypal') {
      if (!paypalDepositEmail.trim()) {
        setErrorMessage('Por favor ingresa tu correo electrónico de PayPal para la recarga.');
        return;
      }
    }

    setIsDepositing(true);
    try {
      if (onDepositUSD) {
        await onDepositUSD(amount, depositPaymentMethod);
      }
      const methodLabel = depositPaymentMethod === 'stripe' ? 'Tarjeta Bancaria Vinculada' : 'PayPal';
      const goldGained = Math.round(amount * 100);
      setSuccessMessage(`¡Recarga de ${goldGained.toLocaleString('es-ES')} Oros procesada con éxito mediante ${methodLabel}! Se han añadido a tu saldo.`);
      setPaypalDepositPassword('');
      if (onRefreshData) {
        await onRefreshData();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al procesar la recarga de Oros.');
    } finally {
      setIsDepositing(false);
    }
  };

  const handleBuySupply = async (supplyId: string, currency: 'USD' | 'GOLD') => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoadingSupplyId(supplyId);
    try {
      await onBuySupply(supplyId, 1, currency);
      setSuccessMessage('¡Insumo adquirido exitosamente y guardado en tu inventario!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al comprar insumo.');
    } finally {
      setLoadingSupplyId(null);
    }
  };

  const filteredSupplies = SUPPLY_ITEMS.filter(s => {
    if (supplyFilter === 'all') return true;
    return s.type === supplyFilter;
  });

  const filteredVarieties = COFFEE_VARIETIES.filter(v => {
    if (varietyFilter === 'all') return true;
    return v.rarity === varietyFilter;
  });

  const getSupplyBadge = (type: string) => {
    switch (type) {
      case 'water':
        return (
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center space-x-1">
            <Droplets className="w-3 h-3 text-blue-400" />
            <span>Agua de Riego</span>
          </span>
        );
      case 'fertilizer':
        return (
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 flex items-center space-x-1">
            <Zap className="w-3 h-3 text-green-400" />
            <span>Abono / Nutrientes</span>
          </span>
        );
      case 'soil':
        return (
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center space-x-1">
            <Layers className="w-3 h-3 text-amber-400" />
            <span>Tierra y Sustrato</span>
          </span>
        );
      case 'seed':
        return (
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center space-x-1">
            <Sprout className="w-3 h-3 text-purple-400" />
            <span>Semilla Especial</span>
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20">
            Insumo
          </span>
        );
    }
  };

  const getRarityBadgeStyle = (rarity: string) => {
    switch (rarity) {
      case 'Común':
        return 'bg-amber-500/10 text-[#eab308] border-[#eab308]/20';
      case 'Rara':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Épica':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Legendaria':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Mítica':
        return 'bg-amber-400/20 text-yellow-300 border-amber-400/40 font-black animate-pulse';
      default:
        return 'bg-white/10 text-gray-300 border-white/20';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner - Bento Cell */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-[#eab308] text-xs font-bold uppercase tracking-widest mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span>Tienda e Insumos de Granja</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Catálogo de <span className="text-[#eab308] font-serif italic">Café e Insumos</span>
            </h1>
            <p className="text-gray-400 text-sm mt-1 max-w-xl">
              Adquiere mejores plantas de café, abonos de calidad, tierras ricas en minerales y agua purificada para maximizar tu producción de oro.
            </p>
          </div>

          {/* User Balances Header */}
          <div className="flex items-center space-x-3 bg-[#0c0c08] p-4 rounded-2xl border border-white/10">
            <div className="text-right">
              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Saldo Disponible</div>
              <div className="text-sm font-extrabold text-[#eab308]">{user.goldBalance.toLocaleString()} G</div>
              <div className="text-xs font-bold text-green-400">${user.usdBalance.toFixed(2)} USD</div>
            </div>
          </div>
        </div>

        {/* Main Category Switcher */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-white/5">
          <button
            onClick={() => setActiveCategory('deposits')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center space-x-2 cursor-pointer ${
              activeCategory === 'deposits'
                ? 'bg-[#eab308] text-[#0c0c08] shadow-lg scale-105'
                : 'bg-[#eab308]/10 text-[#eab308] border border-[#eab308]/30 hover:bg-[#eab308]/20'
            }`}
          >
            <Coins className="w-4 h-4 text-[#0c0c08]" />
            <span>Recargas de Oro (Paquetes)</span>
          </button>
          <button
            onClick={() => setActiveCategory('varieties')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeCategory === 'varieties'
                ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sprout className="w-4 h-4 text-[#eab308]" />
            <span>Variedades de Café ({COFFEE_VARIETIES.length})</span>
          </button>
          <button
            onClick={() => setActiveCategory('supplies')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeCategory === 'supplies'
                ? 'bg-white/10 text-white border border-white/10 shadow-sm'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Droplets className="w-4 h-4 text-blue-400" />
            <span>Insumos y Mantenimiento ({SUPPLY_ITEMS.length})</span>
          </button>
        </div>

        {/* Sub-Filters */}
        {activeCategory === 'supplies' && (
          <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-white/5 text-xs">
            <span className="text-[11px] text-gray-500 font-bold flex items-center space-x-1 mr-2">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span>Filtrar por Tipo:</span>
            </span>
            <button
              onClick={() => setSupplyFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                supplyFilter === 'all'
                  ? 'bg-[#eab308] text-black shadow-sm'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              Todos ({SUPPLY_ITEMS.length})
            </button>
            <button
              onClick={() => setSupplyFilter('water')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                supplyFilter === 'water'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <Droplets className="w-3 h-3 text-blue-400" />
              <span>Agua</span>
            </button>
            <button
              onClick={() => setSupplyFilter('fertilizer')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                supplyFilter === 'fertilizer'
                  ? 'bg-green-600 text-white shadow-sm'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <Zap className="w-3 h-3 text-green-400" />
              <span>Abono</span>
            </button>
            <button
              onClick={() => setSupplyFilter('soil')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                supplyFilter === 'soil'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3 text-amber-400" />
              <span>Tierra</span>
            </button>
            <button
              onClick={() => setSupplyFilter('seed')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
                supplyFilter === 'seed'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <Sprout className="w-3 h-3 text-purple-400" />
              <span>Semillas</span>
            </button>
          </div>
        )}

        {activeCategory === 'varieties' && (
          <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-white/5 text-xs">
            <span className="text-[11px] text-gray-500 font-bold flex items-center space-x-1 mr-2">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span>Filtrar Rareza:</span>
            </span>
            {(['all', 'Común', 'Rara', 'Épica', 'Legendaria', 'Mítica'] as const).map(rarity => (
              <button
                key={rarity}
                onClick={() => setVarietyFilter(rarity)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  varietyFilter === rarity
                    ? 'bg-[#eab308] text-black shadow-sm'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {rarity === 'all' ? `Todas (${COFFEE_VARIETIES.length})` : rarity}
              </button>
            ))}
          </div>
        )}
      </div>

      {successMessage && (
        <div className="bg-green-950/80 border border-green-500/40 text-green-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <Check className="w-5 h-5 text-green-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-950/80 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* VARIETIES CATALOG */}
      {activeCategory === 'varieties' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVarieties.map(variety => {
              const getPlantImg = (id: string, customImg?: string) => {
                if (id === 'caturra') return caturraImg;
                if (id === 'robusta' || id === 'liberica') return robustaImg;
                if (id === 'arabica' || id === 'catuai') return arabicaImg;
                if (id === 'bourbon' || id === 'maragogipe' || id === 'pacamara') return bourbonImg;
                if (id === 'gesha' || id === 'geisha_black' || id === 'java_exotic' || id === 'kopi_luwak') return geshaImg;
                return customImg || arabicaImg;
              };

              const plantImgSrc = getPlantImg(variety.id, variety.image);

              return (
                <div
                  key={variety.id}
                  className="bg-[#14140f] border border-white/5 hover:border-white/10 rounded-[28px] p-5 flex flex-col justify-between shadow-xl transition-all duration-300 hover:-translate-y-1 group"
                >
                  <div>
                    {plantImgSrc && (
                      <div className="relative w-full h-40 mb-3 rounded-2xl overflow-hidden bg-[#0c0c08] border border-white/10 flex items-center justify-center">
                        <img
                          src={plantImgSrc}
                          alt={variety.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#14140f] via-transparent to-transparent opacity-80" />
                        <span className="absolute bottom-2 left-2 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/70 text-[#eab308] border border-[#eab308]/30 backdrop-blur-md">
                          Planta Viva
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border ${getRarityBadgeStyle(variety.rarity)}`}>
                        {variety.rarity}
                      </span>
                      <span className="text-xs font-bold text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full">
                        +{variety.roiDailyPct}% ROI
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-white">{variety.name}</h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{variety.description}</p>

                    <div className="my-3 bg-[#0c0c08] p-2.5 rounded-2xl border border-white/5 space-y-1 text-xs">
                      <div className="flex justify-between text-gray-400">
                        <span>Producción Base:</span>
                        <strong className="text-[#eab308]">{variety.baseYieldGoldPerHour.toLocaleString()} G / hora</strong>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Ciclo Cosecha:</span>
                        <strong className="text-gray-200">Cada {variety.harvestCycleMinutes} mins</strong>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Distintivo:</span>
                        <strong className="text-amber-300">{variety.badge}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/5">
                    {/* Precio Sembrado y Botones con Montos Claros */}
                    <div className="bg-[#0c0c08] p-2.5 rounded-xl border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-300">
                        <span className="flex items-center space-x-1 text-amber-300 font-extrabold text-[11px]">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Precio Sembrado:</span>
                        </span>
                        <div className="flex items-center space-x-1.5 text-xs font-black">
                          <span className="text-green-400">${variety.priceUSD.toFixed(2)} USD</span>
                          <span className="text-gray-500">/</span>
                          <span className="text-[#eab308]">{variety.priceGold.toLocaleString()} G</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <button
                          onClick={() => handleBuyPlant(variety.id, variety.name, 'USD')}
                          disabled={loadingVarietyKey === `${variety.id}-USD`}
                          className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-extrabold text-xs py-2 px-2 rounded-xl shadow-md hover:scale-[1.02] active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-50"
                        >
                          <span className="text-[9px] uppercase tracking-wider text-green-200 flex items-center space-x-1">
                            <DollarSign className="w-3 h-3 text-white" />
                            <span>Sembrar USD</span>
                          </span>
                          <span className="text-xs font-black">${variety.priceUSD.toFixed(2)} USD</span>
                        </button>

                        <button
                          onClick={() => handleBuyPlant(variety.id, variety.name, 'GOLD')}
                          disabled={loadingVarietyKey === `${variety.id}-GOLD`}
                          className="bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 text-stone-950 font-extrabold text-xs py-2 px-2 rounded-xl shadow-md hover:scale-[1.02] active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-50"
                        >
                          <span className="text-[9px] uppercase tracking-wider text-stone-900 font-bold flex items-center space-x-1">
                            <Coins className="w-3 h-3 text-stone-950" />
                            <span>Sembrar Oro</span>
                          </span>
                          <span className="text-xs font-black">{variety.priceGold.toLocaleString()} G</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
      )}

      {/* SUPPLIES CATALOG */}
      {activeCategory === 'supplies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSupplies.map(supply => {
            const userInv = inventory.find(i => i.supplyId === supply.id);
            const userOwnedQty = userInv ? userInv.quantity : 0;

            const getSupplyImg = (type: string, customImg?: string) => {
              if (type === 'water') return waterImg;
              if (type === 'fertilizer') return fertilizerImg;
              if (type === 'soil') return soilImg;
              if (type === 'seed') return seedImg;
              return customImg || waterImg;
            };

            const supplyImgSrc = getSupplyImg(supply.type, supply.image);

            return (
              <div
                key={supply.id}
                className="bg-[#14140f] border border-white/5 hover:border-white/10 rounded-[28px] p-6 flex flex-col justify-between shadow-xl transition-all group"
              >
                <div>
                  {supplyImgSrc && (
                    <div className="relative w-full h-40 mb-4 rounded-2xl overflow-hidden bg-[#0c0c08] border border-white/10 flex items-center justify-center">
                      <img
                        src={supplyImgSrc}
                        alt={supply.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14140f] via-transparent to-transparent opacity-80" />
                      <span className="absolute bottom-2 left-2 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/70 text-blue-300 border border-blue-500/30 backdrop-blur-md">
                        Insumo Real
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-3">
                    {getSupplyBadge(supply.type)}
                    <span className="text-xs font-bold text-gray-300 bg-white/5 px-2.5 py-1 rounded-full border border-white/10 flex items-center space-x-1">
                      <Package className="w-3 h-3 text-[#eab308]" />
                      <span>Tienes: {userOwnedQty}</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-white">{supply.name}</h3>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">{supply.description}</p>

                  <div className="my-4 bg-[#0c0c08] p-3 rounded-2xl border border-white/5 space-y-1 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Aumento de Cosecha:</span>
                      <strong className="text-green-400">+{supply.boostPercent}%</strong>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Duración del Efecto:</span>
                      <strong className="text-[#eab308]">{supply.durationHours} Horas</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="bg-[#0c0c08] p-2.5 rounded-xl border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-300">
                      <span className="flex items-center space-x-1 text-amber-300 font-extrabold text-[11px]">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Precio Insumo:</span>
                      </span>
                      <div className="flex items-center space-x-1.5 text-xs font-black">
                        <span className="text-green-400">${supply.priceUSD.toFixed(2)} USD</span>
                        <span className="text-gray-500">/</span>
                        <span className="text-[#eab308]">{supply.priceGold.toLocaleString()} G</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        onClick={() => handleBuySupply(supply.id, 'USD')}
                        disabled={loadingSupplyId === supply.id}
                        className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-extrabold text-xs py-2 px-2 rounded-xl shadow-md hover:scale-[1.02] active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-50"
                      >
                        <span className="text-[9px] uppercase tracking-wider text-green-200 flex items-center space-x-1">
                          <DollarSign className="w-3 h-3 text-white" />
                          <span>Comprar USD</span>
                        </span>
                        <span className="text-xs font-black">${supply.priceUSD.toFixed(2)} USD</span>
                      </button>

                      <button
                        onClick={() => handleBuySupply(supply.id, 'GOLD')}
                        disabled={loadingSupplyId === supply.id}
                        className="bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:brightness-110 text-stone-950 font-extrabold text-xs py-2 px-2 rounded-xl shadow-md hover:scale-[1.02] active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer disabled:opacity-50"
                      >
                        <span className="text-[9px] uppercase tracking-wider text-stone-900 font-bold flex items-center space-x-1">
                          <Coins className="w-3 h-3 text-stone-950" />
                          <span>Comprar Oro</span>
                        </span>
                        <span className="text-xs font-black">{supply.priceGold.toLocaleString()} G</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {/* RECARGAS DE ORO TAB */}
      {activeCategory === 'deposits' && (
        <div className="bg-[#14140f] border border-[#eab308]/30 rounded-[28px] p-6 shadow-2xl max-w-2xl mx-auto space-y-6">
          
          {/* Gold Banner */}
          <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-amber-500/30 shadow-lg flex items-end p-5 bg-black/60 group">
            <img
              src={goldCoinsImg}
              alt="Oros Virtuales"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14140f] via-[#14140f]/60 to-transparent" />
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-500 text-stone-950 font-mono">
                Sección Oficial de Recargas
              </span>
              <h3 className="text-lg font-black text-amber-300 drop-shadow">
                Recarga Paquetes de Oros para Comprar Plantas e Insumos
              </h3>
              <p className="text-xs text-stone-300 max-w-lg">
                Usa tus Oros en la tienda para adquirir plantas de café de diferente nivel (Caturra, Robusta, Arábica, Bourbon, Geisha) e insumos agrícolas para cosechar más Oros continuamente.
              </p>
            </div>
          </div>

          <form onSubmit={handleDeposit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-amber-400 block">
                  1. Selecciona tu Paquete de Oros
                </label>
                <span className="text-xs font-bold text-gray-300">
                  Total a pagar: <strong className="text-green-400">${(parseFloat(depositAmountUSD) || 0).toFixed(2)} USD</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                {[
                  { usd: '10', gold: '1,000' },
                  { usd: '25', gold: '2,500' },
                  { usd: '50', gold: '5,000' },
                  { usd: '100', gold: '10,000' }
                ].map(pkg => (
                  <button
                    key={pkg.usd}
                    type="button"
                    onClick={() => setDepositAmountUSD(pkg.usd)}
                    className={`p-3.5 rounded-2xl text-center border transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                      depositAmountUSD === pkg.usd
                        ? 'border-[#eab308] bg-[#eab308]/20 text-amber-300 shadow-xl scale-105'
                        : 'border-white/10 bg-[#0c0c08] text-gray-400 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center space-x-1 font-black text-sm text-[#eab308]">
                      <Coins className="w-4 h-4" />
                      <span>{pkg.gold} Oros</span>
                    </div>
                    <span className="text-[11px] text-gray-400 font-bold">${pkg.usd} USD</span>
                  </button>
                ))}
              </div>

              {/* Equivalence Box */}
              <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Abono de Monedas de Oro</span>
                    <span className="text-[11px] text-gray-400">Recibirás exactamente {((parseFloat(depositAmountUSD) || 0) * 100).toLocaleString('es-ES')} Oros</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-[#eab308]">
                    +{((parseFloat(depositAmountUSD) || 0) * 100).toLocaleString('es-ES')} ORO
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-amber-400 block mb-2">
                2. Selecciona Método de Pago
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDepositPaymentMethod('stripe')}
                  className={`p-3.5 rounded-2xl border text-xs font-extrabold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    depositPaymentMethod === 'stripe'
                      ? 'border-[#eab308] bg-[#eab308]/15 text-amber-300 shadow-md'
                      : 'border-white/10 bg-[#0c0c08] text-gray-400 hover:border-white/20'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#eab308]" />
                  <span>Tarjeta Bancaria</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPaymentMethod('paypal')}
                  className={`p-3.5 rounded-2xl border text-xs font-extrabold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    depositPaymentMethod === 'paypal'
                      ? 'border-[#eab308] bg-[#eab308]/15 text-amber-300 shadow-md'
                      : 'border-white/10 bg-[#0c0c08] text-gray-400 hover:border-white/20'
                  }`}
                >
                  <DollarSign className="w-4 h-4 text-blue-400" />
                  <span>PayPal</span>
                </button>
              </div>
            </div>

            {/* FORM: TARJETA BANCARIA */}
            {depositPaymentMethod === 'stripe' && (
              <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/10 space-y-3 text-xs">
                <div className="flex items-center space-x-2 text-amber-400 font-bold border-b border-white/5 pb-2">
                  <CreditCard className="w-4 h-4" />
                  <span>Vincular Tarjeta Bancaria para Comprar Oros</span>
                </div>

                <div>
                  <label className="text-gray-400 block mb-1 font-semibold">Número de Tarjeta</label>
                  <input
                    type="text"
                    placeholder="4532 •••• •••• 8892"
                    maxLength={19}
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    className="w-full bg-[#14140f] border border-white/10 rounded-xl py-2.5 px-3 text-white font-mono text-xs focus:outline-none focus:border-[#eab308]"
                  />
                </div>

                <div>
                  <label className="text-gray-400 block mb-1 font-semibold">Nombre del Titular</label>
                  <input
                    type="text"
                    placeholder="Ej. Carlos Sánchez"
                    value={cardHolder}
                    onChange={e => setCardHolder(e.target.value)}
                    className="w-full bg-[#14140f] border border-white/10 rounded-xl py-2.5 px-3 text-white text-xs focus:outline-none focus:border-[#eab308]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 block mb-1 font-semibold">Vencimiento (MM/AA)</label>
                    <input
                      type="text"
                      placeholder="12/28"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      className="w-full bg-[#14140f] border border-white/10 rounded-xl py-2.5 px-3 text-white font-mono text-xs focus:outline-none focus:border-[#eab308]"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1 font-semibold">Código CVC / CVV</label>
                    <input
                      type="password"
                      placeholder="888"
                      maxLength={4}
                      value={cardCvc}
                      onChange={e => setCardCvc(e.target.value)}
                      className="w-full bg-[#14140f] border border-white/10 rounded-xl py-2.5 px-3 text-white font-mono text-xs focus:outline-none focus:border-[#eab308]"
                    />
                  </div>
                </div>

                <label className="flex items-center space-x-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveCard}
                    onChange={e => setSaveCard(e.target.checked)}
                    className="rounded border-white/10 bg-[#14140f] text-[#eab308] focus:ring-[#eab308]"
                  />
                  <span className="text-gray-300 text-[11px]">Vincular tarjeta para futuras recargas de Oros</span>
                </label>
              </div>
            )}

            {/* FORM: PAYPAL */}
            {depositPaymentMethod === 'paypal' && (
              <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/10 space-y-3 text-xs">
                <div className="flex items-center space-x-2 text-amber-400 font-bold border-b border-white/5 pb-2">
                  <DollarSign className="w-4 h-4 text-blue-400" />
                  <span>Recarga Directa con Cuenta PayPal</span>
                </div>

                <div>
                  <label className="text-gray-400 block mb-1 font-semibold">Correo Electrónico de PayPal</label>
                  <input
                    type="email"
                    placeholder="tu-correo@paypal.com"
                    value={paypalDepositEmail}
                    onChange={e => setPaypalDepositEmail(e.target.value)}
                    className="w-full bg-[#14140f] border border-white/10 rounded-xl py-2.5 px-3 text-white text-xs focus:outline-none focus:border-[#eab308]"
                  />
                </div>

                <div className="bg-[#14140f] w-full p-3 rounded-xl border border-blue-500/20 flex items-center justify-between text-xs mt-1">
                  <span className="text-gray-400 font-medium">Monto a abonar:</span>
                  <span className="text-sm font-extrabold text-amber-400">
                    ${(parseFloat(depositAmountUSD) || 25).toFixed(2)} USD ({((parseFloat(depositAmountUSD) || 0) * 100).toLocaleString('es-ES')} Oros)
                  </span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isDepositing}
              className="w-full bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-stone-950 font-black text-sm py-4 rounded-2xl shadow-xl hover:brightness-110 transition-all cursor-pointer flex items-center justify-center space-x-2"
            >
              <Coins className="w-5 h-5 text-stone-950" />
              <span>
                {isDepositing
                  ? 'Procesando Recarga...'
                  : `Recargar ${((parseFloat(depositAmountUSD) || 0) * 100).toLocaleString('es-ES')} Oros Ahora`}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
