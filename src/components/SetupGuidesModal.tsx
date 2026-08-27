import React, { useState } from 'react';
import { Database, CreditCard, X, Copy, Check, FileText } from 'lucide-react';

interface SetupGuidesModalProps {
  onClose: () => void;
}

export const SetupGuidesModal: React.FC<SetupGuidesModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'sql' | 'stripe'>('sql');
  const [copied, setCopied] = useState(false);

  const sqlCode = `-- ESQUEMA DE BASE DE DATOS POSTGRESQL - CAFÉ ORO
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    gold_balance NUMERIC(15, 2) DEFAULT 1000.00,
    usd_balance NUMERIC(15, 2) DEFAULT 10.00,
    is_2fa_enabled BOOLEAN DEFAULT FALSE,
    auth_provider VARCHAR(20) DEFAULT 'email',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE coffee_varieties (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price_usd NUMERIC(10, 2) NOT NULL,
    base_yield_gold_per_hour NUMERIC(10, 2) NOT NULL,
    roi_daily_pct NUMERIC(5, 2) NOT NULL
);

CREATE TABLE farm_plots (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    plot_index INT NOT NULL,
    plant_variety_id VARCHAR(50) REFERENCES coffee_varieties(id),
    unharvested_gold NUMERIC(15, 2) DEFAULT 0.00,
    water_level INT DEFAULT 100,
    fertilizer_level INT DEFAULT 100
);

CREATE TABLE transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    transaction_type VARCHAR(30) NOT NULL,
    amount_usd NUMERIC(12, 2) DEFAULT 0.00,
    amount_gold NUMERIC(15, 2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'completed'
);

CREATE TABLE withdrawal_requests (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id),
    amount_usd NUMERIC(12, 2) NOT NULL,
    fee_usd NUMERIC(10, 2) NOT NULL,
    net_usd NUMERIC(12, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending'
);`;

  const stripeDoc = `# Configuración de Claves API de Pasarela de Pagos (Stripe & PayPal)

1. STRIPE (Tarjetas de Crédito / Débito)
- Clave Publicable: pk_test_... (o pk_live_...)
- Clave Secreta: sk_test_... (o sk_live_...)
- Configurar webhook en /api/payments/webhook

2. PAYPAL (Retiros & Pagos)
- Client ID: tu_client_id
- Secret Key: tu_secret_key

3. VARIABLES DE ENTORNO EN SERVIDOR (.env):
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
PAYPAL_CLIENT_ID="..."
PAYPAL_SECRET_KEY="..."
`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-stone-900 border border-amber-500/30 rounded-3xl p-6 max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-200 bg-stone-800 rounded-xl"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-stone-100">Documentación de Arquitectura y Configuración</h3>
            <p className="text-xs text-stone-400">Diseño de Base de Datos PostgreSQL e Integración de Pagos</p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex space-x-2 border-b border-stone-800 pb-3 mb-4">
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'sql'
                ? 'bg-amber-500 text-stone-950 shadow-md'
                : 'bg-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Esquema SQL (PostgreSQL)</span>
          </button>

          <button
            onClick={() => setActiveTab('stripe')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
              activeTab === 'stripe'
                ? 'bg-amber-500 text-stone-950 shadow-md'
                : 'bg-stone-800 text-stone-400 hover:text-stone-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Guía de Configuración Stripe / PayPal</span>
          </button>
        </div>

        {/* Content Box */}
        <div className="relative bg-stone-950 rounded-2xl p-4 border border-stone-800 font-mono text-xs text-amber-200/90 overflow-x-auto flex-1">
          <button
            onClick={() => handleCopy(activeTab === 'sql' ? sqlCode : stripeDoc)}
            className="absolute top-3 right-3 bg-stone-800 hover:bg-stone-700 text-stone-200 px-3 py-1.5 rounded-xl text-[11px] font-sans font-bold flex items-center space-x-1 shadow-md"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
          </button>

          <pre className="whitespace-pre-wrap leading-relaxed">
            {activeTab === 'sql' ? sqlCode : stripeDoc}
          </pre>
        </div>
      </div>
    </div>
  );
};
