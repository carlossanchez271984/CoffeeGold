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
} from '../types';

const TOKEN_KEY = 'cafe_oro_auth_token';

export const authStorage = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY)
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers as Record<string, string>)
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(endpoint, {
    ...options,
    headers
  });

  const contentType = res.headers.get('content-type') || '';
  let data: any = null;

  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null);
  } else {
    const text = await res.text().catch(() => '');
    if (!res.ok) {
      throw new Error(`Error en el servidor (${res.status}): ${text.slice(0, 100)}`);
    }
    // In case endpoint returned plain text
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || `Error ${res.status}: Ocurrió un error en la solicitud.`);
  }
  return data as T;
}

export const api = {
  // Auth
  register: (email: string, password: string, name: string) =>
    apiFetch<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    }),

  login: (email: string, password: string) =>
    apiFetch<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  socialLogin: (email: string, name: string, provider: 'google' | 'facebook', avatar?: string) =>
    apiFetch<{ user: User; token: string }>('/api/auth/social-login', {
      method: 'POST',
      body: JSON.stringify({ email, name, provider, avatar })
    }),

  getCurrentUser: () => apiFetch<{ user: User }>('/api/auth/me'),

  toggle2FA: (enabled: boolean) =>
    apiFetch<{ user: User }>('/api/auth/toggle-2fa', {
      method: 'POST',
      body: JSON.stringify({ enabled })
    }),

  updateAvatar: (avatar: string) =>
    apiFetch<{ user: User }>('/api/auth/update-avatar', {
      method: 'POST',
      body: JSON.stringify({ avatar })
    }),

  // Farm
  getFarmState: () =>
    apiFetch<{ plots: FarmPlot[]; inventory: InventoryItem[]; user: User }>('/api/farm/plots'),

  buyPlant: (plotId: number, plantVarietyId: string, paymentCurrency: 'USD' | 'GOLD') =>
    apiFetch<{ user: User; plot: FarmPlot }>('/api/farm/buy-plant', {
      method: 'POST',
      body: JSON.stringify({ plotId, plantVarietyId, paymentCurrency })
    }),

  harvest: (plotId?: number) =>
    apiFetch<{ harvestedGold: number; user: User; plots: FarmPlot[] }>('/api/farm/harvest', {
      method: 'POST',
      body: JSON.stringify({ plotId })
    }),

  applySupply: (plotId: number, supplyId: string) =>
    apiFetch<{ plot: FarmPlot; inventory: InventoryItem[] }>('/api/farm/apply-supply', {
      method: 'POST',
      body: JSON.stringify({ plotId, supplyId })
    }),

  // Shop
  getCatalog: () =>
    apiFetch<{ varieties: CoffeeVariety[]; supplies: SupplyItem[] }>('/api/shop/catalog'),

  buySupply: (supplyId: string, quantity: number, paymentCurrency: 'USD' | 'GOLD') =>
    apiFetch<{ user: User; inventory: InventoryItem[] }>('/api/shop/buy-supply', {
      method: 'POST',
      body: JSON.stringify({ supplyId, quantity, paymentCurrency })
    }),

  // Wallet
  convertGold: (goldAmount: number) =>
    apiFetch<{ user: User; transaction: Transaction }>('/api/wallet/convert', {
      method: 'POST',
      body: JSON.stringify({ goldAmount })
    }),

  requestWithdrawal: (
    amountUSD: number,
    destinationType: 'bank_account' | 'paypal',
    accountDetails: { iban?: string; bankName?: string; accountHolder?: string; paypalEmail?: string }
  ) =>
    apiFetch<{ user: User; withdrawal: WithdrawalRequest }>('/api/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amountUSD, destinationType, accountDetails })
    }),

  getWithdrawals: () =>
    apiFetch<{ withdrawals: WithdrawalRequest[] }>('/api/wallet/withdrawals'),

  getTransactions: () =>
    apiFetch<{ transactions: Transaction[] }>('/api/wallet/transactions'),

  // Payments / Deposit USD
  depositUSD: (amountUSD: number, paymentMethod: string) =>
    apiFetch<{ success: boolean; user: User; transaction: Transaction }>('/api/payments/create-checkout', {
      method: 'POST',
      body: JSON.stringify({ amountUSD, paymentMethod })
    }),

  // Daily Check-In
  getDailyCheckInStatus: () =>
    apiFetch<{ streak: number; canClaim: boolean; lastCheckInDate?: string; nextStreak: number }>(
      '/api/farm/daily-checkin/status'
    ),

  claimDailyCheckIn: () =>
    apiFetch<{
      user: User;
      inventory: InventoryItem[];
      streak: number;
      rewardText: string;
      alreadyClaimedToday: boolean;
    }>('/api/farm/daily-checkin/claim', {
      method: 'POST'
    }),

  // Support & Admin Tickets
  createSupportTicket: (data: { subject: string; message: string; email?: string; name?: string }) =>
    apiFetch<{ success: boolean; message: string; ticket: SupportTicket; adminEmail: string }>(
      '/api/support/tickets',
      {
        method: 'POST',
        body: JSON.stringify(data)
      }
    ),

  getMySupportTickets: () =>
    apiFetch<{ tickets: SupportTicket[] }>('/api/support/my-tickets'),

  getAdminSupportTickets: () =>
    apiFetch<{
      tickets: SupportTicket[];
      counts: { total: number; open: number; in_progress: number; resolved: number };
      adminEmail: string;
    }>('/api/admin/support/tickets'),

  replySupportTicket: (ticketId: string, replyMessage: string, status?: TicketStatus) =>
    apiFetch<{ success: boolean; ticket: SupportTicket }>(`/api/admin/support/tickets/${ticketId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ replyMessage, status })
    }),

  updateSupportTicketStatus: (ticketId: string, status: TicketStatus) =>
    apiFetch<{ success: boolean; ticket: SupportTicket }>(`/api/admin/support/tickets/${ticketId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status })
    })
};
