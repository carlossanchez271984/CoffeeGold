import React, { useState } from 'react';
import coffeePlantLogo from '../assets/images/coffeegold_game_logo_1786389441725.jpg';
import { Mail, Lock, User as UserIcon, X, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name: string) => Promise<void>;
  onSocialLogin: (email: string, name: string, provider: 'google' | 'facebook') => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onLogin,
  onRegister,
  onSocialLogin
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('El nombre de usuario es obligatorio.');
        await onRegister(email, password, name);
      } else {
        await onLogin(email, password);
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error en autenticación.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleMock = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await onSocialLogin('carlossanchez271984@gmail.com', 'Carlos Sánchez', 'google');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookMock = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await onSocialLogin('carlos_fb@facebook.com', 'Carlos Sánchez (Facebook)', 'facebook');
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#14140f] border border-white/10 rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl overflow-hidden border border-[#eab308]/50 shadow-[0_0_25px_rgba(234,179,8,0.35)] bg-[#0c0c08] flex items-center justify-center">
            <img
              src={coffeePlantLogo}
              alt="Planta de Café"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#eab308] bg-[#eab308]/10 px-3 py-1 rounded-full border border-[#eab308]/20">
            Granja Virtual CoffeeGold
          </span>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-2">
            {isRegister ? 'Regístrate Gratis' : 'Acceso a tu Cuenta'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Ingresa a tu hacienda cafetera y gestiona tus retiros en USD
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 bg-rose-950/80 border border-rose-500/40 text-rose-200 px-4 py-3 rounded-2xl flex items-center space-x-2 text-xs shadow-lg">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login / Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
                USUARIO
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Nombre de usuario o apodo"
                  className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
                />
                <UserIcon className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
              USUARIO (Correo o Usuario)
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="usuario@ejemplo.com"
                className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
              />
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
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
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
              />
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <span className="text-xs font-black uppercase tracking-wider">
              {loading ? 'Procesando...' : isRegister ? 'Registrar Cuenta' : 'Iniciar sesión'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Social Registration / Logins */}
        <div className="mt-6 pt-5 border-t border-white/5 space-y-3 text-center">
          <p className="text-xs font-bold text-gray-300 uppercase tracking-widest">Regístrate con redes</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleGoogleMock}
              disabled={loading}
              className="bg-[#0c0c08] hover:bg-white/10 border border-white/10 text-white py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"/>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"/>
                <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
              </svg>
              <span>Gmail</span>
            </button>

            <button
              type="button"
              onClick={handleFacebookMock}
              disabled={loading}
              className="bg-[#0c0c08] hover:bg-white/10 border border-white/10 text-white py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm"
            >
              <svg className="w-4 h-4 fill-blue-500" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              <span>Facebook</span>
            </button>
          </div>
        </div>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs font-bold text-[#eab308] hover:underline cursor-pointer"
          >
            {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : 'Regístrate aquí'}
          </button>
        </div>
      </div>
    </div>
  );
};
