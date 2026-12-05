# Progreso del Proyecto — Anette ma petite

**Última actualización:** 2026-12-04  
**Estado general:** Todas las fases (1 a 7) completadas y auditadas — proyecto listo para configuración de secretos y despliegue en Firebase Blaze.

---

## Preferencias de Trabajo del Usuario
- Los `git commit` y `git push` los realiza exclusivamente el usuario (el agente nunca hace commit ni push).

---

## Resumen Completo de Fases Completadas

### Etapa 0 — Análisis y Planificación
- [x] Lectura y asimilación de `frontend/plan_proyecto.md` y análisis íntegro de `frontend/front.html` (1.190 líneas).
- [x] Creación de [`planificacion.md`](./planificacion.md) con arquitectura modular de 7 fases.
- [x] Definiciones técnicas aplicadas: estilos híbridos (tokens/texturas de `front.html` + Tailwind CSS v4), Google Gemini Flash, Firebase Plan Blaze, Mercado Pago Checkout Pro + Transferencia 10% OFF y envíos configurables por zona en `/admin`.

### Fase 1 — Cimientos, Estructura y Seguridad Base
- [x] **Bloque 1.1**: Unificación Git en raíz (`le-petite-web.git`), `.gitignore` global, `frontend/.env.example`, separación `frontend/` + `backend/`.
- [x] **Bloque 1.2**: Infraestructura Firebase en `backend/` (`firebase.json`, `firestore.rules`, `storage.rules`, `firestore.indexes.json`, `functions/` Node 22).
- [x] **Bloque 1.3**: Extracción de 19 assets `.webp` únicos en `frontend/public/assets/`, fuente *Neue Montreal*, `theme.css` + integración Tailwind CSS v4 y `src/data/assets.js`.

### Fase 2 — Migración Fiel del Frontend (`front.html` → React)
- [x] **Bloque 2.1**: Layout global (`AnnouncementBar`, `Header`, `MobileNav`, `Footer`, `StoreLayout`), utilidades, íconos doodle, `ProductArt`, `HeartsCursor` y `ToastContext`.
- [x] **Bloque 2.2**: Home completa (`/`) fiel a `front.html` (`HeroCarousel`, `TrustStrip`, `CategoriesGrid`, `EssentialsGrid`, `BreatherSection`, `FeaturedSlider`, `ParallaxBanner`, `SocialNewsletterSection`, `NewsletterPopup`).
- [x] **Bloque 2.3**: `ShopContext` persistente y `CartDrawer` completo.
- [x] **Bloque 2.4**: Vista de Detalle de Producto (`/producto/:slug`) con galería sticky/zoom, variantes, cotizador de envío, acordeón, combo, reseñas y relacionados.
- [x] **Bloque 2.5**: Páginas informativas y legales (`/cambios`, `/envios`, `/preguntas-frecuentes`, `/guia-de-talles`, `/arrepentimiento`).

### Fase 3 — Conexión con Firestore, Catálogo Real y Seed Inicial
- [x] **Bloque 3.1**: Servicios Firestore (`catalogService.js`) y `CatalogContext.jsx` con fallback resiliente, newsletter y alertas de stock.
- [x] **Bloque 3.2**: Scripts seguros en `backend/functions/scripts/` (`seedFirestore.js` y `setAdminClaim.js`).

### Fase 4 — Panel de Control `/admin` y Gestión Avanzada
- [x] **Bloque 4.1**: Autenticación real (`AuthContext` con Custom Claim `admin === true`), `AdminRoute`, `AdminLoginPage`, `AdminLayout` responsivo y lazy loading.
- [x] **Bloque 4.2**: Dashboard de métricas básicas (`AdminDashboardPage.jsx`).
- [x] **Bloque 4.3**: CRUD seguro de Categorías (`/admin/categorias`) con bloqueo visual y de servicio si tiene productos asociados.
- [x] **Bloque 4.4**: CRUD completo de Productos (`/admin/productos`) con edición rápida de precio inline, subida múltiple de fotos y variantes.
- [x] **Bloque 4.5**: Actualización masiva de precios (`bulkUpdatePrices` Cloud Function auditada + simulador en `/admin/precios`).
- [x] **Bloque 4.6**: Pedidos (`/admin/pedidos`) y Configuración pública, envíos, cupones y base privada IA (`/admin/configuracion`).

### Fase 5 — Pagos Online y Envíos
- [x] **Bloque 5.1**: Backend y administración de envíos por zona (`quoteShipping` + pestaña Envíos en `/admin/configuracion` + `ShippingCalculator` conectado + desactivación de envío gratis con `0`).
- [x] **Bloque 5.2**: Backend seguro (`checkoutService.js`: `validateCoupon`, `createOrderAndPayment` con cálculo en servidor para Mercado Pago Checkout Pro y Transferencia 10% OFF, y `mercadoPagoWebhook` con verificación HMAC-SHA256 + idempotencia + stock atómico).
- [x] **Bloque 5.3**: Frontend `/checkout` y `/checkout/resultado`.

### Fase 6 — Inteligencia Artificial de Atención al Cliente (Gemini Flash + Base Privada)
- [x] **Bloque 6.1**: Triggers de sincronización automática (`syncKnowledge.js`) y endpoint seguro `aiAssistantChat` con Google Gemini Flash (`chatService.js`, rate limiting, guardrails estrictos, links verificados).
- [x] **Bloque 6.2**: Cliente `aiService.js` y widget conversacional `AiChatWidget.jsx` con estética vintage y tarjetas clicables de productos.

### Fase 7 — Auditoría de Seguridad, Optimización y Despliegue
- [x] **Bloque 7.1**:
  - Optimización de bundles en `frontend/vite.config.js` (code-splitting de `firebase-core`, `firebase-firestore`, `react-vendor` y chunks lazy de `/admin`; bundle principal reducido a `113 KB` / `32.9 KB gzip`, 0 warnings).
  - Conexión dinámica de WhatsApp, Instagram y pie legal desde `store_public_config` en `Footer.jsx` y `ProductPage.jsx`.
  - Auditoría de seguridad aprobada: 0 claves/secretos hardcodeados, 0 `dangerouslySetInnerHTML`/`innerHTML`, `.gitignore` verificado sobre `.env` y credenciales, sintaxis backend OK, `oxlint` 0 warnings / 0 errors.
  - Creada guía completa paso a paso de publicación en [`DESPLIEGUE.md`](./DESPLIEGUE.md).

### Despliegue en Firebase (`anette-ma-petite`)
- [x] `backend/.firebaserc` vinculado a `anette-ma-petite`, `backend/functions/.env` configurado (sin secretos) y `GEMINI_API_KEY` guardado en Firebase Secret Manager.
- [x] Desplegados en producción: **Firestore Rules**, **Firestore Indexes**, **Storage Rules**, **Firebase Hosting** (`https://anette-ma-petite.web.app`) y Cloud Functions (`healthCheck`, `aiAssistantChat`, `quoteShipping`, `validateCoupon`, `bulkUpdatePrices` + triggers de sincronización `ai_knowledge`).
- [x] Ejecutado `npm run seed` en producción (`anette-ma-petite`): 6 categorías, 14 productos, tarifas de envío, cupón `BIENVENIDA5` y base privada `ai_knowledge` inicializada.
- [x] **Asistente IA verificado en producción** (`aiAssistantChat` con auto-detección de modelo Flash activo + fallback multi-modelo ante picos `503`/`429`, CORS + `invoker: 'public'`, recomendación con precios/link reales y rechazo estricto de consultas fuera de dominio).
- [x] **Validación exacta de Códigos Postales argentinos** (`1000`–`9431`) y rango oficial de Mendoza (`5500`–`5699`, sin solapamiento con Córdoba `5000`–`5299`/`5800`–`5999`, La Rioja, San Juan ni San Luis) en `quoteShipping` y frontend.
- [x] **Usuario administrador creado en Firebase Authentication** (`paulapassement@yahoo.com.mx`) con Custom Claim `{ admin: true }` activo para `/admin` (contraseña nunca guardada en el código ni en archivos).
- [x] **Favoritos en panel lateral (`WishlistDrawer.jsx`) y corrección de badges/talle único**:
  - `ShopContext.jsx` refactorizado para guardar lista completa de productos favoritos en `localStorage` (React 19 StrictMode safe, corrige el toast y conteo al tocar favoritos).
  - Creado `WishlistDrawer.jsx` (panel lateral igual al carrito con lista de favoritos, botón "+ Al carrito", "Quitar", "Agregar todos a la bolsa" y "Vaciar favoritos") conectado al ícono de corazón en `Header.jsx`.
  - Preselección automática de talle único (`Único` / `260 ml`) en `ProductPage.jsx`, mejora de contraste de badges, corrección de colisión CSS (`.pop` del popup vs `.badge-pop` del contador) y sincronización de favoritos por `id` o `slug`.
- [x] **Sincronización en tiempo real con Firestore (`onSnapshot`) y estados vacíos vintage**:
  - `catalogService.js` y `CatalogContext.jsx` migrados a suscripciones en tiempo real (`onSnapshot`) para `products`, `categories` y `store_public_config`, eliminando el fallback temporal a `mockCatalog` para que el inicio refleje al instante altas, ediciones y bajas hechas en `/admin`.
  - Creado `EmptyCatalogNotice.jsx` con la estética vintage de la tienda y aplicado en `EssentialsGrid.jsx`, `FeaturedSlider.jsx`, `CategoriesGrid.jsx`, el buscador de `Header.jsx` y `ProductPage.jsx` (incluyendo estado de carga y ocultado de combo/relacionados si no hay suficientes productos).
- [x] **Soporte completo para hosting principal en Vercel (`anette-mapetite.vercel.app`)**:
  - Creado `frontend/vercel.json` con rewrite SPA (`/(.*) -> /index.html`) para evitar `404` al recargar rutas como `/admin` o `/producto/:slug`.
  - Habilitado `https://anette-mapetite.vercel.app` (y previews `anette-mapetite-*.vercel.app`) en el CORS de las Cloud Functions (`aiAssistantChat`, `quoteShipping`, `validateCoupon`, `bulkUpdatePrices`, `createOrderAndPayment`) y actualizado `FRONTEND_URL` en `backend/functions/.env`.
- [ ] Pendiente cuando el usuario tenga los datos: cargar credenciales de Mercado Pago (`MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`) + Alias/CBU y desplegar las 2 funciones de pago (`createOrderAndPayment`, `mercadoPagoWebhook`).
