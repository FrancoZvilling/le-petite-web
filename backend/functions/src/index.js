import { initializeApp } from 'firebase-admin/app';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onRequest } from 'firebase-functions/v2/https';
import { bulkUpdatePrices } from './admin/bulkPrices.js';
import { aiAssistantChat } from './ai/chatService.js';
import {
  syncAiCatalogOnProductWrite,
  syncAiOnConfigWrite,
  syncAiShippingOnRateWrite,
} from './ai/syncKnowledge.js';
import {
  createOrderAndPayment,
  mercadoPagoWebhook,
  validateCoupon,
} from './payments/checkoutService.js';
import { quoteShipping } from './shipping/shippingService.js';

// Región cercana a Argentina para minimizar latencia y tope de instancias para control de costos en Blaze
setGlobalOptions({
  region: 'southamerica-east1',
  maxInstances: 10,
});

initializeApp();

// Endpoint liviano de verificación de estado sin exposición de secretos ni detalles internos
export const healthCheck = onRequest({ cors: false }, (req, res) => {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    return;
  }

  res.status(200).json({
    ok: true,
    service: 'anette-ma-petite-backend',
    timestamp: new Date().toISOString(),
  });
});

// Fase 4: operaciones administrativas auditadas
export { bulkUpdatePrices };

// Fase 5: envíos, cupones y pagos seguros (Mercado Pago + Transferencia)
export { createOrderAndPayment, mercadoPagoWebhook, quoteShipping, validateCoupon };

// Fase 6: asistente IA Gemini Flash + sincronización automática de la base privada ai_knowledge
export {
  aiAssistantChat,
  syncAiCatalogOnProductWrite,
  syncAiOnConfigWrite,
  syncAiShippingOnRateWrite,
};
