-- ====================================================================
-- ESQUEMA DE BASE DE DATOS POSTGRESQL - GRANJA VIRTUAL DE CAFÉ MONETIZADA
-- ====================================================================

-- 1. TABLA DE USUARIOS (Users)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    gold_balance NUMERIC(15, 2) DEFAULT 1000.00 NOT NULL, -- Monedas de oro iniciales
    usd_balance NUMERIC(15, 2) DEFAULT 10.00 NOT NULL,   -- Balance en USD
    is_2fa_enabled BOOLEAN DEFAULT FALSE,
    auth_provider VARCHAR(20) DEFAULT 'email' NOT NULL, -- 'email', 'google', 'facebook'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABLA DE VARIEDADES DE CAFÉ (Coffee Varieties Catalog)
CREATE TABLE IF NOT EXISTS coffee_varieties (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    variety_code VARCHAR(50) NOT NULL, -- 'robusta', 'arabica', 'bourbon', 'gesha', 'liberica'
    price_usd NUMERIC(10, 2) NOT NULL,
    price_gold NUMERIC(15, 2) NOT NULL,
    base_yield_gold_per_hour NUMERIC(10, 2) NOT NULL,
    harvest_cycle_minutes INT NOT NULL,
    roi_daily_pct NUMERIC(5, 2) NOT NULL,
    rarity VARCHAR(20) NOT NULL,
    description TEXT
);

-- 3. TABLA DE PARCELAS/TERRENO DE LA GRANJA (Farm Plots)
CREATE TABLE IF NOT EXISTS farm_plots (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    plot_index INT NOT NULL, -- Posición de la parcela (1 a 12)
    plant_variety_id VARCHAR(50) REFERENCES coffee_varieties(id),
    plant_name VARCHAR(100),
    planted_at TIMESTAMP WITH TIME ZONE,
    last_harvested_at TIMESTAMP WITH TIME ZONE,
    unharvested_gold NUMERIC(15, 2) DEFAULT 0.00,
    water_level INT DEFAULT 100 CHECK (water_level BETWEEN 0 AND 100),
    fertilizer_level INT DEFAULT 100 CHECK (fertilizer_level BETWEEN 0 AND 100),
    water_expires_at TIMESTAMP WITH TIME ZONE,
    fertilizer_expires_at TIMESTAMP WITH TIME ZONE,
    total_lifetime_harvested_gold NUMERIC(15, 2) DEFAULT 0.00,
    UNIQUE(user_id, plot_index)
);

-- 4. TABLA DE INSUMOS/TIENDA (Supplies Catalog)
CREATE TABLE IF NOT EXISTS supply_catalog (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    supply_type VARCHAR(20) NOT NULL, -- 'water', 'fertilizer', 'seed'
    price_usd NUMERIC(10, 2) NOT NULL,
    price_gold NUMERIC(15, 2) NOT NULL,
    boost_percent INT DEFAULT 0,
    duration_hours INT DEFAULT 24,
    description TEXT
);

-- 5. TABLA DE INVENTARIO DEL JUGADOR (User Inventory)
CREATE TABLE IF NOT EXISTS user_inventory (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    supply_id VARCHAR(50) REFERENCES supply_catalog(id),
    quantity INT DEFAULT 0 CHECK (quantity >= 0),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, supply_id)
);

-- 6. TABLA DE TRANSACCIONES FINANCIERAS (Transactions)
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    transaction_type VARCHAR(30) NOT NULL, -- 'buy_plant', 'buy_supply', 'harvest', 'convert_gold', 'deposit', 'withdrawal'
    amount_usd NUMERIC(12, 2) DEFAULT 0.00,
    amount_gold NUMERIC(15, 2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'completed', -- 'completed', 'pending', 'failed'
    payment_method VARCHAR(30), -- 'stripe', 'paypal', 'gold_balance', 'bank_transfer'
    reference_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABLA DE SOLICITUDES DE RETIRO (Withdrawal Requests)
CREATE TABLE IF NOT EXISTS withdrawal_requests (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    amount_usd NUMERIC(12, 2) NOT NULL,
    amount_gold NUMERIC(15, 2) NOT NULL,
    destination_type VARCHAR(20) NOT NULL, -- 'bank_account', 'paypal'
    account_details JSONB NOT NULL, -- IBAN, Banco, Nombre Titular o Email PayPal
    fee_usd NUMERIC(10, 2) NOT NULL,
    net_usd NUMERIC(12, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'rejected'
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE,
    tx_hash_or_ref VARCHAR(100)
);

-- ÍNDICES PARA OPTIMIZACIÓN DE CONSULTAS
CREATE INDEX IF NOT EXISTS idx_farm_plots_user ON farm_plots(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user ON withdrawal_requests(user_id);
