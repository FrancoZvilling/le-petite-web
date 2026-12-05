# Guía de Despliegue y Seguridad — Anette ma petite

Seguí estos pasos en orden para poner la tienda en producción sobre **Firebase (Plan Blaze)**.

---

## 1. Preparar Firebase y Vincular Proyecto

1. Instalá/iniciá sesión en Firebase CLI (ya verificada v15 instalada localmente):
   ```powershell
   firebase login
   ```
2. Entrá a `backend/`, copiá `.firebaserc.example` como `.firebaserc` y colocá tu `projectId` real (o ejecutá `firebase use --add`).
3. En **Firebase Console** habilitá:
   - **Authentication** → Proveedor *Correo electrónico / contraseña*.
   - **Firestore Database** → Modo producción (región sugerida `southamerica-east1`).
   - **Storage** → Bucket por defecto.
   - **Plan Blaze** (requerido para Cloud Functions v2).

---

## 2. Configurar Variables de Entorno y Secretos (NUNCA en Git)

### Frontend (`frontend/.env`)
Verificá que `frontend/.env` tenga únicamente las 6 claves públicas `VITE_FIREBASE_*` (plantilla en `frontend/.env.example`).

### Backend — Secretos en Firebase Secret Manager (Producción)
Ejecutá desde `backend/` para guardar las claves sensibles de forma cifrada en Google Cloud (nunca en el código):

```powershell
firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set MERCADOPAGO_ACCESS_TOKEN
firebase functions:secrets:set MERCADOPAGO_WEBHOOK_SECRET
```

### Backend — Variables no secretas (`backend/functions/.env`)
Copiá `backend/functions/.env.example` como `backend/functions/.env` (ignorado por `.gitignore`) y completá:
- `GEMINI_MODEL=gemini-2.5-flash`
- `FRONTEND_URL=https://tu-dominio.com`
- `MP_WEBHOOK_URL=https://southamerica-east1-<TU_PROJECT_ID>.cloudfunctions.net/mercadoPagoWebhook`
- `BANK_ALIAS`, `BANK_CBU`, `BANK_HOLDER`, `BANK_NAME` (para pagos por transferencia con 10% OFF).

---

## 3. Desplegar Reglas de Seguridad e Índices

Desde `backend/`:

```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 4. Inicializar Catálogo (Seed) y Usuario Administrador (`/admin`)

1. Creá tu usuario administrador en **Firebase Console → Authentication → Usuarios**.
2. Descargá una clave de cuenta de servicio desde **Configuración del proyecto → Cuentas de servicio** y guardala **fuera del repo** (o como `serviceAccountKey.json`, protegido por `.gitignore`).
3. Desde `backend/functions/`:
   ```powershell
   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\ruta\segura\serviceAccountKey.json"
   npm run seed
   npm run set-admin -- tu-correo@dominio.com
   ```
   *(Después de correr `set-admin`, iniciá sesión en `/admin/login` para obtener el token con Custom Claim `admin: true`).*

---

## 5. Compilar Frontend y Desplegar Backend + Hosting

1. Compilá la tienda en `frontend/`:
   ```powershell
   npm run build
   ```
2. Desplegá Cloud Functions y Hosting desde `backend/`:
   ```powershell
   firebase deploy --only functions,hosting
   ```

---

## 6. Configurar Webhook en Mercado Pago

1. Entrá a **Mercado Pago Developers → Tu aplicación → Webhooks**.
2. Pegá la URL de `mercadoPagoWebhook`:
   `https://southamerica-east1-<TU_PROJECT_ID>.cloudfunctions.net/mercadoPagoWebhook`
3. Activá el evento **Pagos (`payment`)** y guardá la **clave secreta** generada en `MERCADOPAGO_WEBHOOK_SECRET` (paso 2).

---

## 7. Recomendaciones Post-Despliegue

- **Firebase App Check**: activá reCAPTCHA Enterprise o reCAPTCHA v3 en Firebase Console → App Check para proteger aún más Firestore y el endpoint de IA contra bots.
- **Presupuesto en Google Cloud**: configurá una alerta de presupuesto (ej. USD 5 / USD 10) en Google Cloud Billing para monitorear el uso en Plan Blaze.
- **Configuración inicial desde `/admin`**: entrá a `/admin/configuracion` para cargar tu número de WhatsApp real, tus tarifas vigentes de Correo Argentino/Andreani y revisar el umbral de envío gratis (o poner `0` para desactivarlo).
