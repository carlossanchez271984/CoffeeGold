import nodemailer from 'nodemailer';
import { SupportTicket, WithdrawalRequest, User } from '../types.js';

export const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'carlossanchez271984@gmail.com';

// Lazy initialized transporter
let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!transporter && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: (process.env.SMTP_PORT || '465') === '465',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } catch (err) {
      console.error('Failed to initialize nodemailer transporter:', err);
      transporter = null;
    }
  }
  return transporter;
}

/**
 * Sends an email notification to the administrator (carlossanchez271984@gmail.com)
 * when a user creates a support ticket.
 */
export async function notifyAdminNewTicket(ticket: SupportTicket): Promise<boolean> {
  const mailTransporter = getTransporter();
  
  const subject = `[Café Oro Soporte] Nuevo Ticket #${ticket.id}: ${ticket.subject}`;
  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #14140f; color: #f5f5f5; padding: 24px; border-radius: 12px; max-width: 600px; margin: auto; border: 1px solid #eab308;">
      <h2 style="color: #eab308; margin-top: 0; display: flex; align-items: center; gap: 8px;">
        🌱 Café Oro - Nuevo Mensaje de Soporte
      </h2>
      <p style="font-size: 14px; color: #a8a29e;">Se ha recibido una nueva solicitud de soporte técnico de un usuario en la plataforma.</p>
      
      <div style="background-color: #0c0c08; padding: 16px; border-radius: 8px; margin: 16px 0; border: 1px solid #292524;">
        <p style="margin: 6px 0; font-size: 13px;"><strong>Ticket ID:</strong> <span style="color: #eab308;">${ticket.id}</span></p>
        <p style="margin: 6px 0; font-size: 13px;"><strong>Usuario:</strong> ${ticket.userName}</p>
        <p style="margin: 6px 0; font-size: 13px;"><strong>Correo del Usuario:</strong> <a href="mailto:${ticket.userEmail}?subject=Re: Ticket ${ticket.id} - Café Oro" style="color: #60a5fa;">${ticket.userEmail}</a></p>
        <p style="margin: 6px 0; font-size: 13px;"><strong>Categoría:</strong> ${ticket.subject}</p>
        <p style="margin: 6px 0; font-size: 13px;"><strong>Fecha:</strong> ${new Date(ticket.createdAt).toLocaleString('es-ES')}</p>
      </div>

      <div style="background-color: #1c1917; padding: 16px; border-radius: 8px; border-left: 4px solid #eab308; margin: 16px 0;">
        <h4 style="margin: 0 0 8px 0; color: #fef08a; font-size: 14px;">Mensaje del Usuario:</h4>
        <p style="margin: 0; font-size: 13px; line-height: 1.6; white-space: pre-wrap; color: #e7e5e4;">${ticket.message}</p>
      </div>

      <div style="margin-top: 24px; text-align: center;">
        <a href="mailto:${ticket.userEmail}?subject=Respuesta a Ticket ${ticket.id}: ${encodeURIComponent(ticket.subject)}&body=${encodeURIComponent(`Hola ${ticket.userName},\n\nCon respecto a tu consulta en Café Oro:\n"${ticket.message}"\n\n`)}" 
           style="background-color: #eab308; color: #000; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 8px; display: inline-block; font-size: 14px;">
          Responder Directamente a ${ticket.userName}
        </a>
      </div>

      <hr style="border: 0; border-top: 1px solid #292524; margin: 24px 0 12px 0;" />
      <p style="font-size: 11px; color: #78716c; text-align: center;">Notificación automática enviada a ${ADMIN_EMAIL} desde Café Oro Game-Fi.</p>
    </div>
  `;

  console.log(`\n======================================================`);
  console.log(`📧 [NOTIFICACIÓN DE SOPORTE PARA ${ADMIN_EMAIL}]`);
  console.log(`Ticket: #${ticket.id} | Categoría: ${ticket.subject}`);
  console.log(`De: ${ticket.userName} <${ticket.userEmail}>`);
  console.log(`Mensaje: "${ticket.message}"`);
  console.log(`Fecha: ${new Date(ticket.createdAt).toLocaleString('es-ES')}`);
  console.log(`======================================================\n`);

  if (!mailTransporter) {
    // Transporter not configured with credentials; logged safely to console and internal admin inbox
    return true;
  }

  try {
    await mailTransporter.sendMail({
      from: `"Café Oro Soporte" <${process.env.SMTP_USER || ADMIN_EMAIL}>`,
      to: ADMIN_EMAIL,
      replyTo: ticket.userEmail,
      subject,
      html,
    });
    console.log(`✅ Correo de notificación enviado exitosamente a ${ADMIN_EMAIL}`);
    return true;
  } catch (error) {
    console.error(`⚠️ Error al enviar correo SMTP a ${ADMIN_EMAIL}:`, error);
    return false;
  }
}

/**
 * Sends an email notification to admin when a withdrawal is requested.
 */
export async function notifyAdminWithdrawal(withdrawal: WithdrawalRequest, user: User): Promise<boolean> {
  const mailTransporter = getTransporter();
  const subject = `[Café Oro] Nueva Solicitud de Retiro USD $${withdrawal.amountUSD.toFixed(2)} - ${user.name}`;

  console.log(`\n======================================================`);
  console.log(`💰 [NOTIFICACIÓN DE RETIRO PARA ${ADMIN_EMAIL}]`);
  console.log(`Usuario: ${user.name} (${user.email})`);
  console.log(`Monto: $${withdrawal.amountUSD.toFixed(2)} USD (Neto: $${withdrawal.netUSD.toFixed(2)})`);
  console.log(`Destino: ${withdrawal.destinationType === 'bank_account' ? 'Cuenta Bancaria / IBAN' : 'PayPal'}`);
  console.log(`======================================================\n`);

  if (!mailTransporter) {
    return true;
  }

  try {
    await mailTransporter.sendMail({
      from: `"Café Oro Alertas" <${process.env.SMTP_USER || ADMIN_EMAIL}>`,
      to: ADMIN_EMAIL,
      subject,
      html: `<p>El usuario <strong>${user.name}</strong> (${user.email}) ha solicitado un retiro de <strong>$${withdrawal.amountUSD.toFixed(2)} USD</strong>.</p>`,
    });
    return true;
  } catch (error) {
    console.error(`⚠️ Error al enviar alerta de retiro a ${ADMIN_EMAIL}:`, error);
    return false;
  }
}
