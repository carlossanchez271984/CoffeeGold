import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  X,
  MessageSquare,
  Send,
  Mail,
  Clock,
  HelpCircle,
  CheckCircle2,
  Sparkles,
  Bot,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  FileText,
  ArrowLeft,
  Inbox,
  AlertCircle,
  ExternalLink,
  Reply,
  UserCheck,
  Check,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import { SupportTicket, TicketStatus } from '../types';
import { api } from '../lib/api';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  userName?: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const ADMIN_EMAIL = 'carlossanchez271984@gmail.com';

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  userEmail = 'usuario@coffeegold.app',
  userName = 'Usuario Café Oro'
}) => {
  const isAdmin = userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const [activeTab, setActiveTab] = useState<'chat' | 'ticket' | 'my_tickets' | 'admin_inbox' | 'faq'>('chat');

  // Ticket Form state
  const [subject, setSubject] = useState('Duda sobre Retiros y Pagos');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // My tickets & Admin Inbox state
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([]);
  const [adminTickets, setAdminTickets] = useState<SupportTicket[]>([]);
  const [adminCounts, setAdminCounts] = useState<{ total: number; open: number; in_progress: number; resolved: number }>({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0
  });
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const [adminFilter, setAdminFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [isReplyingId, setIsReplyingId] = useState<string | null>(null);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: '¡Hola! Bienvenid@ al Soporte de Café Oro. ¿En qué podemos ayudarte hoy con tu granja virtual, cultivos o retiros?',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputChatText, setInputChatText] = useState('');

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Load tickets on open or tab change
  const fetchTickets = async () => {
    setIsLoadingTickets(true);
    try {
      if (isAdmin && activeTab === 'admin_inbox') {
        try {
          const res = await api.getAdminSupportTickets();
          if (res?.tickets) {
            setAdminTickets(res.tickets);
          }
          if (res?.counts) {
            setAdminCounts(res.counts);
          }
        } catch {
          // If token was refreshed or not admin
        }
      }
      if (activeTab === 'my_tickets' || activeTab === 'ticket') {
        try {
          const myRes = await api.getMySupportTickets();
          setMyTickets(myRes?.tickets || []);
        } catch {
          setMyTickets([]);
        }
      }
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTickets();
      if (isAdmin && activeTab === 'chat') {
        // Default to admin inbox if the logged-in user is Carlos Sánchez
        setActiveTab('admin_inbox');
      }
    }
  }, [isOpen, isAdmin, activeTab]);

  if (!isOpen) return null;

  const faqs = [
    {
      q: '¿Cómo convierto mis Monedas de Oro (G) a Dólares (USD)?',
      a: 'Ve a la pestaña "Billetera / Retiros", ingresa la cantidad de Gold que deseas convertir y haz clic en "Convertir a USD". La tasa oficial es de 100 G = $1.00 USD.'
    },
    {
      q: '¿Cuánto tiempo tarda en crecer un cultivo de café?',
      a: 'El ciclo completo toma 12 horas aproximadas. Puedes acelerar el proceso hasta un +50% comprando Agua Fértil o Fertilizante Orgánico en la Tienda.'
    },
    {
      q: '¿Cuáles son los métodos de retiro disponibles?',
      a: 'Ofrecemos retiros a través de Transferencia Bancaria Directa (IBAN / CLABE / Cuenta Bancaria) y cuentas PayPal vinculadas.'
    },
    {
      q: '¿A qué correo llegan las notificaciones de los usuarios?',
      a: `Todas las notificaciones de soporte y solicitudes de retiro se envían automáticamente al correo de administración oficial: ${ADMIN_EMAIL}.`
    },
    {
      q: '¿Cómo protejo mi cuenta con 2FA?',
      a: 'Ingresa a tu "Perfil", desplázate a la sección de Seguridad y activa la Autenticación de Dos Factores (2FA).'
    }
  ];

  const handleQuickQuestion = (questionText: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: questionText,
      time: timeStr
    };

    let reply = 'Gracias por tu consulta. Tu mensaje ha sido registrado y el administrador Carlos Sánchez lo revisará a la brevedad.';
    if (questionText.includes('retirar')) {
      reply = 'Para retirar tus fondos, ve a "Billetera / Retiros" -> "Solicitar Retiro USD". Selecciona Cuenta Bancaria o PayPal e ingresa tus datos. Los retiros se procesan en menos de 24 horas.';
    } else if (questionText.includes('crecer') || questionText.includes('acelerar')) {
      reply = 'Puedes regar tus plantas con Agua (+15% velocidad) o Fertilizante (+30% velocidad) desde tu inventario para acelerar la cosecha.';
    } else if (questionText.includes('ganar más Gold') || questionText.includes('oro')) {
      reply = 'Para maximizar ganancias, compra variedades épicas como Bourbon o Gesha en la Tienda. Producen un mayor rendimiento en Monedas de Oro por hora.';
    } else if (questionText.includes('notificación') || questionText.includes('correo') || questionText.includes('gmail')) {
      reply = `Las notificaciones de soporte se canalizan directamente al correo oficial: ${ADMIN_EMAIL}. También puedes enviar un ticket desde la pestaña "Enviar Ticket".`;
    }

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'bot',
      text: reply,
      time: timeStr
    };

    setChatMessages(prev => [...prev, userMsg, botMsg]);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChatText.trim()) return;
    handleQuickQuestion(inputChatText);
    setInputChatText('');
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketMessage.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await api.createSupportTicket({
        subject,
        message: ticketMessage,
        email: userEmail,
        name: userName
      });

      setCreatedTicket(res.ticket);
      setTicketSuccess(true);
      setTicketMessage('');
      fetchTickets();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al enviar el ticket de soporte.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminReply = async (ticketId: string) => {
    const text = replyTextMap[ticketId];
    if (!text || !text.trim()) return;

    setIsReplyingId(ticketId);
    try {
      await api.replySupportTicket(ticketId, text.trim(), 'resolved');
      setReplyTextMap(prev => ({ ...prev, [ticketId]: '' }));
      await fetchTickets();
    } catch (err) {
      console.error('Error respondiendo ticket:', err);
    } finally {
      setIsReplyingId(null);
    }
  };

  const handleUpdateStatus = async (ticketId: string, status: TicketStatus) => {
    try {
      await api.updateSupportTicketStatus(ticketId, status);
      await fetchTickets();
    } catch (err) {
      console.error('Error actualizando estado:', err);
    }
  };

  const filteredAdminTickets = adminTickets.filter(t => {
    if (adminFilter !== 'all' && t.status !== adminFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.subject.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.userEmail.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>Nuevo / Abierto</span>
          </span>
        );
      case 'in_progress':
        return (
          <span className="bg-blue-500/10 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span>En Proceso</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
            <Check className="w-3 h-3 text-emerald-400" />
            <span>Resuelto</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-[#14140f] border border-white/10 rounded-[28px] sm:rounded-[32px] w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col my-6 max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-[#0c0c08] p-4 sm:p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#eab308]/10 border border-[#eab308]/30 flex items-center justify-center text-[#eab308] shadow-lg shadow-amber-500/10">
              <LifeBuoy className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight">Centro de Soporte & Notificaciones</h2>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>24/7 Activo</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5 flex items-center space-x-1">
                <span>Notificaciones conectadas a:</span>
                <strong className="text-amber-400">{ADMIN_EMAIL}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer shadow-md"
              title="Cerrar modal"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Volver</span>
            </button>
          </div>
        </div>

        {/* Support Navigation Tabs */}
        <div className="bg-[#0c0c08]/80 px-4 sm:px-6 py-2 border-b border-white/5 flex items-center space-x-1 sm:space-x-2 overflow-x-auto">
          {/* Admin Inbox Tab: ONLY visible for Carlos Sánchez (carlossanchez271984@gmail.com) */}
          {isAdmin && (
            <button
              onClick={() => {
                setActiveTab('admin_inbox');
                fetchTickets();
              }}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer relative ${
                activeTab === 'admin_inbox'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md'
                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Buzón Admin (Gmail)</span>
              {adminCounts.open > 0 && (
                <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${activeTab === 'admin_inbox' ? 'bg-black text-amber-400' : 'bg-red-500 text-white'}`}>
                  {adminCounts.open}
                </span>
              )}
            </button>
          )}

          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-[#eab308] text-black shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Chatbot IA</span>
          </button>

          <button
            onClick={() => setActiveTab('ticket')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'ticket'
                ? 'bg-[#eab308] text-black shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Enviar Ticket</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('my_tickets');
              fetchTickets();
            }}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'my_tickets'
                ? 'bg-[#eab308] text-black shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Mis Tickets ({myTickets.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'faq'
                ? 'bg-[#eab308] text-black shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Preguntas Frecuentes</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">

          {/* TAB: ADMIN INBOX (carlossanchez271984@gmail.com) */}
          {activeTab === 'admin_inbox' && (
            <div className="space-y-4">
              {/* Notification Banner */}
              <div className="bg-gradient-to-r from-amber-950/50 via-stone-900 to-black p-4 rounded-2xl border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                      <span>Buzón de Notificaciones de Soporte</span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30 font-bold">Admin</span>
                    </h3>
                    <p className="text-[11px] text-gray-300">
                      Todos los tickets enviados por los usuarios se registran aquí y se notifican directamente a: <strong className="text-amber-300">{ADMIN_EMAIL}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADMIN_EMAIL)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-xl border border-white/10 flex items-center space-x-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                    <span>Abrir Gmail</span>
                  </a>
                  <button
                    onClick={fetchTickets}
                    disabled={isLoadingTickets}
                    className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-500/30 flex items-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTickets ? 'animate-spin' : ''}`} />
                    <span>Actualizar</span>
                  </button>
                </div>
              </div>

              {/* Counts Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div 
                  onClick={() => setAdminFilter('all')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    adminFilter === 'all' ? 'bg-amber-500/15 border-amber-500/50' : 'bg-[#0c0c08] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="text-[11px] text-gray-400 font-bold">Total Mensajes</div>
                  <div className="text-xl font-black text-white mt-1">{adminCounts.total}</div>
                </div>

                <div 
                  onClick={() => setAdminFilter('open')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    adminFilter === 'open' ? 'bg-amber-500/20 border-amber-500/50' : 'bg-[#0c0c08] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="text-[11px] text-amber-300 font-bold flex items-center justify-between">
                    <span>Nuevos / Pendientes</span>
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  </div>
                  <div className="text-xl font-black text-amber-400 mt-1">{adminCounts.open}</div>
                </div>

                <div 
                  onClick={() => setAdminFilter('in_progress')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    adminFilter === 'in_progress' ? 'bg-blue-500/20 border-blue-500/50' : 'bg-[#0c0c08] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="text-[11px] text-blue-300 font-bold">En Proceso</div>
                  <div className="text-xl font-black text-blue-400 mt-1">{adminCounts.in_progress}</div>
                </div>

                <div 
                  onClick={() => setAdminFilter('resolved')}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                    adminFilter === 'resolved' ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-[#0c0c08] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="text-[11px] text-emerald-300 font-bold">Resueltos</div>
                  <div className="text-xl font-black text-emerald-400 mt-1">{adminCounts.resolved}</div>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar por usuario, correo o asunto..."
                    className="w-full bg-[#0c0c08] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="flex items-center space-x-1.5 self-end text-xs text-gray-400">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filtro:</span>
                  <span className="font-bold text-amber-400 uppercase text-[10px]">
                    {adminFilter === 'all' ? 'Todos' : adminFilter === 'open' ? 'Nuevos' : adminFilter === 'in_progress' ? 'En Proceso' : 'Resueltos'}
                  </span>
                </div>
              </div>

              {/* Tickets List */}
              {isLoadingTickets ? (
                <div className="py-12 text-center text-gray-400 text-xs">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-amber-400 mb-2" />
                  Cargando notificaciones de soporte...
                </div>
              ) : filteredAdminTickets.length === 0 ? (
                <div className="bg-[#0c0c08] border border-white/5 rounded-2xl p-8 text-center text-gray-400 space-y-2">
                  <Inbox className="w-8 h-8 mx-auto text-gray-500" />
                  <p className="text-xs font-semibold text-white">No hay mensajes en esta categoría</p>
                  <p className="text-[11px] text-gray-500">
                    {searchQuery ? 'Prueba cambiando los términos de búsqueda.' : 'Cuando los usuarios envíen tickets, aparecerán aquí y en tu Gmail.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAdminTickets.map(ticket => (
                    <div
                      key={ticket.id}
                      className="bg-[#0c0c08] border border-white/10 hover:border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-3 transition-all shadow-md"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-black text-amber-400 font-mono">#{ticket.id}</span>
                            <h4 className="text-xs sm:text-sm font-extrabold text-white">{ticket.subject}</h4>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                            <span className="text-gray-300 font-semibold">{ticket.userName}</span>
                            <span>•</span>
                            <a
                              href={`mailto:${ticket.userEmail}?subject=Re: Ticket ${ticket.id} - Café Oro`}
                              className="text-blue-400 hover:underline"
                            >
                              {ticket.userEmail}
                            </a>
                            <span>•</span>
                            <span>{new Date(ticket.createdAt).toLocaleString('es-ES')}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 self-start sm:self-center">
                          {getStatusBadge(ticket.status)}
                          
                          {/* Status toggle button */}
                          {ticket.status !== 'resolved' ? (
                            <button
                              onClick={() => handleUpdateStatus(ticket.id, 'resolved')}
                              className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-500/20 cursor-pointer transition-all"
                            >
                              Marcar Resuelto
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateStatus(ticket.id, 'open')}
                              className="bg-white/5 hover:bg-white/10 text-gray-400 text-[10px] font-bold px-2 py-1 rounded-lg border border-white/10 cursor-pointer transition-all"
                            >
                              Reabrir
                            </button>
                          )}
                        </div>
                      </div>

                      {/* User message content */}
                      <div className="bg-[#14140f] p-3.5 rounded-xl border border-white/5 text-xs text-gray-200 leading-relaxed whitespace-pre-wrap">
                        {ticket.message}
                      </div>

                      {/* Existing Admin Reply */}
                      {ticket.adminReply && (
                        <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-amber-300 font-bold">
                            <span className="flex items-center space-x-1">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Respuesta enviada al usuario:</span>
                            </span>
                            {ticket.repliedAt && (
                              <span className="text-[10px] text-gray-400">{new Date(ticket.repliedAt).toLocaleString('es-ES')}</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-200">{ticket.adminReply}</p>
                        </div>
                      )}

                      {/* Admin Quick Reply Form */}
                      <div className="pt-1 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Escribe una respuesta para el usuario..."
                          value={replyTextMap[ticket.id] || ''}
                          onChange={e => setReplyTextMap({ ...replyTextMap, [ticket.id]: e.target.value })}
                          className="flex-1 bg-[#14140f] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 placeholder-gray-500"
                        />
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleAdminReply(ticket.id)}
                            disabled={isReplyingId === ticket.id || !replyTextMap[ticket.id]?.trim()}
                            className="bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold text-xs px-4 py-2 rounded-xl transition-all flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            <span>{isReplyingId === ticket.id ? 'Guardando...' : 'Responder & Resolver'}</span>
                          </button>

                          <a
                            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ticket.userEmail)}&su=${encodeURIComponent(`Respuesta a Ticket ${ticket.id}: ${ticket.subject}`)}&body=${encodeURIComponent(`Hola ${ticket.userName},\n\nCon respecto a tu consulta en Café Oro:\n"${ticket.message}"\n\n`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3 py-2 rounded-xl border border-white/10 flex items-center space-x-1 transition-all"
                            title="Responder enviando correo desde Gmail"
                          >
                            <Mail className="w-3.5 h-3.5 text-blue-400" />
                            <span>Gmail</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 1: CHATBOT ASSISTANT */}
          {activeTab === 'chat' && (
            <div className="space-y-4">
              <div className="bg-[#0c0c08] border border-white/5 rounded-2xl p-4 min-h-[220px] max-h-[300px] overflow-y-auto space-y-3">
                {chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex items-start space-x-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="w-7 h-7 rounded-lg bg-[#eab308]/20 text-[#eab308] flex items-center justify-center text-xs shrink-0 border border-[#eab308]/30">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#eab308] text-black font-semibold rounded-tr-none'
                          : 'bg-[#1a1a12] text-gray-200 border border-white/10 rounded-tl-none'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <span
                        className={`text-[9px] block mt-1 ${
                          msg.sender === 'user' ? 'text-black/60 text-right' : 'text-gray-500'
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fast suggestions */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider shrink-0">Consultas Rápidas:</span>
                {[
                  '¿Cómo puedo retirar a mi cuenta o PayPal?',
                  '¿Cómo acelerar el crecimiento del café?',
                  '¿Cómo funcionan las notificaciones a Gmail?'
                ].map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuickQuestion(q)}
                    className="bg-[#0c0c08] hover:bg-white/10 border border-white/10 text-gray-300 hover:text-amber-300 text-[11px] px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inputChatText}
                  onChange={e => setInputChatText(e.target.value)}
                  placeholder="Escribe tu duda aquí o envía un ticket a soporte..."
                  className="flex-1 bg-[#0c0c08] border border-white/10 rounded-2xl py-3 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
                />
                <button
                  type="submit"
                  disabled={!inputChatText.trim()}
                  className="bg-[#eab308] hover:bg-yellow-400 text-black p-3 rounded-2xl transition-all cursor-pointer disabled:opacity-50 shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: TICKET FORM */}
          {activeTab === 'ticket' && (
            <div className="space-y-4">
              {ticketSuccess ? (
                <div className="bg-green-950/60 border border-green-500/30 p-6 rounded-2xl text-center space-y-3 animate-fade-in">
                  <div className="w-12 h-12 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto border border-green-500/30">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-extrabold text-white">¡Ticket Enviado Exitosamente!</h4>
                  <p className="text-xs text-gray-300 max-w-md mx-auto leading-relaxed">
                    Hemos registrado tu solicitud con el ID <strong className="text-amber-400">#{createdTicket?.id}</strong>.
                    Se ha enviado una notificación directa a <strong className="text-amber-300">{ADMIN_EMAIL}</strong>.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ADMIN_EMAIL)}&su=${encodeURIComponent(`[Ticket #${createdTicket?.id}] ${createdTicket?.subject}`)}&body=${encodeURIComponent(`Hola Carlos Sánchez,\n\nTe contacto desde Café Oro (Ticket #${createdTicket?.id}):\n\n"${createdTicket?.message}"\n\nMi correo: ${userEmail}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-white/15 flex items-center space-x-2 transition-all cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-amber-400" />
                      <span>Abrir en Gmail</span>
                    </a>

                    <button
                      onClick={() => {
                        setTicketSuccess(false);
                        setCreatedTicket(null);
                      }}
                      className="bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-md"
                    >
                      Enviar otro ticket
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  {errorMessage && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-xl text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="bg-[#0c0c08] p-3 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                    <div className="text-gray-400">
                      Remitente: <strong className="text-white">{userName}</strong> ({userEmail})
                    </div>
                    <div className="text-[11px] text-amber-400 font-semibold flex items-center space-x-1">
                      <Mail className="w-3.5 h-3.5" />
                      <span>Destino: {ADMIN_EMAIL}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
                      Categoría del Problema
                    </label>
                    <select
                      value={subject}
                      onChange={e => setSubject(e.target.value)}
                      className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#eab308]"
                    >
                      <option value="Duda sobre Retiros y Pagos">Duda sobre Retiros y Pagos (Banco / PayPal)</option>
                      <option value="Problema con Cosechas o Fertilizante">Problema con Cosechas o Fertilizante</option>
                      <option value="Inconveniente con Saldo Gold o USD">Inconveniente con Saldo Gold o USD</option>
                      <option value="Sugerencia o Comentario">Sugerencia o Comentario</option>
                      <option value="Seguridad de la Cuenta o 2FA">Seguridad de la Cuenta o 2FA</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1.5">
                      Detalle de tu Consulta o Mensaje
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={ticketMessage}
                      onChange={e => setTicketMessage(e.target.value)}
                      placeholder="Explica detalladamente qué sucedió o qué asistencia necesitas..."
                      className="w-full bg-[#0c0c08] border border-white/10 rounded-2xl py-3 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#eab308]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !ticketMessage.trim()}
                    className="w-full bg-[#eab308] hover:bg-yellow-400 text-black font-extrabold py-3.5 rounded-2xl transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    <FileText className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-wider">
                      {isSubmitting ? 'Enviando y Notificando a Gmail...' : 'Enviar Ticket & Notificar a Soporte'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: MY TICKETS */}
          {activeTab === 'my_tickets' && (
            <div className="space-y-3">
              {myTickets.length === 0 ? (
                <div className="bg-[#0c0c08] border border-white/5 rounded-2xl p-8 text-center text-gray-400 space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto text-gray-500" />
                  <p className="text-xs font-semibold text-white">No tienes tickets enviados todavía</p>
                  <p className="text-[11px] text-gray-500">Puedes enviar un ticket desde la pestaña "Enviar Ticket" cuando necesites ayuda.</p>
                </div>
              ) : (
                myTickets.map(ticket => (
                  <div key={ticket.id} className="bg-[#0c0c08] border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div>
                        <span className="text-xs font-bold text-amber-400 font-mono">#{ticket.id}</span>
                        <h4 className="text-xs font-extrabold text-white mt-0.5">{ticket.subject}</h4>
                        <span className="text-[10px] text-gray-400">{new Date(ticket.createdAt).toLocaleString('es-ES')}</span>
                      </div>
                      <div>{getStatusBadge(ticket.status)}</div>
                    </div>

                    <p className="text-xs text-gray-300 bg-[#14140f] p-3 rounded-xl border border-white/5 whitespace-pre-wrap">
                      {ticket.message}
                    </p>

                    {ticket.adminReply && (
                      <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-amber-300 font-bold">
                          <span>Respuesta de Carlos Sánchez (Soporte):</span>
                          {ticket.repliedAt && (
                            <span className="text-[10px] text-gray-400">{new Date(ticket.repliedAt).toLocaleString('es-ES')}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-200">{ticket.adminReply}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="bg-[#0c0c08] border border-white/5 rounded-2xl overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full p-4 text-left flex items-center justify-between text-xs font-extrabold text-white hover:text-amber-300 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 pt-0 text-xs text-gray-300 border-t border-white/5 bg-[#14140f]/50 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="bg-[#0c0c08] p-3.5 px-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-400">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Atención segura garantizada en Café Oro</span>
          </div>
          <div className="text-stone-400">
            Administrador asignado: <span className="text-amber-400 font-bold">{ADMIN_EMAIL}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
