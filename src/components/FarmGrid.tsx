import React, { useState } from 'react';
import { FarmPlot, InventoryItem, User, CoffeeVariety } from '../types';
import { COFFEE_VARIETIES, SUPPLY_ITEMS } from '../server/catalogData';
import confetti from 'canvas-confetti';
import caturraImg from '../assets/images/caturra_plant_1786088145416.jpg';
import robustaImg from '../assets/images/robusta_plant_1786088489951.jpg';
import arabicaImg from '../assets/images/arabica_plant_1786088505728.jpg';
import bourbonImg from '../assets/images/bourbon_plant_1786088517299.jpg';
import geshaImg from '../assets/images/gesha_plant_1786088533403.jpg';
import coffeeFarmLandscapeImg from '../assets/images/vertical_coffee_farm_landscape_1786392196515.jpg';
import coffeePlantLogo from '../assets/images/coffee_plant_logo_1786092132849.jpg';
import {
  Coins,
  Droplets,
  Sprout,
  Sparkles,
  PlusCircle,
  Zap,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Flame,
  X,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Users,
  UserCheck,
  Magnet,
  Gift,
  Mail,
  Briefcase,
  Layers,
  ChevronRight,
  BarChart2,
  HelpCircle
} from 'lucide-react';

interface FarmGridProps {
  plots: FarmPlot[];
  inventory: InventoryItem[];
  user: User;
  onHarvest: (plotId?: number) => Promise<void>;
  onBuyPlant: (plotId: number, varietyId: string, currency: 'USD' | 'GOLD') => Promise<void>;
  onApplySupply: (plotId: number, supplyId: string) => Promise<void>;
  onOpenShop: () => void;
  onOpenDailyCheckIn?: () => void;
  canClaimDailyCheckIn?: boolean;
}

export const FarmGrid: React.FC<FarmGridProps> = ({
  plots,
  inventory,
  user,
  onHarvest,
  onBuyPlant,
  onApplySupply,
  onOpenShop,
  onOpenDailyCheckIn,
  canClaimDailyCheckIn
}) => {
  const [viewMode, setViewMode] = useState<'tree' | 'grid'>('tree');
  const [selectedPlot, setSelectedPlot] = useState<FarmPlot | null>(null);
  const [showPlantModal, setShowPlantModal] = useState<boolean>(false);
  const [showSupplyModal, setShowSupplyModal] = useState<boolean>(false);
  const [isHarvestingAll, setIsHarvestingAll] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadingPlotId, setLoadingPlotId] = useState<number | null>(null);
  const [collectedBubble, setCollectedBubble] = useState<number | null>(null);

  // Landscape Interactive Stage State
  const [selectedLandscapePlotId, setSelectedLandscapePlotId] = useState<number>(() => {
    const firstActive = plots.find(p => p.plantVarietyId !== null);
    return firstActive ? firstActive.id : (plots[0]?.id || 1);
  });
  const [isWateringEffect, setIsWateringEffect] = useState<boolean>(false);
  const [isFertilizingEffect, setIsFertilizingEffect] = useState<boolean>(false);
  const [isFruitCoinHarvesting, setIsFruitCoinHarvesting] = useState<boolean>(false);

  // Total unharvested gold across all plots
  const totalUnharvested = plots.reduce((acc, p) => acc + (p.unharvestedGold || 0), 0);
  const totalActivePlants = plots.filter(p => p.plantVarietyId !== null).length;

  // Selected Plot for Central Landscape
  const landscapePlot = plots.find(p => p.id === selectedLandscapePlotId) || plots[0];
  const landscapeHasPlant = landscapePlot && landscapePlot.plantVarietyId !== null;

  const triggerCoinConfetti = () => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#fbbf24', '#d97706', '#fef08a']
    });
  };

  const handleCentralWater = async () => {
    if (!landscapePlot || !landscapeHasPlant) return;
    setActionError(null);
    const waterItem = inventory.find(i => i.supplyId === 'sup_water' && i.quantity > 0);
    if (!waterItem) {
      setSelectedPlot(landscapePlot);
      setShowSupplyModal(true);
      setActionError('No tienes Agua en tu inventario. Cómprala en la tienda para regar tu planta.');
      return;
    }
    setIsWateringEffect(true);
    try {
      await onApplySupply(landscapePlot.id, 'sup_water');
      triggerCoinConfetti();
    } catch (err: any) {
      setActionError(err.message || 'Error al regar la planta.');
    } finally {
      setTimeout(() => setIsWateringEffect(false), 1600);
    }
  };

  const handleCentralFertilizer = async () => {
    if (!landscapePlot || !landscapeHasPlant) return;
    setActionError(null);
    const fertilizerItem = inventory.find(
      i => (i.supplyId === 'sup_fertilizer_basic' || i.supplyId === 'sup_fertilizer_super') && i.quantity > 0
    );
    if (!fertilizerItem) {
      setSelectedPlot(landscapePlot);
      setShowSupplyModal(true);
      setActionError('No tienes Abono/Fertilizante en inventario. Cómpralo en la tienda para abonar tu planta.');
      return;
    }
    setIsFertilizingEffect(true);
    try {
      await onApplySupply(landscapePlot.id, fertilizerItem.supplyId);
      triggerCoinConfetti();
    } catch (err: any) {
      setActionError(err.message || 'Error al abonar la planta.');
    } finally {
      setTimeout(() => setIsFertilizingEffect(false), 1600);
    }
  };

  const handleCentralHarvest = async () => {
    if (!landscapePlot || landscapePlot.unharvestedGold <= 0) return;
    setActionError(null);
    setIsFruitCoinHarvesting(true);
    setLoadingPlotId(landscapePlot.id);
    try {
      await onHarvest(landscapePlot.id);
      triggerCoinConfetti();
    } catch (err: any) {
      setActionError(err.message || 'Error al cosechar frutos en monedas de oro.');
    } finally {
      setLoadingPlotId(null);
      setTimeout(() => setIsFruitCoinHarvesting(false), 2000);
    }
  };

  const handleSingleHarvest = async (plot: FarmPlot, e: React.MouseEvent) => {
    e.stopPropagation();
    if (plot.unharvestedGold <= 0) return;
    setActionError(null);
    setLoadingPlotId(plot.id);
    try {
      await onHarvest(plot.id);
      triggerCoinConfetti();
    } catch (err: any) {
      setActionError(err.message || 'Error al cosechar.');
    } finally {
      setLoadingPlotId(null);
    }
  };

  const handleHarvestAll = async () => {
    if (totalUnharvested <= 0) return;
    setActionError(null);
    setIsHarvestingAll(true);
    try {
      await onHarvest();
      triggerCoinConfetti();
    } catch (err: any) {
      setActionError(err.message || 'Error al cosechar todo.');
    } finally {
      setIsHarvestingAll(false);
    }
  };

  const handleSelectEmptyPlot = (plot: FarmPlot) => {
    setSelectedPlot(plot);
    setShowPlantModal(true);
  };

  const handleSelectActivePlot = (plot: FarmPlot) => {
    setSelectedPlot(plot);
    setShowSupplyModal(true);
  };

  const handleConfirmPlant = async (varietyId: string, currency: 'USD' | 'GOLD') => {
    if (!selectedPlot) return;
    setActionError(null);
    try {
      await onBuyPlant(selectedPlot.id, varietyId, currency);
      setShowPlantModal(false);
      setSelectedPlot(null);
    } catch (err: any) {
      setActionError(err.message || 'Error al sembrar la variedad.');
    }
  };

  const handleConfirmApplySupply = async (supplyId: string) => {
    if (!selectedPlot) return;
    setActionError(null);
    try {
      await onApplySupply(selectedPlot.id, supplyId);
      setShowSupplyModal(false);
      setSelectedPlot(null);
    } catch (err: any) {
      setActionError(err.message || 'Error al aplicar el insumo.');
    }
  };

  // Circular Progress Bar Component for Harvest Timer
  const CircularCropProgress: React.FC<{
    progress: number;
    remainingText: string;
    isGrande: boolean;
    size?: number;
    strokeWidth?: number;
  }> = ({ progress, remainingText, isGrande, size = 48, strokeWidth = 4 }) => {
    const center = size / 2;
    const radius = Math.max(1, center - strokeWidth - 1.5);
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (Math.min(100, Math.max(0, progress)) / 100) * circumference;

    return (
      <div className="relative flex flex-col items-center justify-center group/circle">
        <svg width={size} height={size} className="transform -rotate-90 drop-shadow-md">
          <circle
            cx={center}
            cy={center}
            r={radius}
            className="stroke-stone-900/90"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={isGrande ? '#f59e0b' : '#10b981'}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-0.5 pointer-events-none">
          <span className={`text-[10px] font-black leading-none ${isGrande ? 'text-amber-300' : 'text-emerald-300'}`}>
            {progress}%
          </span>
          <span className="text-[7.5px] font-bold text-gray-200 leading-none mt-0.5 tracking-tight">
            {remainingText}
          </span>
        </div>
      </div>
    );
  };

  // Helper to map plant variety to visual theme
  const getVarietyTheme = (varietyId: string | null) => {
    switch (varietyId) {
      case 'robusta':
        return { border: 'border-amber-500/30', bg: 'bg-[#14140f]', tag: 'bg-[#eab308]/10 text-[#eab308] border border-[#eab308]/20' };
      case 'arabica':
        return { border: 'border-emerald-500/30', bg: 'bg-[#14140f]', tag: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' };
      case 'bourbon':
        return { border: 'border-rose-500/30', bg: 'bg-[#14140f]', tag: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' };
      case 'gesha':
        return { border: 'border-purple-500/30', bg: 'bg-[#14140f]', tag: 'bg-purple-500/10 text-purple-400 border border-purple-500/20' };
      case 'liberica':
        return { border: 'border-yellow-500/30', bg: 'bg-[#14140f]', tag: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' };
      default:
        return { border: 'border-white/5', bg: 'bg-[#14140f]', tag: 'bg-white/5 text-gray-400 border border-white/10' };
    }
  };

  const getPlantImg = (varietyId: string | null) => {
    if (varietyId === 'caturra') return caturraImg;
    if (varietyId === 'robusta' || varietyId === 'liberica') return robustaImg;
    if (varietyId === 'arabica' || varietyId === 'catuai') return arabicaImg;
    if (varietyId === 'bourbon' || varietyId === 'maragogipe' || varietyId === 'pacamara') return bourbonImg;
    if (varietyId === 'gesha' || varietyId === 'geisha_black' || varietyId === 'java_exotic' || varietyId === 'kopi_luwak') return geshaImg;
    return arabicaImg;
  };

  const getPlantGrowthStage = (plot: FarmPlot) => {
    if (!plot.plantVarietyId || !plot.plantedAt) {
      return {
        stage: 'empty',
        progress: 0,
        remainingText: 'Disponible',
        label: 'Sin Sembrar',
        cycleText: 'Terreno disponible',
        sizeTag: 'Sin Sembrar',
        isGrande: false,
        badgeClass: 'bg-stone-800 text-stone-400',
        animationClass: '',
        auraClass: ''
      };
    }

    const plantedTime = new Date(plot.plantedAt).getTime();
    const now = Date.now();
    const hoursElapsed = Math.max(0, (now - plantedTime) / (1000 * 3600));

    let speedMult = 1.0;
    if (plot.waterLevel > 0) speedMult += 0.5;
    if (plot.fertilizerLevel > 0) speedMult += 1.0;

    const progressPercent = Math.min(100, Math.round(((hoursElapsed * speedMult) / 12) * 100));

    const remainingEffectiveHours = Math.max(0, 12 - hoursElapsed * speedMult);
    const remainingHours = remainingEffectiveHours / speedMult;

    let remainingText = '¡Listo!';
    if (progressPercent < 100) {
      if (remainingHours < 1) {
        const mins = Math.max(1, Math.ceil(remainingHours * 60));
        remainingText = `${mins}m`;
      } else {
        const hrs = Math.floor(remainingHours);
        const mins = Math.round((remainingHours % 1) * 60);
        remainingText = mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
      }
    }

    if (progressPercent < 35) {
      return {
        stage: 'chica',
        progress: progressPercent,
        remainingText,
        label: '🌱 Planta Chica (Germinado)',
        cycleText: 'Etapa 1/3: Brote Fértil',
        sizeTag: 'Chica',
        isGrande: false,
        badgeClass: 'bg-lime-500/20 text-lime-300 border border-lime-500/30',
        animationClass: 'animate-growth-pulse',
        auraClass: 'border-lime-500/30 shadow-[0_0_15px_rgba(132,204,22,0.15)]'
      };
    } else if (progressPercent < 75) {
      return {
        stage: 'mediana',
        progress: progressPercent,
        remainingText,
        label: '🌿 Planta Mediana (En Crecimiento)',
        cycleText: 'Etapa 2/3: Crecimiento Folíar',
        sizeTag: 'Mediana',
        isGrande: false,
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
        animationClass: 'animate-plant-sway',
        auraClass: 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
      };
    } else {
      return {
        stage: 'grande',
        progress: progressPercent,
        remainingText,
        label: '🌱 (Listo Cosechar) ¡Cosechar!',
        cycleText: 'Etapa 3/3: Maduración Máxima',
        sizeTag: 'Grande (Cosecha Máxima)',
        isGrande: true,
        badgeClass: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
        animationClass: 'animate-plant-sway',
        auraClass: 'border-amber-400/50 shadow-[0_0_25px_rgba(245,158,11,0.3)]'
      };
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {actionError && (
        <div className="bg-rose-950/80 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-2xl flex items-center justify-between text-sm shadow-lg">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="text-rose-400 hover:text-rose-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* PAISAJE CENTRAL INTERACTIVO DE LA GRANJA & PLANTA DE CAFÉ */}
      <div className="relative w-full rounded-[32px] overflow-hidden border border-amber-500/30 shadow-2xl min-h-[75vh] sm:min-h-[82vh] md:min-h-[88vh] flex flex-col items-center justify-center bg-stone-950 pb-24 pt-16">
        {/* Background Landscape Scenic Photo matching user request */}
        <img
          src={coffeeFarmLandscapeImg}
          alt="Paisaje de Finca Cafetera"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.92] contrast-[1.08] transform scale-100 transition-transform duration-1000"
        />

        {/* Atmospheric Environmental Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/15 to-amber-950/20 pointer-events-none" />

        {/* TOP FLOATING CONTROLS: Plant Info Badge (Left) & Plot Tabs / Harvest (Right) */}
        <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          {/* Top Left: Plant Variety Badge */}
          <div className="pointer-events-auto flex items-center space-x-2 bg-stone-950/85 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/15 text-xs text-amber-300 font-bold shadow-xl">
            <Sparkles className="w-4 h-4 text-amber-400 animate-harvest-sparkle" />
            <span>
              {landscapeHasPlant
                ? `${landscapePlot.plantName} • ${getPlantGrowthStage(landscapePlot).label}`
                : `Terreno #${landscapePlot.id} Sin Sembrar`}
            </span>
          </div>

          {/* Top Right: Harvest & Plot Selector Tabs */}
          <div className="pointer-events-auto flex items-center space-x-2 flex-wrap justify-end">
            {totalUnharvested > 0 && (
              <button
                onClick={handleHarvestAll}
                disabled={isHarvestingAll}
                className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-1.5 cursor-pointer transition-all active:scale-95 border border-green-400/30"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-harvest-sparkle" />
                <span>Cosechar ({totalUnharvested} G)</span>
              </button>
            )}

            <div className="flex items-center space-x-1 bg-stone-950/85 backdrop-blur-md p-1 rounded-2xl border border-white/15 shadow-xl max-w-[280px] sm:max-w-md overflow-x-auto scrollbar-none">
              {plots.slice(0, 8).map(p => {
                const isSelected = p.id === selectedLandscapePlotId;
                const hasP = p.plantVarietyId !== null;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedLandscapePlotId(p.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 font-black shadow-md'
                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>#{p.id}</span>
                    {hasP && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

          {/* Floating Watering drops animation */}
          {isWateringEffect && (
            <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
              <div className="flex space-x-6 animate-water-splash">
                <Droplets className="w-16 h-16 text-blue-400 drop-shadow-[0_0_16px_rgba(96,165,250,1)]" />
                <Droplets className="w-20 h-20 text-cyan-300 drop-shadow-[0_0_24px_rgba(103,232,249,1)]" />
                <Droplets className="w-14 h-14 text-blue-300 drop-shadow-[0_0_12px_rgba(147,197,253,1)]" />
              </div>
            </div>
          )}

          {/* Floating Fertilizer particles animation */}
          {isFertilizingEffect && (
            <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
              <div className="flex space-x-8 animate-fertilizer-dust">
                <Zap className="w-16 h-16 text-emerald-400 drop-shadow-[0_0_16px_rgba(52,211,153,1)]" />
                <Sparkles className="w-20 h-20 text-lime-300 drop-shadow-[0_0_24px_rgba(190,242,100,1)]" />
                <Zap className="w-14 h-14 text-green-300 drop-shadow-[0_0_12px_rgba(134,239,172,1)]" />
              </div>
            </div>
          )}

          {/* Fruit to Gold Coin Morphing Burst Animation */}
          {isFruitCoinHarvesting && (
            <div className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                <div className="absolute -top-16 animate-coin-morph text-amber-300 flex items-center space-x-2 bg-amber-500/90 text-stone-950 font-black px-6 py-3 rounded-full shadow-[0_0_40px_rgba(245,158,11,1)] text-xl">
                  <Coins className="w-7 h-7 animate-spin" />
                  <span>+{landscapePlot.unharvestedGold} Monedas de Oro 🪙</span>
                </div>
                <div className="flex space-x-6 animate-coin-morph">
                  <Coins className="w-14 h-14 text-amber-300 drop-shadow-[0_0_20px_rgba(251,191,36,1)]" />
                  <Coins className="w-20 h-20 text-yellow-200 drop-shadow-[0_0_30px_rgba(254,240,138,1)]" />
                  <Coins className="w-14 h-14 text-amber-400 drop-shadow-[0_0_20px_rgba(245,158,11,1)]" />
                </div>
              </div>
            </div>
          )}

          {/* CENTER OF THE LANDSCAPE: THE COFFEE PLANT (EXPANDED TO FIT ALMOST FULL MOBILE SCREEN) */}
          <div className="relative z-20 flex flex-col items-center justify-center text-center p-2 sm:p-4 my-auto w-full">
            {landscapeHasPlant ? (
              <div
                className="relative group cursor-pointer flex flex-col items-center w-full max-w-lg"
                onClick={landscapePlot.unharvestedGold > 0 ? handleCentralHarvest : handleCentralWater}
              >
                {/* Soil Mound Base */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-72 sm:w-96 md:w-[480px] h-20 bg-stone-900/90 rounded-[100%] border border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.4)] flex items-center justify-center overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-t from-stone-950 via-amber-950/50 to-emerald-950/40" />
                </div>

                {/* Plant Aura Glow */}
                <div className={`absolute inset-0 rounded-full blur-3xl transition-all ${
                  landscapePlot.unharvestedGold > 0
                    ? 'bg-gradient-to-tr from-amber-500/50 via-yellow-400/40 to-amber-500/50 animate-pulse scale-150'
                    : 'bg-emerald-500/25 scale-125'
                }`} />

                {/* Central Plant Image Frame - Large Scale fitting almost full screen height */}
                <div className="relative w-72 h-72 sm:w-[400px] sm:h-[400px] md:w-[480px] md:h-[480px] rounded-full p-3 sm:p-4 border-4 border-amber-400/70 shadow-[0_0_60px_rgba(245,158,11,0.4)] bg-stone-950/80 backdrop-blur-md flex items-center justify-center overflow-hidden transition-transform duration-500 hover:scale-105">
                  <img
                    src={getPlantImg(landscapePlot.plantVarietyId)}
                    alt={landscapePlot.plantName}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover rounded-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] ${getPlantGrowthStage(landscapePlot).animationClass}`}
                  />

                  {/* COFFEE FRUITS / CHERRIES & GOLD COIN OVERLAY */}
                  {getPlantGrowthStage(landscapePlot).isGrande && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      {/* Ripe Coffee Fruits (Cherry icons / berries) */}
                      <div className="absolute top-10 left-12 text-3xl sm:text-5xl filter drop-shadow-[0_0_12px_rgba(239,68,68,1)] animate-bounce">
                        🍒
                      </div>
                      <div className="absolute top-14 right-12 text-4xl sm:text-6xl filter drop-shadow-[0_0_16px_rgba(239,68,68,1)] animate-pulse">
                        🍒
                      </div>
                      <div className="absolute bottom-20 left-14 text-3xl sm:text-5xl filter drop-shadow-[0_0_12px_rgba(239,68,68,1)]">
                        🍒
                      </div>
                      <div className="absolute bottom-16 right-14 text-4xl sm:text-6xl filter drop-shadow-[0_0_16px_rgba(239,68,68,1)] animate-bounce">
                        🍒
                      </div>

                      {/* GOLD COINS TRANSFORMATION PREVIEW OVERLAY */}
                      {landscapePlot.unharvestedGold > 0 && (
                        <div className="absolute inset-0 bg-gradient-to-t from-amber-500/40 via-yellow-300/25 to-transparent flex items-center justify-center">
                          <div className="bg-stone-950/95 backdrop-blur-md p-3 px-6 sm:px-8 rounded-3xl border-2 border-amber-400 shadow-[0_0_35px_rgba(251,191,36,0.9)] flex items-center space-x-3 animate-gold-glow-pulse">
                            <Coins className="w-8 h-8 text-amber-400 animate-spin" />
                            <span className="text-base sm:text-lg font-black text-amber-300">
                              {landscapePlot.unharvestedGold} Frutos en Oro 🪙
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Central Plant Label Badge */}
                <div className="mt-6 bg-stone-950/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20 shadow-2xl flex items-center space-x-3 z-10">
                  <Sprout className="w-5 h-5 text-emerald-400" />
                  <span className="text-base font-black text-white">{landscapePlot.plantName}</span>
                  <span className="text-xs font-black text-amber-300 bg-amber-500/20 px-3 py-1 rounded-lg border border-amber-500/30">
                    {getPlantGrowthStage(landscapePlot).sizeTag}
                  </span>
                </div>
              </div>
            ) : (
              /* Empty Plot in Central Landscape */
              <div
                onClick={() => handleSelectEmptyPlot(landscapePlot)}
                className="cursor-pointer group bg-stone-950/80 backdrop-blur-md border-2 border-dashed border-amber-500/40 hover:border-amber-400 rounded-3xl p-8 max-w-sm text-center transition-all hover:scale-105"
              >
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto group-hover:rotate-12 transition-transform">
                  <PlusCircle className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-extrabold text-white mt-4">Terreno #{landscapePlot.id} Vacío</h3>
                <p className="text-xs text-gray-300 mt-1">Haz clic para sembrar tu planta de café en el centro del paisaje.</p>
                <span className="mt-4 inline-block bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 font-black text-xs px-5 py-2.5 rounded-xl shadow-lg">
                  + Sembrar Planta
                </span>
              </div>
            )}
          </div>

          {/* Bottom HUD Bar in Landscape */}
          {landscapeHasPlant && (
            <div className="absolute bottom-4 inset-x-4 z-20 bg-stone-950/90 backdrop-blur-md border border-white/15 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xl">
              {/* Plant Stats (Water & Fertilizer levels) */}
              <div className="flex items-center space-x-4 text-xs w-full sm:w-auto justify-around sm:justify-start">
                <div className="flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Riego</div>
                    <div className="font-extrabold text-blue-300">{landscapePlot.waterLevel}%</div>
                  </div>
                </div>

                <div className="h-6 w-px bg-white/10" />

                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Abono</div>
                    <div className="font-extrabold text-emerald-300">{landscapePlot.fertilizerLevel}%</div>
                  </div>
                </div>

                <div className="h-6 w-px bg-white/10" />

                <div className="flex items-center space-x-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Frutos/Oro</div>
                    <div className="font-extrabold text-amber-300">{landscapePlot.unharvestedGold} G</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Water, Fertilizer, Harvest */}
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  onClick={handleCentralWater}
                  className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-blue-600/90 hover:bg-blue-500 border border-blue-400/30 text-white font-extrabold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Regar planta con agua"
                >
                  <Droplets className="w-4 h-4 text-blue-200" />
                  <span>Regar (Agua)</span>
                </button>

                <button
                  onClick={handleCentralFertilizer}
                  className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-400/30 text-white font-extrabold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                  title="Abonar planta con nutrientes"
                >
                  <Zap className="w-4 h-4 text-emerald-200" />
                  <span>Abonar (Nutrientes)</span>
                </button>

                <button
                  onClick={handleCentralHarvest}
                  disabled={landscapePlot.unharvestedGold <= 0}
                  className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl font-black text-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer shadow-lg ${
                    landscapePlot.unharvestedGold > 0
                      ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-stone-950 hover:scale-105 active:scale-95 shadow-amber-500/40 border border-yellow-200'
                      : 'bg-white/10 text-gray-500 border border-white/5 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-stone-950 animate-harvest-sparkle" />
                  <span>Cosechar Frutos ➔ Oro</span>
                </button>
              </div>
            </div>
          )}
        </div>

      {/* PLANT MODAL (Select variety to buy/plant) */}
      {showPlantModal && selectedPlot && (
        <div className="fixed inset-0 z-50 bg-[#0c0c08]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#14140f] border border-white/10 rounded-[32px] p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <button
              onClick={() => setShowPlantModal(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white bg-white/5 rounded-xl border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/20 flex items-center justify-center text-[#eab308]">
                <Sprout className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  Sembrar Café en Parcela #{selectedPlot.id}
                </h3>
                <p className="text-xs text-gray-400">
                  Selecciona la variedad de café que deseas cultivar en este terreno.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {COFFEE_VARIETIES.map(variety => (
                <div
                  key={variety.id}
                  className="bg-[#0c0c08] border border-white/10 hover:border-[#eab308]/40 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#14140f] border border-white/10 flex-shrink-0 relative">
                      <img
                        src={getPlantImg(variety.id)}
                        alt={variety.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] text-[#eab308] text-center font-bold uppercase py-0.5">
                        Viva
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-white text-base">{variety.name}</span>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#eab308]/10 text-[#eab308] border border-[#eab308]/20">
                          {variety.rarity}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 max-w-md">{variety.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-300 pt-1">
                        <span>Rendimiento Base: <strong className="text-[#eab308]">{variety.baseYieldGoldPerHour} G/h</strong></span>
                        <span>ROI Diario: <strong className="text-green-400">+{variety.roiDailyPct}%</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Buy Options (USD or Gold) */}
                  <div className="flex sm:flex-col items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => handleConfirmPlant(variety.id, 'USD')}
                      className="flex-1 sm:w-36 bg-green-600 hover:bg-green-500 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl shadow-md transition-all flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <span>Comprar</span>
                      <span className="text-white">${variety.priceUSD.toFixed(2)} USD</span>
                    </button>
                    <button
                      onClick={() => handleConfirmPlant(variety.id, 'GOLD')}
                      className="flex-1 sm:w-36 bg-white/5 hover:bg-white/10 border border-white/10 text-[#eab308] font-bold text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Coins className="w-3.5 h-3.5 text-[#eab308]" />
                      <span>{variety.priceGold.toLocaleString()} G</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUPPLY MODAL (Apply water or fertilizer from inventory) */}
      {showSupplyModal && selectedPlot && (
        <div className="fixed inset-0 z-50 bg-[#0c0c08]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#14140f] border border-white/10 rounded-[32px] p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setShowSupplyModal(false)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white bg-white/5 rounded-xl border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Droplets className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  Mantenimiento Parcela #{selectedPlot.id}
                </h3>
                <p className="text-xs text-gray-400">
                  Planta: <strong className="text-[#eab308]">{selectedPlot.plantName}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                Insumos Disponibles
              </h4>

              {inventory.length === 0 || inventory.every(i => i.quantity <= 0) ? (
                <div className="bg-[#0c0c08] border border-white/10 rounded-2xl p-6 text-center space-y-3">
                  <p className="text-xs text-gray-400">
                    No tienes insumos en tu inventario para aplicar.
                  </p>
                  <button
                    onClick={() => {
                      setShowSupplyModal(false);
                      onOpenShop();
                    }}
                    className="bg-[#eab308] text-[#0c0c08] font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    Ir a la Tienda a Comprar
                  </button>
                </div>
              ) : (
                inventory
                  .filter(i => i.quantity > 0)
                  .map(invItem => {
                    const item = SUPPLY_ITEMS.find(s => s.id === invItem.supplyId);
                    if (!item) return null;
                    return (
                      <div
                        key={invItem.supplyId}
                        className="bg-[#0c0c08] border border-white/10 hover:border-white/20 rounded-2xl p-4 flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white text-sm">{item.name}</span>
                            <span className="text-[10px] bg-white/10 text-gray-300 px-2 py-0.5 rounded-md font-mono">
                              x{invItem.quantity}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{item.description}</p>
                        </div>
                        <button
                          onClick={() => handleConfirmApplySupply(item.id)}
                          className="bg-[#eab308] text-[#0c0c08] font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md hover:bg-[#fbbf24] active:scale-95 transition-all flex-shrink-0 cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
