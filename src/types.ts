export type AuthProvider = 'email' | 'google' | 'facebook';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  goldBalance: number; // e.g. 5000 = $50.00 USD
  usdBalance: number;  // Direct USD balance
  goldExchangeRate: number; // Default: 100 Gold = 1.00 USD
  is2FAEnabled: boolean;
  authProvider: AuthProvider;
  createdAt: string;
  lastCheckInDate?: string;
  checkInStreak?: number;
}

export interface CoffeeVariety {
  id: string;
  name: string;
  varietyCode: string;
  priceUSD: number;
  priceGold: number;
  baseYieldGoldPerHour: number; // Gold per hour
  harvestCycleMinutes: number;
  roiDailyPct: number; // e.g., 2.5%
  description: string;
  rarity: 'Común' | 'Rara' | 'Épica' | 'Legendaria' | 'Mítica';
  colorTag: string;
  badge: string;
  image?: string;
}

export interface SupplyItem {
  id: string;
  name: string;
  type: 'water' | 'fertilizer' | 'seed' | 'soil';
  priceUSD: number;
  priceGold: number;
  boostPercent: number; // Boost percentage to yield e.g. 25 = +25%
  durationHours: number; // Hours it stays active
  description: string;
  iconName: string;
  image?: string;
}

export interface FarmPlot {
  id: number; // 1 to 12
  userId: string;
  plantVarietyId: string | null;
  plantName: string | null;
  plantedAt: string | null;
  lastHarvestedAt: string | null;
  unharvestedGold: number;
  waterLevel: number; // 0 to 100%
  fertilizerLevel: number; // 0 to 100%
  waterExpiresAt: string | null;
  fertilizerExpiresAt: string | null;
  totalLifetimeHarvestedGold: number;
}

export interface InventoryItem {
  supplyId: string;
  quantity: number;
}

export type TransactionType =
  | 'buy_plant'
  | 'buy_supply'
  | 'harvest'
  | 'convert_gold'
  | 'deposit'
  | 'withdrawal';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amountUSD: number;
  amountGold: number;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod?: 'stripe' | 'paypal' | 'gold_balance' | 'bank_transfer' | 'system';
  createdAt: string;
  referenceNote: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  amountUSD: number;
  amountGold: number;
  destinationType: 'bank_account' | 'paypal';
  accountDetails: {
    iban?: string;
    bankName?: string;
    accountHolder?: string;
    paypalEmail?: string;
  };
  feeUSD: number;
  netUSD: number;
  status: 'pending' | 'processing' | 'completed' | 'rejected';
  requestedAt: string;
  processedAt?: string;
  txHashOrRef?: string;
}

export interface SystemConfig {
  goldToUsdRate: number; // 100 Gold = $1.00 USD -> 0.01 USD per Gold
  minWithdrawalUSD: number; // e.g. $10.00 USD
  withdrawalFeePct: number; // e.g. 2.5%
  stripePublicKey: string;
  stripeEnabled: boolean;
  paypalEnabled: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'Cosecha' | 'Jardín' | 'Riqueza' | 'Especial' | 'Seguridad';
  iconName: string;
  unlocked: boolean;
  progress: number; // 0 to 100%
  currentValue: number;
  targetValue: number;
  unit: string;
  badgeTag: string;
  colorGradient: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved';

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: TicketStatus;
  createdAt: string;
  adminReply?: string;
  repliedAt?: string;
  notificationEmailSent?: boolean;
}

