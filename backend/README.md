# Backend — Anette ma petite

Infraestructura y lógica de servidor en **Firebase (Plan Blaze)** separada del frontend:

- `firebase.json`: configuración de Firestore, Storage, Functions (Node 22), Hosting (headers de seguridad + SPA rewrite) y emuladores locales.
- `firestore.rules`: reglas de seguridad estrictas (mínimo privilegio, rol `admin` por Custom Claim y bloqueo total al público de `ai_knowledge`, `orders`, `coupons`, `shipping_rates`, `metrics_daily` y `admin_audit_logs`).
- `storage.rules`: validación de tipo MIME, límite de 5 MB y permisos exclusivos de administrador para escritura/borrado.
- `firestore.indexes.json`: índices compuestos para catálogo, reseñas y órdenes.
- `functions/`: Cloud Functions v2 en Node.js (`southamerica-east1`, tope de instancias para control de costos).

## Scripts de inicialización segura (`backend/functions/scripts/`)

1. Descargá una clave de cuenta de servicio desde **Firebase Console → Configuración del proyecto → Cuentas de servicio** y guardala **fuera del repositorio** (o con nombre `serviceAccountKey.json`, bloqueado por `.gitignore`).
2. Definí la variable de entorno en tu terminal PowerShell:
   ```powershell
   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\ruta\segura\serviceAccountKey.json"
   ```
3. Ejecutá desde `backend/functions/`:
   - **Poblar catálogo inicial y base privada IA**:
     ```powershell
     npm run seed
     ```
   - **Asignar rol administrador (`/admin`) a tu usuario creado en Firebase Auth**:
     ```powershell
     npm run set-admin -- tu-correo@dominio.com
     ```
     *(Para revocar permisos: `npm run set-admin -- tu-correo@dominio.com --revoke`)*.
4. Desplegar reglas de seguridad e índices desde `backend/`:
   ```powershell
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
