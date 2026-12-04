# Backend — Anette ma petite

Carpeta destinada a la infraestructura y lógica de servidor en **Firebase (Plan Blaze)**:

- `firestore.rules` y `storage.rules`: reglas estrictas de seguridad.
- `firestore.indexes.json`: índices compuestos de Firestore.
- `functions/`: Cloud Functions en Node.js para:
  - Asistente de atención al cliente con **Google Gemini (Flash)** y base de datos privada (`ai_knowledge`).
  - Procesamiento seguro de pagos y webhooks.
  - Cálculo de envíos y gestión de órdenes.
  - Operaciones privilegiadas del panel `/admin` (actualización masiva de precios, auditoría y claims).

*(Se inicializará en el Bloque 1.2).*
