import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, doublePrecision, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').default('Caficultor'),
  avatar: text('avatar'),
  goldBalance: integer('gold_balance').default(1000).notNull(),
  usdBalance: doublePrecision('usd_balance').default(100.0).notNull(),
  twoFactorEnabled: boolean('two_factor_enabled').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const farmPlots = pgTable('farm_plots', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  plotNumber: integer('plot_number').notNull(),
  plantVarietyId: text('plant_variety_id'),
  plantedAt: timestamp('planted_at'),
  lastHarvestedAt: timestamp('last_harvested_at'),
  unharvestedGold: integer('unharvested_gold').default(0).notNull(),
  waterLevel: integer('water_level').default(100).notNull(),
  fertilizerLevel: integer('fertilizer_level').default(100).notNull(),
  healthPercent: integer('health_percent').default(100).notNull(),
});

export const inventoryItems = pgTable('inventory_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  itemId: text('item_id').notNull(),
  quantity: integer('quantity').default(0).notNull(),
});

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  type: text('type').notNull(),
  description: text('description').notNull(),
  amountGold: integer('amount_gold').default(0),
  amountUSD: doublePrecision('amount_usd').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const withdrawalRequests = pgTable('withdrawal_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  amountUSD: doublePrecision('amount_usd').notNull(),
  feeUSD: doublePrecision('fee_usd').notNull(),
  netUSD: doublePrecision('net_usd').notNull(),
  destinationType: text('destination_type').notNull(),
  accountDetails: text('account_details').notNull(),
  status: text('status').default('pending').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  farmPlots: many(farmPlots),
  inventoryItems: many(inventoryItems),
  transactions: many(transactions),
  withdrawalRequests: many(withdrawalRequests),
}));

export const farmPlotsRelations = relations(farmPlots, ({ one }) => ({
  user: one(users, {
    fields: [farmPlots.userId],
    references: [users.id],
  }),
}));
