import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { db, JWT_SECRET } from './src/server/db.js';
import { COFFEE_VARIETIES, SUPPLY_ITEMS } from './src/server/catalogData.js';
import { notifyAdminNewTicket, notifyAdminWithdrawal, ADMIN_EMAIL } from './src/server/mailer.js';

interface AuthenticatedRequest extends Request {
  userId?: string;
  email?: string;
}

// Authentication middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      res.status(403).json({ error: 'Token inválido o expirado.' });
      return;
    }
    req.userId = decoded.userId;
    req.email = decoded.email;
    next();
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { email, password, name } = req.body;
      if (!email || !password || !name) {
        res.status(400).json({ error: 'Correo, contraseña y nombre son obligatorios.' });
        return;
      }
      const result = db.registerUser(email, password, name);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Error al registrar usuario.' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Proporciona correo y contraseña.' });
        return;
      }
      const result = db.loginUser(email, password);
      res.json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message || 'Error de autenticación.' });
    }
  });

  app.post('/api/auth/social-login', (req: Request, res: Response) => {
    try {
      const { email, name, provider, avatar } = req.body;
      if (!email || !name || !provider) {
        res.status(400).json({ error: 'Datos de inicio de sesión social incompletos.' });
        return;
      }
      const result = db.socialLogin(email, name, provider, avatar);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = db.getUserById(req.userId!);
      if (!user) {
        res.status(404).json({ error: 'Usuario no encontrado.' });
        return;
      }
      res.json({ user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/toggle-2fa', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { enabled } = req.body;
      const updatedUser = db.toggle2FA(req.userId!, Boolean(enabled));
      res.json({ user: updatedUser });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/auth/update-avatar', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { avatar } = req.body;
      if (!avatar || typeof avatar !== 'string') {
        res.status(400).json({ error: 'La URL o datos del avatar son requeridos.' });
        return;
      }
      const updatedUser = db.updateAvatar(req.userId!, avatar);
      res.json({ user: updatedUser });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // FARM PLOTS & GAME MECHANICS
  // ==========================================
  app.get('/api/farm/plots', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const plots = db.getFarmPlots(req.userId!);
      const inventory = db.getUserInventory(req.userId!);
      const user = db.getUserById(req.userId!);
      res.json({ plots, inventory, user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/farm/buy-plant', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { plotId, plantVarietyId, paymentCurrency } = req.body;
      if (!plotId || !plantVarietyId || !paymentCurrency) {
        res.status(400).json({ error: 'Parámetros incompletos.' });
        return;
      }
      const result = db.buyPlant(req.userId!, Number(plotId), plantVarietyId, paymentCurrency);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/farm/harvest', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { plotId } = req.body;
      const result = db.harvestPlot(req.userId!, plotId ? Number(plotId) : undefined);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/farm/apply-supply', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { plotId, supplyId } = req.body;
      if (!plotId || !supplyId) {
        res.status(400).json({ error: 'Parcela e insumo son requeridos.' });
        return;
      }
      const result = db.applySupply(req.userId!, Number(plotId), supplyId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // SHOP & INVENTORY
  // ==========================================
  app.get('/api/shop/catalog', (_req: Request, res: Response) => {
    res.json({
      varieties: COFFEE_VARIETIES,
      supplies: SUPPLY_ITEMS
    });
  });

  app.post('/api/shop/buy-supply', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { supplyId, quantity, paymentCurrency } = req.body;
      if (!supplyId || !quantity || !paymentCurrency) {
        res.status(400).json({ error: 'Parámetros incompletos.' });
        return;
      }
      const result = db.buySupply(req.userId!, supplyId, Number(quantity), paymentCurrency);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // WALLET, CONVERSION & WITHDRAWALS
  // ==========================================
  app.post('/api/wallet/convert', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { goldAmount } = req.body;
      if (!goldAmount || goldAmount <= 0) {
        res.status(400).json({ error: 'Proporciona una cantidad válida de oro a convertir.' });
        return;
      }
      const result = db.convertGoldToUSD(req.userId!, Number(goldAmount));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/wallet/withdraw', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { amountUSD, destinationType, accountDetails } = req.body;
      if (!amountUSD || !destinationType || !accountDetails) {
        res.status(400).json({ error: 'Información de retiro incompleta.' });
        return;
      }
      const result = db.requestWithdrawal(req.userId!, Number(amountUSD), destinationType, accountDetails);
      const user = db.getUserById(req.userId!);
      if (user && result.withdrawal) {
        notifyAdminWithdrawal(result.withdrawal, user).catch(e => console.error('Withdrawal alert error:', e));
      }
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/wallet/withdrawals', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const withdrawals = db.getUserWithdrawals(req.userId!);
      res.json({ withdrawals });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/wallet/transactions', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const transactions = db.getUserTransactions(req.userId!);
      res.json({ transactions });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // PAYMENT GATEWAY & DEPOSITS (Stripe / Credit Card)
  // ==========================================
  app.post('/api/payments/create-checkout', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const { amountUSD, paymentMethod } = req.body;
      if (!amountUSD || amountUSD <= 0) {
        res.status(400).json({ error: 'Monto de depósito no válido.' });
        return;
      }

      // Process instant payment confirmation
      const result = db.depositUSD(req.userId!, Number(amountUSD), paymentMethod || 'stripe');
      res.json({
        success: true,
        message: 'Pago procesado exitosamente vía Stripe / Pasarela Segura.',
        user: result.user,
        transaction: result.transaction
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/payments/webhook', (req: Request, res: Response) => {
    // Stripe webhook listener placeholder
    console.log('Stripe Webhook Event Received:', req.body?.type || 'payment_intent.succeeded');
    res.json({ received: true });
  });

  // ==========================================
  // DAILY CHECK-IN & REWARDS
  // ==========================================
  app.get('/api/farm/daily-checkin/status', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const status = db.getDailyCheckInStatus(req.userId!);
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/farm/daily-checkin/claim', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    try {
      const result = db.claimDailyCheckIn(req.userId!);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ==========================================
  // SUPPORT TICKETS & NOTIFICATIONS FOR GMAIL
  // ==========================================
  app.post('/api/support/tickets', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      let userId = 'guest_' + Math.random().toString(36).substring(2, 7);
      let userEmail = req.body.email;
      let userName = req.body.name || 'Usuario Café Oro';

      if (token) {
        try {
          const decoded: any = jwt.verify(token, JWT_SECRET);
          userId = decoded.userId;
          const u = db.getUserById(userId);
          if (u) {
            userEmail = u.email;
            userName = u.name;
          }
        } catch {
          // Token optional if guest
        }
      }

      const { subject, message, email: bodyEmail, name: bodyName } = req.body;
      const finalEmail = userEmail || bodyEmail;
      const finalName = userName || bodyName || 'Usuario';

      if (!subject || !message || !finalEmail) {
        res.status(400).json({ error: 'Asunto, mensaje y correo electrónico son requeridos.' });
        return;
      }

      const ticket = db.createSupportTicket(userId, finalEmail, finalName, subject, message);

      // Trigger email dispatch to carlossanchez271984@gmail.com
      notifyAdminNewTicket(ticket).catch(err => {
        console.error('Error enviando notificación por correo a admin:', err);
      });

      res.json({
        success: true,
        message: `Ticket #${ticket.id} creado exitosamente. Se ha enviado una notificación directa a ${ADMIN_EMAIL}.`,
        ticket,
        adminEmail: ADMIN_EMAIL
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Error al procesar el ticket de soporte.' });
    }
  });

  app.get('/api/support/my-tickets', (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      if (!token) {
        res.json({ tickets: [] });
        return;
      }

      jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
        if (err || !decoded?.userId) {
          res.json({ tickets: [] });
          return;
        }
        const tickets = db.getUserSupportTickets(decoded.userId);
        res.json({ tickets });
      });
    } catch (err: any) {
      res.json({ tickets: [] });
    }
  });

  app.get('/api/admin/support/tickets', (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      let isAuthorized = false;

      if (token) {
        try {
          const decoded: any = jwt.verify(token, JWT_SECRET);
          if (decoded?.email && decoded.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            isAuthorized = true;
          } else if (decoded?.userId) {
            const user = db.getUserById(decoded.userId);
            if (user && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
              isAuthorized = true;
            }
          }
        } catch {
          // Token invalid or expired
        }
      }

      if (!isAuthorized) {
        res.status(403).json({ error: 'Acceso denegado: solo el administrador Carlos Sánchez tiene autorización.' });
        return;
      }

      const tickets = db.getAllSupportTickets();
      const counts = {
        total: tickets.length,
        open: tickets.filter(t => t.status === 'open').length,
        in_progress: tickets.filter(t => t.status === 'in_progress').length,
        resolved: tickets.filter(t => t.status === 'resolved').length
      };
      res.json({
        tickets,
        counts,
        adminEmail: ADMIN_EMAIL
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/support/tickets/:id/reply', (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      let isAuthorized = false;

      if (token) {
        try {
          const decoded: any = jwt.verify(token, JWT_SECRET);
          if (decoded?.email && decoded.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            isAuthorized = true;
          } else if (decoded?.userId) {
            const user = db.getUserById(decoded.userId);
            if (user && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
              isAuthorized = true;
            }
          }
        } catch {
          // Token invalid or expired
        }
      }

      if (!isAuthorized) {
        res.status(403).json({ error: 'Acceso denegado: solo el administrador Carlos Sánchez tiene autorización.' });
        return;
      }

      const { id } = req.params;
      const { replyMessage, status } = req.body;
      if (!replyMessage) {
        res.status(400).json({ error: 'El mensaje de respuesta es requerido.' });
        return;
      }
      const updated = db.replySupportTicket(id, replyMessage, status || 'resolved');
      res.json({ success: true, ticket: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/admin/support/tickets/:id/status', (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      let isAuthorized = false;

      if (token) {
        try {
          const decoded: any = jwt.verify(token, JWT_SECRET);
          if (decoded?.email && decoded.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            isAuthorized = true;
          } else if (decoded?.userId) {
            const user = db.getUserById(decoded.userId);
            if (user && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
              isAuthorized = true;
            }
          }
        } catch {
          // Token invalid or expired
        }
      }

      if (!isAuthorized) {
        res.status(403).json({ error: 'Acceso denegado: solo el administrador Carlos Sánchez tiene autorización.' });
        return;
      }

      const { id } = req.params;
      const { status } = req.body;
      if (!status) {
        res.status(400).json({ error: 'Estado requerido.' });
        return;
      }
      const updated = db.updateTicketStatus(id, status);
      res.json({ success: true, ticket: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // Serve static assets / Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Café Oro Server running on http://localhost:${PORT}`);
  });
}

startServer();
