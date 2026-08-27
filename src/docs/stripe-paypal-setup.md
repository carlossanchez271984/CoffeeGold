# Guía de Configuración e Integración de Pagos (Stripe y PayPal)

Esta guía explica cómo configurar las claves API reales de Stripe y PayPal en la aplicación **Café Oro - Granja Virtual Monetizada**.

---

## 1. Integración con Stripe (Tarjetas de Crédito y Débito)

### Pasos para Obtener Claves en Stripe:
1. Regístrate o inicia sesión en el panel oficial de [Stripe Dashboard](https://dashboard.stripe.com/).
2. Ve a la sección **Desarrolladores > Claves API** (Developers > API Keys).
3. Copia las siguientes claves:
   - **Clave Publicable (Publishable Key):** Empieza con `pk_test_...` (o `pk_live_...` en producción).
   - **Clave Secreta (Secret Key):** Empieza con `sk_test_...` (o `sk_live_...` en producción).

### Configuración de Variables de Entorno (`.env`):
Edita el archivo `.env` o configura los secretos en tu servidor con estas variables:

```env
STRIPE_PUBLIC_KEY="pk_test_tu_clave_publica_aqui"
STRIPE_SECRET_KEY="sk_test_tu_clave_secreta_aqui"
STRIPE_WEBHOOK_SECRET="whsec_tu_webhook_secret_aqui"
```

### Configurar Webhooks de Stripe:
1. En Stripe Dashboard, dirígete a **Desarrolladores > Webhooks**.
2. Añade un nuevo endpoint con la URL de tu aplicación:
   `https://tu-dominio.com/api/payments/webhook`
3. Selecciona los eventos a escuchar: `checkout.session.completed` y `payment_intent.succeeded`.

---

## 2. Integración con PayPal (Retiros y Compras)

### Pasos para Obtener Claves de PayPal:
1. Accede al portal de desarrolladores de PayPal en [PayPal Developer](https://developer.paypal.com/).
2. Crea una aplicación en la sección **My Apps & Credentials**.
3. Copia el **Client ID** y el **Secret Key**.

### Configuración de Variables de Entorno (`.env`):
```env
PAYPAL_CLIENT_ID="tu_paypal_client_id_aqui"
PAYPAL_SECRET_KEY="tu_paypal_secret_key_aqui"
PAYPAL_MODE="sandbox" # Cambiar a "live" para producción real
```

---

## 3. Retiros a Cuentas Bancarias (Payouts)

Para procesar retiros bancarios automatizados a cuentas IBAN/CLABE o PayPal:
- Puedes utilizar **Stripe Connect Custom/Express Payouts** o **PayPal Payouts API**.
- En la aplicación, cuando un usuario solicita un retiro desde el módulo de Cartera, la solicitud queda registrada en la tabla `withdrawal_requests` con estado `pending`.
- Puedes aprobarlas automáticamente mediante la API de Payouts o gestionarlas mediante el panel de administración seguro del backend.
