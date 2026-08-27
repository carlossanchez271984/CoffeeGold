import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  User,
  FarmPlot,
  InventoryItem,
  Transaction,
  WithdrawalRequest,
  CoffeeVariety,
  SupplyItem,
  SupportTicket,
  TicketStatus
} from '../types.js';
import { COFFEE_VARIETIES, SUPPLY_ITEMS } from './catalogData.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cafe_oro_gamefi_secret_key_2026';
const DB_FILE = path.join(process.cwd(), 'data_store.json');

interface DatabaseSchema {
  users: Array<User & { passwordHash?: string }>;
  plots: Record<string, FarmPlot[]>; // userId -> FarmPlot[]
  inventories: Record<string, InventoryItem[]>; // userId -> InventoryItem[]
  transactions: Transaction[];
  withdrawals: WithdrawalRequest[];
  supportTickets?: SupportTicket[];
}

// Initial demo user setup if db is brand new
function getInitialData(): DatabaseSchema {
  const demoUserId = 'usr_demo_123';
  const defaultUser: User & { passwordHash: string } = {
    id: demoUserId,
    email: 'carlossanchez271984@gmail.com',
    name: 'Carlos Sánchez',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    goldBalance: 2500, // 2,500 Gold = $25.00 USD
    usdBalance: 15.50,
    goldExchangeRate: 100, // 100 Gold = 1 USD
    is2FAEnabled: false,
    authProvider: 'email',
    createdAt: new Date().toISOString(),
    passwordHash: bcrypt.hashSync('demo1234', 8)
  };

  // Initial farm plots for demo user
  const initialPlots: FarmPlot[] = Array.from({ length: 12 }, (_, i) => {
    const plotIndex = i + 1;
    return {
      id: plotIndex,
      userId: demoUserId,
      plantVarietyId: null,
      plantName: null,
      plantedAt: null,
      lastHarvestedAt: null,
      unharvestedGold: 0,
      waterLevel: 0,
      fertilizerLevel: 0,
      waterExpiresAt: null,
      fertilizerExpiresAt: null,
      totalLifetimeHarvestedGold: 0
    };
  });

  const initialInventory: InventoryItem[] = [
    { supplyId: 'water_basic', quantity: 3 },
    { supplyId: 'fertilizer_compost', quantity: 2 },
    { supplyId: 'seed_fnc', quantity: 1 }
  ];

  const initialTransactions: Transaction[] = [
    {
      id: 'tx_init_1',
      userId: demoUserId,
      type: 'buy_plant',
      amountUSD: 10.00,
      amountGold: 1000,
      status: 'completed',
      paymentMethod: 'stripe',
      createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
      referenceNote: 'Compra de parcela 1 - Café Robusta'
    },
    {
      id: 'tx_init_2',
      userId: demoUserId,
      type: 'harvest',
      amountUSD: 4.50,
      amountGold: 450,
      status: 'completed',
      paymentMethod: 'system',
      createdAt: new Date(Date.now() - 86400 * 1000 * 1).toISOString(),
      referenceNote: 'Cosecha de Frutos de Oro'
    }
  ];

  return {
    users: [defaultUser],
    plots: { [demoUserId]: initialPlots },
    inventories: { [demoUserId]: initialInventory },
    transactions: initialTransactions,
    withdrawals: []
  };
}

class JsonDB {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading DB file, reinitializing', e);
    }
    const init = getInitialData();
    this.saveData(init);
    return init;
  }

  private saveData(dataToSave?: DatabaseSchema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save DB file', e);
    }
  }

  // --- Auth Methods ---
  public registerUser(email: string, passwordRaw: string, name: string): { user: User; token: string } {
    const existing = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('El correo electrónico ya está registrado.');
    }

    const userId = 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const passwordHash = bcrypt.hashSync(passwordRaw, 8);
    const newUser: User & { passwordHash: string } = {
      id: userId,
      email: email.toLowerCase(),
      name,
      goldBalance: 1000, // Initial bonus 1,000 gold ($10 USD)
      usdBalance: 5.00,  // Initial bonus $5 USD
      goldExchangeRate: 100,
      is2FAEnabled: false,
      authProvider: 'email',
      createdAt: new Date().toISOString(),
      passwordHash
    };

    this.data.users.push(newUser);

    // Create 12 empty plots
    this.data.plots[userId] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      userId,
      plantVarietyId: null,
      plantName: null,
      plantedAt: null,
      lastHarvestedAt: null,
      unharvestedGold: 0,
      waterLevel: 0,
      fertilizerLevel: 0,
      waterExpiresAt: null,
      fertilizerExpiresAt: null,
      totalLifetimeHarvestedGold: 0
    }));

    // Initial starter inventory
    this.data.inventories[userId] = [
      { supplyId: 'water_basic', quantity: 2 },
      { supplyId: 'fertilizer_compost', quantity: 1 }
    ];

    this.saveData();

    const { passwordHash: _, ...publicUser } = newUser;
    const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });

    return { user: publicUser, token };
  }

  public loginUser(email: string, passwordRaw: string): { user: User; token: string } {
    const user = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !user.passwordHash) {
      throw new Error('Credenciales inválidas. Verifica tu correo y contraseña.');
    }

    const isValid = bcrypt.compareSync(passwordRaw, user.passwordHash);
    if (!isValid) {
      throw new Error('Contraseña incorrecta.');
    }

    const { passwordHash: _, ...publicUser } = user;
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    return { user: publicUser, token };
  }

  public socialLogin(email: string, name: string, provider: 'google' | 'facebook', avatar?: string): { user: User; token: string } {
    let user = this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      const userId = 'usr_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      user = {
        id: userId,
        email: email.toLowerCase(),
        name,
        avatar: avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        goldBalance: 1000,
        usdBalance: 5.00,
        goldExchangeRate: 100,
        is2FAEnabled: false,
        authProvider: provider,
        createdAt: new Date().toISOString()
      };
      this.data.users.push(user);

      // Create plots & inventory
      this.data.plots[userId] = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        userId,
        plantVarietyId: null,
        plantName: null,
        plantedAt: null,
        lastHarvestedAt: null,
        unharvestedGold: 0,
        waterLevel: 0,
        fertilizerLevel: 0,
        waterExpiresAt: null,
        fertilizerExpiresAt: null,
        totalLifetimeHarvestedGold: 0
      }));

      this.data.inventories[userId] = [
        { supplyId: 'water_basic', quantity: 2 },
        { supplyId: 'fertilizer_compost', quantity: 1 }
      ];

      this.saveData();
    }

    const { passwordHash: _, ...publicUser } = user;
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return { user: publicUser, token };
  }

  public getUserById(userId: string): User | null {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return null;
    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }

  public toggle2FA(userId: string, enabled: boolean): User {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');
    user.is2FAEnabled = enabled;
    this.saveData();
    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }

  public updateAvatar(userId: string, avatarUrl: string): User {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');
    user.avatar = avatarUrl;
    this.saveData();
    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
  }

  // --- Farm Plots Logic & Yield Calculation ---
  public getFarmPlots(userId: string): FarmPlot[] {
    let userPlots = this.data.plots[userId];
    if (!userPlots) {
      // initialize 12 plots
      userPlots = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        userId,
        plantVarietyId: null,
        plantName: null,
        plantedAt: null,
        lastHarvestedAt: null,
        unharvestedGold: 0,
        waterLevel: 0,
        fertilizerLevel: 0,
        waterExpiresAt: null,
        fertilizerExpiresAt: null,
        totalLifetimeHarvestedGold: 0
      }));
      this.data.plots[userId] = userPlots;
      this.saveData();
    }

    // Recalculate unharvested gold for all active plants
    const now = Date.now();
    userPlots.forEach(plot => {
      if (plot.plantVarietyId && plot.lastHarvestedAt) {
        const variety = COFFEE_VARIETIES.find(v => v.id === plot.plantVarietyId);
        if (variety) {
          const lastHarvestTime = new Date(plot.lastHarvestedAt).getTime();
          const hoursElapsed = Math.max(0, (now - lastHarvestTime) / (1000 * 3600));

          // Calculate plant age and growth stage multiplier
          const plantedTime = plot.plantedAt ? new Date(plot.plantedAt).getTime() : lastHarvestTime;
          const totalAgeHours = Math.max(0, (now - plantedTime) / (1000 * 3600));
          
          let growthSpeedMult = 1.0;
          if (plot.waterLevel > 0) growthSpeedMult += 0.5;
          if (plot.fertilizerLevel > 0) growthSpeedMult += 1.0;

          const growthProgressPercent = Math.min(100, Math.round(((totalAgeHours * growthSpeedMult) / 12) * 100));

          // Size stage yield factor
          let stageYieldFactor = 1.0;
          if (growthProgressPercent < 35) {
            stageYieldFactor = 0.5; // Planta Chica yield
          } else if (growthProgressPercent < 75) {
            stageYieldFactor = 0.8; // Planta Mediana yield
          } else {
            stageYieldFactor = 1.0; // Planta Grande (Full Cosecha)
          }

          // Hydration check
          let waterMult = 1.0;
          if (plot.waterExpiresAt && new Date(plot.waterExpiresAt).getTime() < now) {
            plot.waterLevel = Math.max(0, plot.waterLevel - 30);
            waterMult = 0.5; // Penalty for dry soil
          } else if (plot.waterLevel > 0) {
            waterMult = 1.15; // hydrated bonus
          }

          // Nutrient check
          let fertMult = 1.0;
          if (plot.fertilizerExpiresAt && new Date(plot.fertilizerExpiresAt).getTime() < now) {
            plot.fertilizerLevel = Math.max(0, plot.fertilizerLevel - 30);
            fertMult = 0.5; // Penalty for lack of fertilizer
          } else if (plot.fertilizerLevel > 0) {
            fertMult = 1.25; // fertilized bonus
          }

          const hourlyYield = variety.baseYieldGoldPerHour;
          const effectiveHourlyRate = hourlyYield * stageYieldFactor * waterMult * fertMult;
          // Calculate newly accrued gold since last update
          const accrued = Math.floor(hoursElapsed * effectiveHourlyRate);
          // Max unharvested cap = 24 hours of max yield
          plot.unharvestedGold = Math.min(24 * variety.baseYieldGoldPerHour * 2, accrued);
        }
      }
    });

    this.saveData();
    return userPlots;
  }

  public buyPlant(userId: string, plotId: number, plantVarietyId: string, paymentCurrency: 'USD' | 'GOLD'): { user: User; plot: FarmPlot } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const variety = COFFEE_VARIETIES.find(v => v.id === plantVarietyId);
    if (!variety) throw new Error('Variedad de café no válida.');

    const plots = this.getFarmPlots(userId);
    const plot = plots.find(p => p.id === plotId);
    if (!plot) throw new Error('Parcela no encontrada.');

    if (plot.plantVarietyId) {
      throw new Error(`La parcela #${plotId} ya tiene una planta sembrada.`);
    }

    // Check payment balance
    if (paymentCurrency === 'USD') {
      if (user.usdBalance < variety.priceUSD) {
        throw new Error(`Saldo insuficiente en USD ($${user.usdBalance.toFixed(2)} USD). Requieres $${variety.priceUSD.toFixed(2)} USD.`);
      }
      user.usdBalance -= variety.priceUSD;
    } else {
      if (user.goldBalance < variety.priceGold) {
        throw new Error(`Saldo insuficiente en Monedas de Oro (${user.goldBalance} Oro). Requieres ${variety.priceGold} Oro.`);
      }
      user.goldBalance -= variety.priceGold;
    }

    // Plant the coffee seed in the plot
    const now = new Date().toISOString();
    plot.plantVarietyId = variety.id;
    plot.plantName = variety.name;
    plot.plantedAt = now;
    plot.lastHarvestedAt = now;
    plot.unharvestedGold = 0;
    plot.waterLevel = 100;
    plot.fertilizerLevel = 100;
    plot.waterExpiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    plot.fertilizerExpiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    // Log Transaction
    this.data.transactions.unshift({
      id: 'tx_' + Date.now(),
      userId,
      type: 'buy_plant',
      amountUSD: paymentCurrency === 'USD' ? variety.priceUSD : 0,
      amountGold: paymentCurrency === 'GOLD' ? variety.priceGold : 0,
      status: 'completed',
      paymentMethod: paymentCurrency === 'USD' ? 'stripe' : 'gold_balance',
      createdAt: now,
      referenceNote: `Siembra de ${variety.name} en Parcela #${plotId}`
    });

    this.saveData();
    const { passwordHash: _, ...publicUser } = user;
    return { user: publicUser, plot };
  }

  public harvestPlot(userId: string, plotId?: number): { harvestedGold: number; user: User; plots: FarmPlot[] } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const userPlots = this.getFarmPlots(userId);
    let totalHarvested = 0;
    const now = new Date().toISOString();

    if (plotId) {
      const plot = userPlots.find(p => p.id === plotId);
      if (!plot || !plot.plantVarietyId) {
        throw new Error('No hay planta para cosechar en esta parcela.');
      }
      if (plot.unharvestedGold <= 0) {
        throw new Error('Aún no hay frutos de oro listos para cosechar.');
      }
      totalHarvested += plot.unharvestedGold;
      plot.totalLifetimeHarvestedGold += plot.unharvestedGold;
      plot.unharvestedGold = 0;
      plot.lastHarvestedAt = now;
    } else {
      // Harvest All plots
      userPlots.forEach(plot => {
        if (plot.plantVarietyId && plot.unharvestedGold > 0) {
          totalHarvested += plot.unharvestedGold;
          plot.totalLifetimeHarvestedGold += plot.unharvestedGold;
          plot.unharvestedGold = 0;
          plot.lastHarvestedAt = now;
        }
      });
      if (totalHarvested === 0) {
        throw new Error('No hay frutos de oro acumulados en ninguna parcela.');
      }
    }

    user.goldBalance += totalHarvested;

    // Record harvest transaction
    this.data.transactions.unshift({
      id: 'tx_harvest_' + Date.now(),
      userId,
      type: 'harvest',
      amountUSD: totalHarvested / user.goldExchangeRate,
      amountGold: totalHarvested,
      status: 'completed',
      paymentMethod: 'system',
      createdAt: now,
      referenceNote: `Cosecha de ${totalHarvested} Monedas de Oro`
    });

    this.saveData();
    const { passwordHash: _, ...publicUser } = user;
    return { harvestedGold: totalHarvested, user: publicUser, plots: userPlots };
  }

  // --- Inventory & Shop Supplies ---
  public getUserInventory(userId: string): InventoryItem[] {
    return this.data.inventories[userId] || [];
  }

  public buySupply(userId: string, supplyId: string, quantity: number, paymentCurrency: 'USD' | 'GOLD'): { user: User; inventory: InventoryItem[] } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const supply = SUPPLY_ITEMS.find(s => s.id === supplyId);
    if (!supply) throw new Error('Insumo no encontrado.');

    const totalPriceUSD = supply.priceUSD * quantity;
    const totalPriceGold = supply.priceGold * quantity;

    if (paymentCurrency === 'USD') {
      if (user.usdBalance < totalPriceUSD) {
        throw new Error(`Saldo insuficiente en USD. Requieres $${totalPriceUSD.toFixed(2)} USD.`);
      }
      user.usdBalance -= totalPriceUSD;
    } else {
      if (user.goldBalance < totalPriceGold) {
        throw new Error(`Saldo insuficiente en Monedas de Oro. Requieres ${totalPriceGold} Oro.`);
      }
      user.goldBalance -= totalPriceGold;
    }

    let inv = this.data.inventories[userId];
    if (!inv) {
      inv = [];
      this.data.inventories[userId] = inv;
    }

    const invItem = inv.find(i => i.supplyId === supplyId);
    if (invItem) {
      invItem.quantity += quantity;
    } else {
      inv.push({ supplyId, quantity });
    }

    const now = new Date().toISOString();
    this.data.transactions.unshift({
      id: 'tx_supply_' + Date.now(),
      userId,
      type: 'buy_supply',
      amountUSD: paymentCurrency === 'USD' ? totalPriceUSD : 0,
      amountGold: paymentCurrency === 'GOLD' ? totalPriceGold : 0,
      status: 'completed',
      paymentMethod: paymentCurrency === 'USD' ? 'stripe' : 'gold_balance',
      createdAt: now,
      referenceNote: `Compra de insumo: ${quantity}x ${supply.name}`
    });

    this.saveData();
    const { passwordHash: _, ...publicUser } = user;
    return { user: publicUser, inventory: inv };
  }

  public applySupply(userId: string, plotId: number, supplyId: string): { plot: FarmPlot; inventory: InventoryItem[] } {
    const userPlots = this.getFarmPlots(userId);
    const plot = userPlots.find(p => p.id === plotId);
    if (!plot || !plot.plantVarietyId) {
      throw new Error('Debes seleccionar una parcela con una planta sembrada.');
    }

    const inv = this.data.inventories[userId] || [];
    const invItem = inv.find(i => i.supplyId === supplyId);
    if (!invItem || invItem.quantity <= 0) {
      throw new Error('No tienes este insumo en tu inventario. Cómpralo en la tienda.');
    }

    const supply = SUPPLY_ITEMS.find(s => s.id === supplyId);
    if (!supply) throw new Error('Insumo no encontrado.');

    // Reduce inventory
    invItem.quantity -= 1;

    const now = Date.now();
    const durationMs = supply.durationHours * 3600 * 1000;

    if (supply.type === 'water') {
      plot.waterLevel = 100;
      plot.waterExpiresAt = new Date(now + durationMs).toISOString();
    } else if (supply.type === 'fertilizer') {
      plot.fertilizerLevel = 100;
      plot.fertilizerExpiresAt = new Date(now + durationMs).toISOString();
    } else if (supply.type === 'soil' || supply.type === 'seed') {
      // Soil and Seeds restore and boost both water and fertilizer levels
      plot.waterLevel = 100;
      plot.fertilizerLevel = 100;
      plot.waterExpiresAt = new Date(now + durationMs).toISOString();
      plot.fertilizerExpiresAt = new Date(now + durationMs).toISOString();
    }

    this.saveData();
    return { plot, inventory: inv };
  }

  // --- Wallet & Convert & Withdrawals ---
  public convertGoldToUSD(userId: string, goldAmount: number): { user: User; transaction: Transaction } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    if (goldAmount <= 0) {
      throw new Error('Monto de oro inválido.');
    }

    if (user.goldBalance < goldAmount) {
      throw new Error(`Saldo de oro insuficiente (${user.goldBalance} Oro disponible).`);
    }

    const usdGained = goldAmount / user.goldExchangeRate;
    user.goldBalance -= goldAmount;
    user.usdBalance += usdGained;

    const tx: Transaction = {
      id: 'tx_conv_' + Date.now(),
      userId,
      type: 'convert_gold',
      amountUSD: usdGained,
      amountGold: goldAmount,
      status: 'completed',
      paymentMethod: 'system',
      createdAt: new Date().toISOString(),
      referenceNote: `Conversión: ${goldAmount} Oro ➔ $${usdGained.toFixed(2)} USD`
    };

    this.data.transactions.unshift(tx);
    this.saveData();

    const { passwordHash: _, ...publicUser } = user;
    return { user: publicUser, transaction: tx };
  }

  public requestWithdrawal(
    userId: string,
    amountUSD: number,
    destinationType: 'bank_account' | 'paypal',
    accountDetails: { iban?: string; bankName?: string; accountHolder?: string; paypalEmail?: string }
  ): { user: User; withdrawal: WithdrawalRequest } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const MIN_WITHDRAWAL = 10.00;
    if (amountUSD < MIN_WITHDRAWAL) {
      throw new Error(`El retiro mínimo es de $${MIN_WITHDRAWAL.toFixed(2)} USD.`);
    }

    if (user.usdBalance < amountUSD) {
      throw new Error(`Saldo USD insuficiente ($${user.usdBalance.toFixed(2)} USD disponible).`);
    }

    // Fee calculation (2.5%)
    const feeUSD = Math.round((amountUSD * 0.025) * 100) / 100;
    const netUSD = amountUSD - feeUSD;
    const goldEquivalent = amountUSD * user.goldExchangeRate;

    user.usdBalance -= amountUSD;

    const withdrawal: WithdrawalRequest = {
      id: 'wth_' + Date.now(),
      userId,
      amountUSD,
      amountGold: goldEquivalent,
      destinationType,
      accountDetails,
      feeUSD,
      netUSD,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      txHashOrRef: 'REF-' + Math.floor(100000 + Math.random() * 900000)
    };

    this.data.withdrawals.unshift(withdrawal);

    this.data.transactions.unshift({
      id: 'tx_wth_' + Date.now(),
      userId,
      type: 'withdrawal',
      amountUSD: amountUSD,
      amountGold: 0,
      status: 'pending',
      paymentMethod: destinationType === 'bank_account' ? 'bank_transfer' : 'paypal',
      createdAt: new Date().toISOString(),
      referenceNote: `Solicitud de retiro a ${destinationType === 'bank_account' ? 'Cuenta Bancaria' : 'PayPal'}`
    });

    this.saveData();

    const { passwordHash: _, ...publicUser } = user;
    return { user: publicUser, withdrawal };
  }

  public getUserWithdrawals(userId: string): WithdrawalRequest[] {
    return this.data.withdrawals.filter(w => w.userId === userId);
  }

  public getUserTransactions(userId: string): Transaction[] {
    return this.data.transactions.filter(t => t.userId === userId);
  }

  public depositUSD(userId: string, amountUSD: number, paymentMethod: string): { user: User; transaction: Transaction } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const goldGained = Math.round(amountUSD * (user.goldExchangeRate || 100));
    user.goldBalance += goldGained;

    const tx: Transaction = {
      id: 'tx_dep_' + Date.now(),
      userId,
      type: 'deposit',
      amountUSD,
      amountGold: goldGained,
      status: 'completed',
      paymentMethod: paymentMethod as any,
      createdAt: new Date().toISOString(),
      referenceNote: `Recarga de ${goldGained.toLocaleString('es-ES')} Oros mediante ${paymentMethod === 'stripe' ? 'Tarjeta Bancaria' : 'PayPal'}`
    };

    this.data.transactions.unshift(tx);
    this.saveData();

    const { passwordHash: _, ...publicUser } = user;
    return { user: publicUser, transaction: tx };
  }

  // --- Daily Check-In & Rewards System ---
  public getDailyCheckInStatus(userId: string): {
    streak: number;
    canClaim: boolean;
    lastCheckInDate?: string;
    nextStreak: number;
  } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const canClaim = user.lastCheckInDate !== todayStr;
    let currentStreak = user.checkInStreak || 0;

    if (user.lastCheckInDate) {
      const lastDate = new Date(user.lastCheckInDate);
      const diffDays = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays > 1 && canClaim) {
        currentStreak = 0;
      }
    }

    const nextStreak = canClaim ? (currentStreak % 7) + 1 : (currentStreak === 0 ? 1 : currentStreak);

    return {
      streak: currentStreak,
      canClaim,
      lastCheckInDate: user.lastCheckInDate,
      nextStreak
    };
  }

  public claimDailyCheckIn(userId: string): {
    user: User;
    inventory: InventoryItem[];
    streak: number;
    rewardText: string;
    alreadyClaimedToday: boolean;
  } {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    if (user.lastCheckInDate === todayStr) {
      throw new Error('Ya has reclamado tu recompensa diaria de hoy. ¡Regresa mañana para continuar tu racha!');
    }

    let streak = 1;
    if (user.lastCheckInDate) {
      const lastDate = new Date(user.lastCheckInDate);
      const diffDays = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        streak = ((user.checkInStreak || 1) % 7) + 1;
      } else {
        streak = 1;
      }
    }

    let goldReward = 0;
    const itemsToAdd: Array<{ supplyId: string; quantity: number }> = [];
    let rewardText = '';

    switch (streak) {
      case 1:
        itemsToAdd.push({ supplyId: 'water_basic', quantity: 2 });
        rewardText = '2x Agua de Manantial Básica';
        break;
      case 2:
        itemsToAdd.push({ supplyId: 'fertilizer_compost', quantity: 2 });
        rewardText = '2x Abono Orgánico Compost';
        break;
      case 3:
        itemsToAdd.push({ supplyId: 'water_basic', quantity: 2 });
        itemsToAdd.push({ supplyId: 'fertilizer_compost', quantity: 1 });
        goldReward = 100;
        rewardText = '2x Agua Básica + 1x Abono Compost + 100 Monedas de Oro';
        break;
      case 4:
        itemsToAdd.push({ supplyId: 'fertilizer_humus', quantity: 2 });
        itemsToAdd.push({ supplyId: 'water_mineral', quantity: 1 });
        rewardText = '2x Humus de Lombriz + 1x Agua Mineralizada';
        break;
      case 5:
        itemsToAdd.push({ supplyId: 'water_drip', quantity: 2 });
        goldReward = 200;
        rewardText = '2x Riego por Goteo Pro + 200 Monedas de Oro';
        break;
      case 6:
        itemsToAdd.push({ supplyId: 'fertilizer_volcanix', quantity: 2 });
        itemsToAdd.push({ supplyId: 'seed_fnc', quantity: 1 });
        rewardText = '2x Nutrientes Volcánicos + 1x Semilla Híbrida';
        break;
      case 7:
        itemsToAdd.push({ supplyId: 'water_glacier', quantity: 1 });
        itemsToAdd.push({ supplyId: 'fertilizer_bio_gold', quantity: 1 });
        goldReward = 500;
        rewardText = '¡SUPER BONUS 7 DÍAS! 1x Agua de Glaciar + 1x Bio-Fertilizante Nano-Gold + 500 Monedas de Oro';
        break;
      default:
        itemsToAdd.push({ supplyId: 'water_basic', quantity: 2 });
        rewardText = '2x Agua Básica';
        break;
    }

    let inv = this.data.inventories[userId];
    if (!inv) {
      inv = [];
      this.data.inventories[userId] = inv;
    }

    itemsToAdd.forEach(reward => {
      const existing = inv.find(i => i.supplyId === reward.supplyId);
      if (existing) {
        existing.quantity += reward.quantity;
      } else {
        inv.push({ supplyId: reward.supplyId, quantity: reward.quantity });
      }
    });

    if (goldReward > 0) {
      user.goldBalance += goldReward;
    }

    user.lastCheckInDate = todayStr;
    user.checkInStreak = streak;

    this.data.transactions.unshift({
      id: 'tx_checkin_' + Date.now(),
      userId,
      type: 'harvest',
      amountUSD: 0,
      amountGold: goldReward,
      status: 'completed',
      paymentMethod: 'system',
      createdAt: now.toISOString(),
      referenceNote: `Recompensa Diaria Día ${streak}: ${rewardText}`
    });

    this.saveData();

    const { passwordHash: _, ...publicUser } = user;
    return {
      user: publicUser,
      inventory: inv,
      streak,
      rewardText,
      alreadyClaimedToday: false
    };
  }

  // ==========================================
  // SUPPORT TICKETS & NOTIFICATIONS METHODS
  // ==========================================
  public createSupportTicket(
    userId: string,
    userEmail: string,
    userName: string,
    subject: string,
    message: string
  ): SupportTicket {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }

    const ticket: SupportTicket = {
      id: 'tkt_' + Math.random().toString(36).substring(2, 9),
      userId,
      userEmail,
      userName,
      subject,
      message,
      status: 'open',
      createdAt: new Date().toISOString(),
      notificationEmailSent: true
    };

    this.data.supportTickets.unshift(ticket);
    this.saveData();
    return ticket;
  }

  public getUserSupportTickets(userId: string): SupportTicket[] {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }
    return this.data.supportTickets.filter(t => t.userId === userId);
  }

  public getAllSupportTickets(): SupportTicket[] {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }
    return [...this.data.supportTickets];
  }

  public replySupportTicket(ticketId: string, replyMessage: string, newStatus: TicketStatus = 'resolved'): SupportTicket {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }
    const ticket = this.data.supportTickets.find(t => t.id === ticketId);
    if (!ticket) {
      throw new Error('Ticket no encontrado.');
    }

    ticket.adminReply = replyMessage;
    ticket.repliedAt = new Date().toISOString();
    ticket.status = newStatus;
    this.saveData();
    return ticket;
  }

  public updateTicketStatus(ticketId: string, status: TicketStatus): SupportTicket {
    if (!this.data.supportTickets) {
      this.data.supportTickets = [];
    }
    const ticket = this.data.supportTickets.find(t => t.id === ticketId);
    if (!ticket) {
      throw new Error('Ticket no encontrado.');
    }
    ticket.status = status;
    this.saveData();
    return ticket;
  }
}

export const db = new JsonDB();
export { JWT_SECRET };
