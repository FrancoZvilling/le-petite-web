import { getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

export const DEFAULT_SHIPPING_RATES = [
  {
    id: 'correo-domicilio',
    label: 'Correo Argentino · a domicilio',
    carrier: 'Correo Argentino',
    serviceType: 'domicilio',
    localCost: 4900,
    nationalCost: 6900,
    estimatedDays: '3 a 6 días hábiles',
    onlyLocal: false,
    freeEligible: true,
    active: true,
    order: 1,
  },
  {
    id: 'andreani-sucursal',
    label: 'Andreani · a sucursal',
    carrier: 'Andreani',
    serviceType: 'sucursal',
    localCost: 3900,
    nationalCost: 5600,
    estimatedDays: '2 a 5 días hábiles',
    onlyLocal: false,
    freeEligible: true,
    active: true,
    order: 2,
  },
  {
    id: 'retiro-mendoza',
    label: 'Retiro en local · Mendoza',
    carrier: 'Retiro en local',
    serviceType: 'retiro',
    localCost: 0,
    nationalCost: 0,
    estimatedDays: 'Coordinación en 24 h hábiles',
    onlyLocal: true,
    freeEligible: false,
    active: true,
    order: 3,
  },
];

// Códigos postales oficiales de la provincia de Mendoza: 5500 a 5699
// (evita solaparse con Córdoba 5000–5299 / 5800–5999, La Rioja 53xx, San Juan 54xx y San Luis 57xx)
export function isLocalPostalCode(postalCode) {
  const num = Number(String(postalCode || '').trim());
  return Number.isInteger(num) && num >= 5500 && num <= 5699;
}

export function isValidArgentinePostalCode(postalCode) {
  const clean = String(postalCode || '').trim();
  if (!/^\d{4}$/.test(clean)) return false;
  const num = Number(clean);
  return num >= 1000 && num <= 9431;
}

// Reutilizable tanto desde el cotizador público como desde el backend de creación de órdenes
export async function resolveShippingOptions({ postalCode, subtotal = 0 }) {
  const cleanCp = String(postalCode || '').trim();
  if (!isValidArgentinePostalCode(cleanCp)) {
    throw new HttpsError(
      'invalid-argument',
      'Ingresá un código postal argentino válido de 4 dígitos (entre 1000 y 9431).'
    );
  }

  const db = getFirestore();
  const [ratesSnap, configSnap] = await Promise.all([
    db.collection('shipping_rates').get(),
    db.collection('store_public_config').doc('general').get(),
  ]);

  const rawRates = ratesSnap.empty
    ? DEFAULT_SHIPPING_RATES
    : ratesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const config = configSnap.exists ? configSnap.data() : {};
  const freeThreshold = Math.max(0, Number(config.freeShippingThreshold ?? 60000));
  const numericSubtotal = Math.max(0, Number(subtotal) || 0);
  const qualifiesFreeShipping = freeThreshold > 0 && numericSubtotal >= freeThreshold;
  const isLocal = isLocalPostalCode(cleanCp);

  const options = rawRates
    .filter((r) => r.active !== false)
    .filter((r) => !r.onlyLocal || isLocal)
    .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
    .map((r) => {
      const baseCost = isLocal ? Number(r.localCost) || 0 : Number(r.nationalCost) || 0;
      const isPickup = r.serviceType === 'retiro' || baseCost === 0;
      const appliedFree = !isPickup && r.freeEligible !== false && qualifiesFreeShipping;
      const finalCost = appliedFree ? 0 : baseCost;

      return {
        id: r.id,
        label: r.label || r.carrier || 'Envío',
        carrier: r.carrier || '',
        serviceType: r.serviceType || 'domicilio',
        estimatedDays: r.estimatedDays || '',
        originalCost: baseCost,
        cost: finalCost,
        free: finalCost === 0,
        freeReason: isPickup ? 'retiro' : appliedFree ? 'threshold' : '',
      };
    });

  return {
    postalCode: cleanCp,
    isLocal,
    freeShippingThreshold: freeThreshold,
    qualifiesFreeShipping,
    options,
  };
}

export const quoteShipping = onCall(
  {
    region: 'southamerica-east1',
    invoker: 'public',
    cors: [
      'https://anette-mapetite.vercel.app',
      /^https:\/\/anette-mapetite-[a-z0-9-]+\.vercel\.app$/,
      'https://anette-ma-petite.web.app',
      'https://anette-ma-petite.firebaseapp.com',
      'http://localhost:5173',
    ],
  },
  async (request) => {
  const { postalCode, subtotal } = request.data || {};
  return resolveShippingOptions({ postalCode, subtotal });
});
