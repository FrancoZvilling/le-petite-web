# Planificación del Proyecto — E-commerce "Anette ma petite"

## 1. Resumen Ejecutivo y Diagnóstico Inicial

Este documento define la arquitectura técnica, el diseño de datos, los estándares de seguridad y el plan de desarrollo iterativo para transformar el prototipo visual de **`front.html`** en un e-commerce productivo, seguro y escalable para **Anette ma petite** (tienda argentina de indumentaria, accesorios, lactancia, posparto y juguetes infantiles).

### Estado actual del repositorio detectado
- **Frontend (`frontend/`)**: Proyecto inicializado con **Vite 8**, **React 19**, **React Router DOM v7**, **Tailwind CSS v4**, **Firebase SDK v12**, `lucide-react` y `react-icons`. Ya existe `src/config/firebase.js` leyendo variables `VITE_FIREBASE_*` desde `.env` (protegido por `frontend/.gitignore`).
- **Estilos confirmados**: Enfoque híbrido — CSS base fiel con tokens, texturas SVG y reglas artesanales de `front.html` + Tailwind CSS v4 para layouts responsivos y panel `/admin`.
- **Backend (`backend/`)**: Firebase bajo **plan Blaze** (Cloud Functions en Node.js + Firestore + Storage + Auth).
- **Inteligencia Artificial confirmada**: **Google Gemini API (modelos Flash)** consumida exclusivamente desde Cloud Functions con base de datos privada (`ai_knowledge`).
- **Repositorio Git unificado**: Repositorio único en la raíz apuntando a `https://github.com/FrancoZvilling/le-petite-web.git` (`main`), con `.gitignore` global protegiendo todo archivo `.env` y credenciales.
- **Pagos y Envíos**: La arquitectura contemplará ambos módulos desde el diseño de datos y backend; la configuración comercial específica (pasarelas, tarifas y logística acorde al volumen inicial de la tienda) se definirá en detalle al llegar a la Fase 5.

---

## 2. Análisis Completo de `front.html` (Identidad Visual y Funcionalidades)

Todo el desarrollo frontend respetará estrictamente la estética artesanal/vintage y el comportamiento del archivo `front.html`:

### 2.1 Sistema de Diseño (Tokens y Texturas)
- **Tipografía**: `Neue Montreal` (pesos `300`, `400`, `500`), con fallback `Helvetica Neue, Helvetica, Arial, sans-serif`.
- **Paleta de colores**:
  - Lila: `#B79AB3` (`--lila`), `#EFE6EE` (`--lila-soft`), `#8E6F8A` (`--lila-deep`)
  - Salvia: `#A1AB88` (`--salvia`), `#E8ECDF` (`--salvia-soft`), `#727D5C` (`--salvia-deep`)
  - Terracota: `#C48A6D` (`--terra`), `#F4E6DD` (`--terra-soft`)
  - Ocre: `#E6984C` (`--ocre`), Crema: `#F9F3ED` (`--crema`), Fondo cálido: `#FFFCF9` (`--bg`), Fondo lavanda suave: `#F1F0F4` (`--fondo`)
  - Tintas y líneas: `#5B4636` (`--ink`), `#917B6A` (`--ink-soft`), `#8B6B52` (`--brown`), `#E8DCCF` (`--line`), `#EFD3C6` (`--rosa`), `#F4DFB0` (`--amarillo`)
- **Capas gráficas y microinteracciones**:
  - Filtro SVG de acuarela (`#wc`) y texturas procedurales (`--tx-wash`, `--tx-blot`, `--tx-grain`) + textura de ruido global.
  - Divisores ondulados (`.wave`), borde festoneado en footer (`.scallop-top`), guirnaldas de rombos y perlas (`.garland`), tarjetas de producto con costura punteada interior (`.card-media::after`) y arco superior en categorías (`200px 200px 26px 26px`).
  - Ilustraciones decorativas de animalitos (`.critter`) con animación `wiggle` al pasar el cursor.
  - Cursor con corazones flotantes en dispositivos con puntero fino (`(pointer: fine)`).
  - Animaciones de aparición por scroll (`IntersectionObserver`) y subrayado animado en encabezados (`<h2><em>`).

### 2.2 Extracción y Optimización de Assets
`front.html` contiene **~15 imágenes WebP embebidas en base64** (~850 KB en total): logo principal, wordmark del footer, 2 banners hero, 1 banner parallax, patrón de fondo vintage, 6 fotos de categorías, 6 fotos de Instagram, ilustraciones de animalitos (encabezados, breather, newsletter, popup y carrito vacío).
- **Decisión arquitectónica**: Extraer todos los base64 a archivos `.webp` reales dentro de `frontend/public/assets/` (o `src/assets/`) para mejorar drásticamente el tiempo de carga, habilitar caché del navegador y mantener los componentes React limpios.
- Mantener los 12 SVG vectoriales (`ART`) como **ilustraciones de respaldo** para productos sin fotografía cargada aún.

### 2.3 Mapa de Vistas y Componentes extraídos de `front.html`
1. **Layout Global**:
   - `AnnouncementBar`: marquesina infinita configurable (envíos, 3 cuotas sin interés, 10% off transferencia).
   - `Header`: sticky con reducción al hacer scroll, navegación izquierda, logo centrado, acciones derecha (Buscador desplegable en vivo, Favoritos con badge, Bolsa con badge) y `MobileNav` lateral.
   - `Footer`: borde festoneado, wordmark, redes, categorías dinámicas desde Firestore, links de ayuda, pills de pagos y envíos, bloque legal argentino (CUIT, Defensa del Consumidor, Botón de Arrepentimiento, Data Fiscal).
   - Overlays globales: `CartDrawer` (con barra de progreso de envío gratis y cálculo de 10% off por transferencia), `NewsletterPopup` (cupón `BIENVENIDA5`), `Toast` y el nuevo **Widget flotante de Asistente IA** estilizado con la paleta vintage de la marca.
2. **Home (`/`)**:
   - `HeroCarousel` (slides con autoplay, flechas, dots, swipe táctil y navegación a categoría).
   - `TrustStrip` (5 pilares de confianza con íconos doodle).
   - `CategoriesGrid` (categorías dinámicas desde Firestore).
   - `EssentialsGrid` (productos principales + filtro por categoría activo + agregar rápido + favoritos).
   - `BreatherSection` ("Un mundo para los más pequeños" con patrón vintage y critters).
   - `FeaturedSlider` ("Destacados de la temporada" con scroll horizontal y flechas).
   - `ParallaxBanner` ("Tiempo de jugar" con efecto parallax).
   - `SocialNewsletterSection` (galería `@anettemapetite` + formulario de newsletter conectado a Firestore).
3. **Detalle de Producto (`/producto/:slug`)**:
   - Breadcrumbs, galería sticky con miniaturas y zoom, precio/oferta/cuotas/precio transferencia.
   - Selectores de color y talle (con estado sin stock y formulario "avisame cuando vuelva").
   - Cantidad, "Agregar al carrito", "Comprar ahora", Favoritos y botón directo a WhatsApp.
   - Calculadora de envío por Código Postal (Correo Argentino, Andreani, Retiro en local Mendoza).
   - Acordeón (Descripción, Ficha técnica, Composición y cuidados, Envíos, Cambios).
   - Módulo de Combo ("Completá tu compra"), Reseñas verificadas y Productos relacionados.
4. **Nuevas rutas requeridas por `plan_proyecto.md`**:
   - `/checkout` y `/checkout/resultado`: flujo completo de compra, envío, cupón y pago online/transferencia.
   - `/cambios`, `/envios`, `/preguntas-frecuentes`, `/arrepentimiento`: páginas informativas/legales (reemplazando los enlaces `data-soon`).
   - `/admin` (y `/admin/login`): panel de control protegido por autenticación real con rol administrador.

---

## 3. Arquitectura Técnica (Frontend + Backend Separados)

```text
Paula Chicos/
├── .gitignore                      # Reglas globales (ignora .env, credenciales, builds)
├── planificacion.md                # Este plan maestro
├── progreso.md                     # Bitácora actualizada en cada avance
├── frontend/                       # Aplicación React + Vite
│   ├── public/assets/              # WebP extraídos de front.html + favicon
│   ├── src/
│   │   ├── config/firebase.js      # Inicialización Firebase (solo variables VITE_*)
│   │   ├── styles/                 # Tokens CSS de front.html, texturas vintage y Tailwind
│   │   ├── context/                # CartContext, WishlistContext, AuthContext, ToastContext
│   │   ├── services/               # Clientes Firestore, Storage y llamadas al backend
│   │   ├── hooks/                  # useProducts, useCategories, useReveal, useParallax
│   │   ├── components/
│   │   │   ├── layout/             # AnnouncementBar, Header, MobileNav, SearchPanel, Footer
│   │   │   ├── home/               # HeroCarousel, TrustStrip, CategoriesGrid, etc.
│   │   │   ├── product/            # ProductCard, Gallery, VariantSelector, ShipCalc, Reviews
│   │   │   ├── cart/               # CartDrawer, CartItem, FreeShippingBar
│   │   │   ├── ai/                 # ChatWidget (Asistente IA de atención al cliente)
│   │   │   ├── admin/              # Layout admin, MetricCards, ProductForm, BulkPriceModal
│   │   │   └── common/             # Waves, Garland, Doodles, Toast, NewsletterPopup
│   │   └── pages/                  # HomePage, ProductPage, CheckoutPage, InfoPages, AdminPages
│   └── .env                        # Solo variables públicas VITE_* (nunca en Git)
└── backend/                        # Firebase Backend (Functions + Rules + Indexes)
    ├── firebase.json               # Configuración de servicios Firebase
    ├── firestore.rules             # Reglas estrictas de seguridad Firestore
    ├── storage.rules               # Reglas estrictas de Firebase Storage
    ├── firestore.indexes.json      # Índices compuestos para catálogo, órdenes y métricas
    └── functions/                  # Cloud Functions (Node.js)
        ├── src/
        │   ├── payments/           # Preferencia Mercado Pago + Webhook firmado + Transferencia
        │   ├── shipping/           # Cotizador de envíos y reglas de envío gratis
        │   ├── ai/                 # Endpoint Asistente IA + sincronización base privada
        │   ├── admin/              # Operaciones privilegiadas (aumento masivo seguro, claims)
        │   ├── metrics/            # Agregación de métricas y eventos
        │   └── middleware/         # Auth admin, rate-limit, validación y sanitización
        └── .env                    # Secretos locales / Firebase Secret Manager en producción
```

---

## 4. Modelo de Datos en Firestore y Base Privada para la IA

### 4.1 Colecciones Públicas (solo lectura pública, escritura exclusiva Admin/Backend)
- `categories`: `{ id, name, slug, imageUrl, order, active, createdAt, updatedAt }`
- `products`: `{ id, name, slug, sku, categoryId, categoryName, description, specs, careInstructions, price, compareAtPrice, images[], fallbackArt, bgColor, accentColor, variants: [{ color, colorHex, size, stock }], ageRange, tags[], isEssential, isFeatured, active, ratingAvg, ratingCount, createdAt, updatedAt }`
- `store_public_config`: `{ announcementMessages[], freeShippingThreshold, installmentsCount, transferDiscountPct, whatsappNumber, instagramHandle, legalInfo, activeCombo }`
- `reviews`: `{ productId, authorName, rating, comment, sizePurchased, verifiedPurchase, approved, createdAt }`

### 4.2 Colecciones Privadas (sin lectura ni escritura pública — solo Backend Admin SDK y/o Admin autenticado)
- `ai_knowledge` (**Base de datos privada exclusiva para la IA**):
  - `catalog_snapshot`: documento/colección sincronizado automáticamente mediante triggers de Firestore cada vez que cambia un producto o categoría. Contiene título, categoría, edad recomendada, talles con stock real, precio lista, precio transferencia, cuotas y URL relativa (`/producto/:slug`).
  - `shipping_and_policies`: tarifas, zonas, retiro en Mendoza, tiempos de despacho, política de cambios, botón de arrepentimiento y preguntas frecuentes.
  - `guardrails_config`: tono de voz, reglas estrictas de dominio (rechazar temas ajenos a la tienda) y mensajes de derivación a WhatsApp humano.
- `orders`: `{ orderNumber, items[], subtotal, discount, shippingCost, total, paymentMethod, paymentStatus, paymentExternalId, shippingMethod, shippingAddress, customer: { name, email, phone, dni }, status, createdAt, updatedAt }`
- `shipping_rates`: `{ id, carrier, serviceType, zonePrefix, cpRanges, cost, estimatedDays, active }`
- `coupons`: `{ code, discountPct, active, minAmount, usageLimit, usedCount, expiresAt }`
- `newsletter_subscribers`: `{ email, acceptedPrivacy, source, couponSent, createdAt }`
- `stock_alerts`: `{ productId, variantSize, variantColor, email, notified, createdAt }`
- `metrics_daily`: `{ date, pageViews, productViews, addToCartCount, ordersCount, revenue, aiChatsCount, topProducts }`
- `admin_audit_logs`: `{ adminUid, action, details, timestamp }` (registro inmutable de cambios de precios masivos, borrados y configuraciones).

---

## 5. Estrategia de Seguridad (Altos Estándares)

1. **Gestión de Secretos**:
   - Prohibido escribir contraseñas, tokens o claves privadas en el código fuente.
   - Frontend: únicamente claves públicas de Firebase (`VITE_*`) en `frontend/.env`.
   - Backend: credenciales de pasarela de pagos, API Key de IA y webhooks exclusivamente en **Firebase Secret Manager** (producción) y `backend/functions/.env` (local), ambos excluidos en `.gitignore`.
2. **Autenticación del Panel `/admin`**:
   - Autenticación real mediante **Firebase Authentication** (email + contraseña fuerte, con opción de 2FA) + verificación de **Custom Claim `admin: true`** validado tanto en `firestore.rules`/`storage.rules` como en cada endpoint de Cloud Functions.
   - Nada de validación de contraseña en el frontend.
3. **Reglas de Firestore y Storage**:
   - Principio de mínimo privilegio: todo bloqueado por defecto (`allow read, write: if false`).
   - Las órdenes, clientes, suscriptores, logs, métricas y `ai_knowledge` nunca son legibles por usuarios anónimos.
   - En Storage, solo usuarios con `request.auth.token.admin == true` pueden subir/borrar imágenes, validando tipo MIME (`image/webp`, `image/jpeg`, `image/png`) y tamaño máximo (ej. 5 MB).
4. **Integridad Financiera**:
   - Al crear un pedido/pago, el frontend envía únicamente `{ productId, variant, qty, couponCode, shippingOption }`. El **backend recalcula precios, descuentos, cupones, stock y envío desde Firestore** antes de generar el pago.
   - Webhooks de pago verificados criptográficamente (firma HMAC / consulta directa a la API oficial del proveedor) y descuento de stock dentro de transacciones atómicas de Firestore.
5. **Seguridad del Asistente IA**:
   - Llamadas a la API de IA ejecutadas exclusivamente desde el backend (clave nunca expuesta).
   - Rate limiting por IP/sesión, límite de longitud de mensajes y prevención de *prompt injection*.
   - Grounding estricto: la IA solo puede citar precios, stock y enlaces presentes en `ai_knowledge`; tiene prohibido inventar productos o responder temas fuera del comercio.
   - Validación de CORS restringida al dominio oficial + Firebase App Check.

---

## 6. Plan de Trabajo por Fases (Desarrollo Iterativo)

Cada fase se dividirá en **bloques pequeños y verificables**, solicitando aprobación explícita antes de avanzar al siguiente bloque y actualizando `progreso.md` en cada hito.

### Fase 1: Cimientos, Estructura y Seguridad Base
- **1.1**: Unificar estructura del repositorio (`frontend/` + `backend/`), configurar `.gitignore` global y plantillas `.env.example`.
- **1.2**: Inicializar carpeta `backend/` (estructura Firebase: `firebase.json`, `firestore.rules`, `storage.rules`, `firestore.indexes.json`, `functions/`).
- **1.3**: Extraer los assets `.webp` embebidos en `front.html` hacia `frontend/public/assets/` y configurar la fuente `Neue Montreal` y el sistema de estilos base (`tokens.css` + texturas vintage + integración con Tailwind v4).

### Fase 2: Migración Fiel del Frontend (`front.html` → React)
- **2.1**: Layout global: `AnnouncementBar`, `Header`, `MobileNav`, `SearchPanel`, `Footer`, filtro SVG `#wc`, `HeartsCursor` y sistema `Toast`.
- **2.2**: Secciones de la Home: `HeroCarousel`, `TrustStrip`, `CategoriesGrid`, `EssentialsGrid` (con filtro por categoría), `BreatherSection`, `FeaturedSlider`, `ParallaxBanner`, `SocialNewsletterSection` y `NewsletterPopup`.
- **2.3**: Contextos de estado en React (`CartContext`, `WishlistContext`, `StoreContext`) con persistencia local y `CartDrawer` completo.
- **2.4**: Vista de Producto (`/producto/:slug`): galería con zoom, variantes color/talle, stock, calculadora de envío, acordeón, combo, reseñas y relacionados.
- **2.5**: Páginas informativas y legales (`/cambios`, `/envios`, `/preguntas-frecuentes`, `/arrepentimiento`, guía de talles) respetando la estética de la marca.

### Fase 3: Conexión con Firestore, Catálogo Real y Seed Inicial
- **3.1**: Capa de servicios (`productService`, `categoryService`, `configService`, `newsletterService`, `reviewService`) con manejo robusto de errores y estados de carga (*skeletons* acordes al estilo vintage).
- **3.2**: Script de carga inicial (seed) en `backend/` para poblar categorías, productos iniciales de `front.html` y configuración de tienda en Firestore.
- **3.3**: Sustituir datos locales estáticos por datos en tiempo real desde Firestore + suscripción de newsletter y alertas de stock funcionales.

### Fase 4: Panel de Control `/admin` y Gestión Avanzada
- **4.1**: Autenticación de administradores (`/admin/login` con Firebase Auth + Custom Claims + ruta protegida `AdminRoute`).
- **4.2**: Dashboard de métricas básicas (visitas, pedidos, facturación, productos destacados, alertas de stock bajo, uso de la IA y suscriptores).
- **4.3**: CRUD completo de **Categorías** (crear, editar, ordenar, activar/desactivar, eliminar con validación de productos asociados).
- **4.4**: CRUD completo de **Productos** (datos, ficha técnica, variantes color/talle/stock, subida de fotos a Firebase Storage con compresión/WebP, descuentos, destacados).
- **4.5**: Motor de **Actualización de Precios** (individual, porcentual por categoría y masivo global) con previsualización de cambios, redondeo configurable y log de auditoría en backend.
- **4.6**: Gestión de pedidos, cupones, tarifas de envío y configuración general/base de conocimiento de la IA.

### Fase 5: Pagos Online y Envíos
- **5.1**: Backend de envíos: endpoint de cotización por Código Postal (Correo Argentino, Andreani, Retiro en local Mendoza y umbral de envío gratis).
- **5.2**: Flujo de `/checkout` (datos del cliente, método de envío, aplicación de cupones como `BIENVENIDA5`, selección de medio de pago).
- **5.3**: Backend de pagos: integración con pasarela online (ej. Mercado Pago) + opción Transferencia Bancaria (10% off con generación de orden pendiente y seguimiento en `/admin`).
- **5.4**: Webhook de confirmación de pago, actualización atómica de stock y páginas de resultado (`/checkout/exito`, `/checkout/pendiente`, `/checkout/error`).

### Fase 6: Inteligencia Artificial de Atención al Cliente
- **6.1**: Triggers de sincronización automática hacia la colección privada `ai_knowledge` cada vez que se crea/edita/elimina un producto, precio, stock o tarifa de envío.
- **6.2**: Cloud Function segura `/aiChat` con rate limiting, lectura de `ai_knowledge`, *system prompt* estricto (tono amable de Anette ma petite, respuestas con precios reales, stock y links clicables a `/producto/:slug`, rechazo cortés de consultas fuera de dominio).
- **6.3**: Componente `AiChatWidget` en el frontend (burbuja flotante con estética vintage, historial de sesión, tarjetas/enlaces clicables a productos recomendados y botón de derivación a WhatsApp).

### Fase 7: Auditoría de Seguridad, Rendimiento y Salida a Producción
- **7.1**: Pruebas de reglas de Firestore y Storage (emuladores Firebase), revisión de CORS, App Check, headers de seguridad y verificación de que ningún secreto esté expuesto.
- **7.2**: Optimización de rendimiento (lazy loading de rutas y `/admin`, imágenes WebP, SEO/OpenGraph, accesibilidad y pruebas responsive en mobile/tablet/desktop).
- **7.3**: Checklist de despliegue a producción (Firebase Hosting + Cloud Functions + configuración de dominio y SSL).
