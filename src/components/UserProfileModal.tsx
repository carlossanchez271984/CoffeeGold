import React, { useState, useRef } from 'react';
import { User, FarmPlot, InventoryItem, Transaction, Achievement } from '../types';
import confetti from 'canvas-confetti';
import {
  User as UserIcon,
  ShieldCheck,
  Mail,
  Calendar,
  Lock,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  LogIn,
  ArrowRight,
  LogOut,
  AlertTriangle,
  Camera,
  Image as ImageIcon,
  Upload,
  Check,
  Sparkles,
  Trophy,
  Award,
  Medal,
  Coins,
  Sprout,
  Grid,
  DollarSign,
  PackageCheck,
  Crown,
  Zap,
  Star,
  Sun,
  Moon
} from 'lucide-react';

interface UserProfileModalProps {
  user: User;
  plots?: FarmPlot[];
  inventory?: InventoryItem[];
  transactions?: Transaction[];
  theme?: 'night' | 'day';
  onToggleTheme?: (theme: 'night' | 'day') => void;
  onToggle2FA: (enabled: boolean) => Promise<void>;
  onUpdateAvatar?: (avatarUrl: string) => Promise<void>;
  onLogin?: (email: string, password: string) => Promise<void>;
  onSocialLogin?: (email: string, name: string, provider: 'google' | 'facebook') => Promise<void>;
  onLogout?: () => void;
}

const PRESET_AVATARS = [
  {
    id: 'farmer_don_pedro',
    title: 'Don Pedro (Caficultor)',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    badge: 'Don Pedro'
  },
  {
    id: 'caficultora_maria',
    title: 'Doña María (Líder)',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    badge: 'Líder'
  },
  {
    id: 'barista_master',
    title: 'Barista Experto',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    badge: 'Barista'
  },
  {
    id: 'caficultora_joven',
    title: 'Caficultora Joven',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&auto=format&fit=crop&q=80',
    badge: 'Caficultora'
  },
  {
    id: 'bot_cafetero',
    title: 'Ciber Cafetero AI',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=CafeOroBot2026',
    badge: 'AI Robot'
  },
  {
    id: 'grano_legendario',
    title: 'Especialista de Finca',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    badge: 'Especialista'
  },
  {
    id: 'gatito_cafetero',
    title: 'Mascota de la Granja',
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&auto=format&fit=crop&q=80',
    badge: 'Mascota'
  },
  {
    id: 'robot_retro',
    title: 'Guardián del Café',
    url: 'https://api.dicebear.com/7.x/bottts/svg?seed=GuardianOro2026',
    badge: 'Guardián'
  }
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  plots = [],
  inventory = [],
  transactions = [],
  theme = 'night',
  onToggleTheme,
  onToggle2FA,
  onUpdateAvatar,
  onLogin,
  onSocialLogin,
  onLogout
}) => {
  const [isToggling, setIsToggling] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Category filter state for Achievements
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  // Avatar Selection State
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string>(user.avatar || PRESET_AVATARS[0].url);
  const [customUrlInput, setCustomUrlInput] = useState<string>('');
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick Inline Auth Form state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Calculate dynamic achievements
  const calculateAchievements = (): Achievement[] => {
    const plantedPlots = plots.filter(p => p.plantVarietyId !== null);
    const plantedCount = plantedPlots.length;
    
    const lifetimeHarvested = plots.reduce((acc, p) => acc + (p.totalLifetimeHarvestedGold || 0), 0);
    const totalGoldEarned = Math.max(user.goldBalance, user.goldBalance + lifetimeHarvested);

    const epicPlantCount = plots.filter(p => p.plantVarietyId === 'gesha' || p.plantVarietyId === 'bourbon').length;
    const totalSuppliesInInv = inventory.reduce((acc, item) => acc + item.quantity, 0);

    const hasConversion = transactions.some(t => t.type === 'convert_gold' && t.status === 'completed');
    const hasDeposit = transactions.some(t => t.type === 'deposit' && t.status === 'completed') || user.usdBalance > 0;

    return [
      {
        id: 'first_sprout',
        title: 'Primer Brote',
        description: 'Siembra tu primera planta de café en cualquier terreno de la granja.',
        category: 'Jardín',
        iconName: 'Sprout',
        unlocked: plantedCount >= 1,
        progress: Math.min(100, Math.round((plantedCount / 1) * 100)),
        currentValue: Math.min(1, plantedCount),
        targetValue: 1,
        unit: 'Planta',
        badgeTag: '1ª Planta',
        colorGradient: 'from-emerald-500 via-teal-400 to-green-500'
      },
      {
        id: 'gold_harvest_1000',
        title: '1,000 Gold Harvested',
        description: 'Acumula un saldo de al menos 1,000 Monedas de Oro en tu cuenta.',
        category: 'Cosecha',
        iconName: 'Coins',
        unlocked: totalGoldEarned >= 1000,
        progress: Math.min(100, Math.round((totalGoldEarned / 1000) * 100)),
        currentValue: totalGoldEarned,
        targetValue: 1000,
        unit: 'Gold',
        badgeTag: '1,000 Gold',
        colorGradient: 'from-amber-400 via-yellow-300 to-amber-500'
      },
      {
        id: 'full_garden',
        title: 'Full Garden',
        description: 'Completa la granja sembrando los 12 terrenos con cafetos activos.',
        category: 'Jardín',
        iconName: 'Grid',
        unlocked: plantedCount >= 12,
        progress: Math.min(100, Math.round((plantedCount / 12) * 100)),
        currentValue: plantedCount,
        targetValue: 12,
        unit: 'Terrenos',
        badgeTag: 'Full Garden (12/12)',
        colorGradient: 'from-[#eab308] via-emerald-400 to-lime-400'
      },
      {
        id: 'epic_collector',
        title: 'Especialista Épico',
        description: 'Siembra una variedad de alta calidad como Gesha o Bourbon.',
        category: 'Especial',
        iconName: 'Sparkles',
        unlocked: epicPlantCount >= 1,
        progress: Math.min(100, Math.round((epicPlantCount / 1) * 100)),
        currentValue: Math.min(1, epicPlantCount),
        targetValue: 1,
        unit: 'Café Épico',
        badgeTag: 'Gesha / Bourbon',
        colorGradient: 'from-purple-500 via-pink-400 to-amber-400'
      },
      {
        id: 'gold_baron_10000',
        title: 'Barón del Café',
        description: 'Logra la marca de 10,000 Monedas de Oro acumuladas en tu granja.',
        category: 'Riqueza',
        iconName: 'Crown',
        unlocked: totalGoldEarned >= 10000,
        progress: Math.min(100, Math.round((totalGoldEarned / 10000) * 100)),
        currentValue: totalGoldEarned,
        targetValue: 10000,
        unit: 'Gold',
        badgeTag: '10,000 Gold',
        colorGradient: 'from-amber-300 via-yellow-200 to-amber-600'
      },
      {
        id: 'usd_investor',
        title: 'Inversionista Real',
        description: 'Mantén un balance de al menos $10.00 USD o realiza un depósito.',
        category: 'Riqueza',
        iconName: 'DollarSign',
        unlocked: hasDeposit || user.usdBalance >= 10,
        progress: Math.min(100, Math.round((user.usdBalance / 10) * 100)),
        currentValue: Math.round(user.usdBalance * 100) / 100,
        targetValue: 10,
        unit: 'USD',
        badgeTag: '$10.00 USD',
        colorGradient: 'from-emerald-400 via-green-400 to-teal-500'
      },
      {
        id: 'supply_master',
        title: 'Maestro de Suministros',
        description: 'Ten al menos 5 items de agua, fertilizante o semillas en tu inventario.',
        category: 'Jardín',
        iconName: 'PackageCheck',
        unlocked: totalSuppliesInInv >= 5,
        progress: Math.min(100, Math.round((totalSuppliesInInv / 5) * 100)),
        currentValue: totalSuppliesInInv,
        targetValue: 5,
        unit: 'Items',
        badgeTag: '5 Suministros',
        colorGradient: 'from-blue-500 via-cyan-400 to-indigo-500'
      },
      {
        id: 'armored_vault',
        title: 'Cuenta Blindada',
        description: 'Habilita la Autenticación de Dos Factores (2FA) para proteger tus fondos.',
        category: 'Seguridad',
        iconName: 'ShieldCheck',
        unlocked: user.is2FAEnabled,
        progress: user.is2FAEnabled ? 100 : 0,
        currentValue: user.is2FAEnabled ? 1 : 0,
        targetValue: 1,
        unit: '2FA',
        badgeTag: '2FA Seguro',
        colorGradient: 'from-indigo-500 via-blue-400 to-sky-400'
      },
      {
        id: 'currency_trader',
        title: 'Comerciante de Divisas',
        description: 'Convierte tus Monedas de Oro cosechadas a saldo USD en tu billetera.',
        category: 'Riqueza',
        iconName: 'Zap',
        unlocked: hasConversion,
        progress: hasConversion ? 100 : 0,
        currentValue: hasConversion ? 1 : 0,
        targetValue: 1,
        unit: 'Conversión',
        badgeTag: 'Trader',
        colorGradient: 'from-yellow-400 via-amber-400 to-orange-500'
      }
    ];
  };

  const achievements = calculateAchievements();
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const overallPct = Math.round((unlockedCount / totalCount) * 100);

  const categories = ['Todos', 'Cosecha', 'Jardín', 'Riqueza', 'Especial', 'Seguridad'];

  const filteredAchievements = selectedCategory === 'Todos'
    ? achievements
    : achievements.filter(a => a.category === selectedCategory);

  const handleBadgeClick = (achievement: Achievement) => {
    if (achievement.unlocked) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const renderBadgeIcon = (iconName: string, isUnlocked: boolean) => {
    const iconClass = `w-6 h-6 ${isUnlocked ? 'text-white' : 'text-gray-500'}`;
    switch (iconName) {
      case 'Sprout': return <Sprout className={iconClass} />;
      case 'Coins': return <Coins className={iconClass} />;
      case 'Grid': return <Grid className={iconClass} />;
      case 'Sparkles': return <Sparkles className={iconClass} />;
      case 'Crown': return <Crown className={iconClass} />;
      case 'DollarSign': return <DollarSign className={iconClass} />;
      case 'PackageCheck': return <PackageCheck className={iconClass} />;
      case 'ShieldCheck': return <ShieldCheck className={iconClass} />;
      case 'Zap': return <Zap className={iconClass} />;
      default: return <Award className={iconClass} />;
    }
  };

  const handle2FA = async () => {
    setIsToggling(true);
    setStatusMsg(null);
    try {
      await onToggle2FA(!user.is2FAEnabled);
      setStatusMsg(`Autenticación de dos factores (2FA) ${!user.is2FAEnabled ? 'activada' : 'desactivada'}.`);
    } catch (err: any) {
      setStatusMsg('Error al cambiar configuración de 2FA.');
    } finally {
      setIsToggling(false);
    }
  };

  const handleSaveAvatar = async (urlToSave?: string) => {
    const targetUrl = urlToSave || selectedAvatarUrl;
    if (!targetUrl || !onUpdateAvatar) return;
    setIsSavingAvatar(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await onUpdateAvatar(targetUrl);
      setSelectedAvatarUrl(targetUrl);
      setStatusMsg('¡Imagen de perfil (avatar) actualizada con éxito!');
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al actualizar la imagen de perfil.');
    } finally {
      setIsSavingAvatar(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMsg('La imagen debe pesar menos de 15MB.');
        return;
      }
      setIsSavingAvatar(true);
      setErrorMsg(null);
      setStatusMsg('Procesando y optimizando tu foto...');

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 400;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
            setSelectedAvatarUrl(compressedDataUrl);
            handleSaveAvatar(compressedDataUrl);
          } else {
            const rawDataUrl = event.target?.result as string;
            setSelectedAvatarUrl(rawDataUrl);
            handleSaveAvatar(rawDataUrl);
          }
        };
        img.onerror = () => {
          setErrorMsg('No se pudo procesar la imagen seleccionada.');
          setIsSavingAvatar(false);
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = () => {
        setErrorMsg('Error al leer el archivo.');
        setIsSavingAvatar(false);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleCustomUrlApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrlInput.trim()) return;
    setSelectedAvatarUrl(customUrlInput.trim());
    handleSaveAvatar(customUrlInput.trim());
    setCustomUrlInput('');
  };

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onLogin) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setIsSubmittingAuth(true);
    try {
      await onLogin(usernameInput, passwordInput);
      setStatusMsg('Sesión iniciada correctamente.');
      setUsernameInput('');
      setPasswordInput('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al iniciar sesión.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleGmailClick = async () => {
    if (!onSocialLogin) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setIsSubmittingAuth(true);
    try {
      await onSocialLogin('carlossanchez271984@gmail.com', 'Carlos Sánchez', 'google');
      setStatusMsg('Registrado e iniciado sesión con Gmail exitosamente.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error en inicio con Gmail.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleFacebookClick = async () => {
    if (!onSocialLogin) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setIsSubmittingAuth(true);
    try {
      await onSocialLogin('carlos_fb@facebook.com', 'Carlos Sánchez (Facebook)', 'facebook');
      setStatusMsg('Registrado e iniciado sesión con Facebook exitosamente.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error en inicio con Facebook.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header Banner - Bento Cell */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#eab308]/50 shadow-xl" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#eab308]">
                <UserIcon className="w-10 h-10" />
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl font-extrabold text-white tracking-tight">{user.name}</h1>
                <span className="bg-[#eab308]/10 text-[#eab308] border border-[#eab308]/20 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest flex items-center space-x-1">
                  <Crown className="w-3 h-3 text-[#eab308]" />
                  <span>Pro Farmer</span>
                </span>
                <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest flex items-center space-x-1">
                  <Trophy className="w-3 h-3 text-amber-400" />
                  <span>{unlockedCount}/{totalCount} Logros</span>
                </span>
              </div>
              <p className="text-xs text-gray-400 flex items-center justify-center sm:justify-start space-x-1.5 mt-1.5">
                <Mail className="w-3.5 h-3.5 text-[#eab308]" />
                <span>{user.email}</span>
              </p>
              <p className="text-[11px] text-gray-500 flex items-center justify-center sm:justify-start space-x-1.5 mt-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Miembro desde: {new Date(user.createdAt).toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="bg-white/5 hover:bg-rose-500/20 text-gray-300 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Cerrar Sesión</span>
            </button>
          )}
        </div>
      </div>

      {/* VISUAL THEME SWITCHER - DÍA / NOCHE */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-md">
              {theme === 'day' ? <Sun className="w-6 h-6 text-amber-500 animate-spin-slow" /> : <Moon className="w-6 h-6 text-indigo-400" />}
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center space-x-2">
                <span>Tema Visual de la Granja</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-gray-400">Alterna entre el ambiente diurno de campo (tonos crema y verde) y el estilo noche</p>
            </div>
          </div>

          {/* Quick Toggle Buttons */}
          <div className="flex items-center bg-[#0c0c08] p-1.5 rounded-2xl border border-white/10 space-x-1 self-stretch sm:self-auto">
            <button
              type="button"
              onClick={() => onToggleTheme && onToggleTheme('day')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                theme === 'day'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-stone-950 shadow-md scale-[1.02]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Día</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleTheme && onToggleTheme('night')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                theme === 'night'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md scale-[1.02]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Noche</span>
            </button>
          </div>
        </div>

        {/* Visual Theme Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Day Mode Card */}
          <div
            onClick={() => onToggleTheme && onToggleTheme('day')}
            className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center space-x-4 ${
              theme === 'day'
                ? 'bg-gradient-to-br from-amber-500/15 via-emerald-500/10 to-amber-500/20 border-amber-400 ring-2 ring-amber-400/30'
                : 'bg-[#0c0c08] border-white/5 hover:border-white/10 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-500 flex-shrink-0">
              <Sun className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-white">Modo Día</h4>
                {theme === 'day' && (
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Activo
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Tonos crema y verde claro fresco para trabajar en la finca bajo la luz del sol
              </p>
            </div>
          </div>

          {/* Night Mode Card */}
          <div
            onClick={() => onToggleTheme && onToggleTheme('night')}
            className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center space-x-4 ${
              theme === 'night'
                ? 'bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-stone-900/60 border-indigo-400 ring-2 ring-indigo-400/30'
                : 'bg-[#0c0c08] border-white/5 hover:border-white/10 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
              <Moon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-white">Modo Noche</h4>
                {theme === 'night' && (
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Activo
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Estilo oscuro original y sobrio para visualizar tu granja de noche
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SYSTEM OF DIGITAL BADGES & ACHIEVEMENTS */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-400/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-lg">
              <Trophy className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center space-x-2">
                <span>Sistema de Logros e Insignias Digitales</span>
                <Sparkles className="w-4 h-4 text-amber-300 animate-harvest-sparkle" />
              </h3>
              <p className="text-xs text-gray-400">Desbloquea insignias al alcanzar hitos en tu granja de café virtual</p>
            </div>
          </div>

          {/* Overall Completion Pill */}
          <div className="bg-[#0c0c08] border border-amber-500/30 rounded-2xl px-4 py-2.5 flex items-center space-x-3 w-full sm:w-auto">
            <Medal className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div className="flex-1 sm:flex-initial">
              <div className="flex justify-between items-center text-[11px] font-bold space-x-2">
                <span className="text-gray-300">Progreso Total</span>
                <span className="text-amber-400 font-extrabold">{unlockedCount} / {totalCount} ({overallPct}%)</span>
              </div>
              <div className="w-32 sm:w-36 bg-stone-900 rounded-full h-2 mt-1 overflow-hidden border border-white/10">
                <div
                  className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 h-full rounded-full transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#eab308] text-black font-extrabold shadow-md shadow-amber-500/20'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Grid of Digital Badge Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAchievements.map((achievement) => {
            return (
              <div
                key={achievement.id}
                onClick={() => handleBadgeClick(achievement)}
                className={`relative p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between group cursor-pointer ${
                  achievement.unlocked
                    ? 'bg-gradient-to-b from-[#1a1a12] to-[#0f0f0a] border-amber-500/40 hover:border-amber-400 shadow-xl hover:-translate-y-1 hover:shadow-amber-500/10'
                    : 'bg-[#0c0c08] border-white/5 opacity-75 hover:opacity-100 hover:border-white/10'
                }`}
              >
                {/* Glowing Aura overlay if unlocked */}
                {achievement.unlocked && (
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                )}

                <div>
                  {/* Badge Header Row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    {/* Digital Badge Emblem Icon */}
                    <div className="relative">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border transition-transform duration-300 group-hover:scale-110 ${
                          achievement.unlocked
                            ? `bg-gradient-to-tr ${achievement.colorGradient} border-white/30 ring-2 ring-amber-400/40 shadow-amber-500/20`
                            : 'bg-stone-900 border-white/10 text-gray-600'
                        }`}
                      >
                        {renderBadgeIcon(achievement.iconName, achievement.unlocked)}
                      </div>
                      {achievement.unlocked && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-md border border-amber-200">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    {/* Badge Category Tag & Status */}
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-white/5 text-gray-400 border border-white/5">
                        {achievement.category}
                      </span>
                      {achievement.unlocked ? (
                        <span className="mt-1.5 text-[9px] font-extrabold uppercase tracking-widest text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center space-x-1">
                          <Sparkles className="w-2.5 h-2.5 text-amber-300 animate-harvest-sparkle" />
                          <span>Desbloqueado</span>
                        </span>
                      ) : (
                        <span className="mt-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-500 flex items-center space-x-1">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Bloqueado</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Tag */}
                  <div className="space-y-1">
                    <h4 className="text-sm font-extrabold text-white flex items-center space-x-1.5">
                      <span>{achievement.title}</span>
                      {achievement.unlocked && <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />}
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed min-h-[36px]">
                      {achievement.description}
                    </p>
                  </div>
                </div>

                {/* Progress Bar & Value Tag */}
                <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-extrabold">
                    <span className="text-gray-400 uppercase tracking-wider">Hito:</span>
                    <span className={achievement.unlocked ? 'text-amber-400' : 'text-gray-400'}>
                      {achievement.currentValue.toLocaleString()} / {achievement.targetValue.toLocaleString()} {achievement.unit} ({achievement.progress}%)
                    </span>
                  </div>

                  <div className="w-full bg-stone-900 rounded-full h-1.5 overflow-hidden border border-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        achievement.unlocked
                          ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500'
                          : 'bg-stone-700'
                      }`}
                      style={{ width: `${achievement.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Avatar Selection Section - "Selecciona tu Imagen" */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/20 flex items-center justify-center text-[#eab308]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center space-x-2">
                <span>Selecciona tu Imagen</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-gray-400">Personaliza tu foto de perfil eligiendo un avatar o subiendo tu propia imagen</p>
            </div>
          </div>
        </div>

        {/* Gallery of Presets */}
        <div>
          <label className="text-xs font-extrabold uppercase tracking-wider text-amber-300 block mb-3">
            Avatares Disponibles:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {PRESET_AVATARS.map((avatar) => {
              const isSelected = selectedAvatarUrl === avatar.url || user.avatar === avatar.url;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  onClick={() => {
                    setSelectedAvatarUrl(avatar.url);
                    handleSaveAvatar(avatar.url);
                  }}
                  className={`relative p-3 rounded-2xl bg-[#0c0c08] border transition-all duration-300 flex flex-col items-center text-center group cursor-pointer ${
                    isSelected
                      ? 'border-[#eab308] ring-2 ring-[#eab308]/30 shadow-lg scale-[1.02]'
                      : 'border-white/10 hover:border-white/20 hover:scale-[1.01]'
                  }`}
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden mb-2 bg-stone-900 border border-white/10">
                    <img
                      src={avatar.url}
                      alt={avatar.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-[#eab308]/20 backdrop-blur-[1px] flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-[#eab308] text-black flex items-center justify-center shadow-md">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-white line-clamp-1">{avatar.badge}</span>
                  <span className="text-[10px] text-gray-400 line-clamp-1 mt-0.5">{avatar.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Upload or Image URL */}
        <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/5 space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-white">¿Quieres subir tu propia foto?</h4>
                <p className="text-[11px] text-gray-400">Carga un archivo JPG, PNG o GIF desde tu dispositivo</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSavingAvatar}
                className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2.5 px-4 rounded-xl border border-white/10 transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <ImageIcon className="w-4 h-4 text-amber-400" />
                <span>Subir Imagen</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleCustomUrlApply} className="pt-2 border-t border-white/5 flex items-center space-x-2">
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="O pega una URL de imagen (http/https)..."
              className="flex-1 bg-[#14140f] border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
            />
            <button
              type="submit"
              disabled={isSavingAvatar || !customUrlInput.trim()}
              className="bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              Aplicar URL
            </button>
          </form>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-green-950/80 border border-green-500/40 text-green-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-950/80 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-sm shadow-lg">
          <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Login & Registration Form Panel */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center space-x-3 border-b border-white/5 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/20 flex items-center justify-center text-[#eab308]">
            <LogIn className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">Inicio de Sesión y Registro</h3>
            <p className="text-xs text-gray-400">Ingresa con tus credenciales o regístrate con tus redes sociales</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Credentials */}
          <form onSubmit={handleInlineLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
                USUARIO
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={e => setUsernameInput(e.target.value)}
                  placeholder="Escribe tu usuario o correo"
                  className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
                />
                <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
                />
                <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="w-full bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              <span className="text-xs font-black uppercase tracking-wider">
                {isSubmittingAuth ? 'Iniciando...' : 'Iniciar sesión'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Social Regístrate Section */}
          <div className="flex flex-col justify-between bg-[#0c0c08] p-6 rounded-2xl border border-white/5 space-y-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-full border border-[#eab308]/20">
                Regístrate
              </span>
              <h4 className="text-base font-extrabold text-white mt-2">Crea tu cuenta al instante</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Utiliza tus cuentas de redes sociales para registrarte o vincular tu perfil de granjero en segundos.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGmailClick}
                disabled={isSubmittingAuth}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-3 transition-all cursor-pointer shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"/>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"/>
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
                </svg>
                <span>Regístrate con Gmail</span>
              </button>

              <button
                type="button"
                onClick={handleFacebookClick}
                disabled={isSubmittingAuth}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3 px-4 rounded-2xl text-xs font-bold flex items-center justify-center space-x-3 transition-all cursor-pointer shadow-sm"
              >
                <svg className="w-5 h-5 fill-blue-500" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Regístrate con Facebook</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Security & 2FA Panel - Bento Cell */}
      <div className="bg-[#14140f] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/20 flex items-center justify-center text-[#eab308]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">Seguridad de la Cuenta</h3>
              <p className="text-xs text-gray-400">Estado de protección y autenticación de dos factores (2FA)</p>
            </div>
          </div>

          <button
            onClick={handle2FA}
            disabled={isToggling}
            className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              user.is2FAEnabled
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
            }`}
          >
            {user.is2FAEnabled ? (
              <>
                <ToggleRight className="w-5 h-5 text-green-400" />
                <span>2FA Activado</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-5 h-5 text-gray-500" />
                <span>2FA Desactivado</span>
              </>
            )}
          </button>
        </div>

        {/* Account Attributes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/5 space-y-1">
            <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Proveedor de Autenticación</span>
            <div className="font-extrabold text-[#eab308] uppercase text-sm">{user.authProvider}</div>
          </div>

          <div className="bg-[#0c0c08] p-4 rounded-2xl border border-white/5 space-y-1">
            <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Nivel de Protección</span>
            <div className="font-extrabold text-green-400 text-sm">Protección Alta (JWT + Bcrypt)</div>
          </div>
        </div>
      </div>
    </div>
  );
};
