import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';

function buildLocalFallbackQuotes(postalCode, subtotal, freeShippingThreshold) {
  const cpNum = Number(postalCode);
  const isLocal = cpNum >= 5500 && cpNum <= 5699;
  const qualifiesFree = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;

  const base = [
    {
      id: 'correo-domicilio',
      label: 'Correo Argentino · a domicilio',
      carrier: 'Correo Argentino',
      serviceType: 'domicilio',
      estimatedDays: '3 a 6 días hábiles',
      originalCost: isLocal ? 4900 : 6900,
      cost: qualifiesFree ? 0 : isLocal ? 4900 : 6900,
      free: qualifiesFree,
      freeReason: qualifiesFree ? 'threshold' : '',
    },
    {
      id: 'andreani-sucursal',
      label: 'Andreani · a sucursal',
      carrier: 'Andreani',
      serviceType: 'sucursal',
      estimatedDays: '2 a 5 días hábiles',
      originalCost: isLocal ? 3900 : 5600,
      cost: qualifiesFree ? 0 : isLocal ? 3900 : 5600,
      free: qualifiesFree,
      freeReason: qualifiesFree ? 'threshold' : '',
    },
  ];

  if (isLocal) {
    base.push({
      id: 'retiro-mendoza',
      label: 'Retiro en local · Mendoza',
      carrier: 'Retiro en local',
      serviceType: 'retiro',
      estimatedDays: 'Coordinación en 24 h hábiles',
      originalCost: 0,
      cost: 0,
      free: true,
      freeReason: 'retiro',
    });
  }

  return {
    postalCode,
    isLocal,
    freeShippingThreshold,
    qualifiesFreeShipping: qualifiesFree,
    options: base,
  };
}

export async function requestShippingQuotes({
  postalCode,
  subtotal = 0,
  freeShippingThreshold = 60000,
}) {
  const cleanCp = String(postalCode || '').trim();
  const cpNum = Number(cleanCp);
  if (!/^\d{4}$/.test(cleanCp) || cpNum < 1000 || cpNum > 9431) {
    throw new Error('Ingresá un código postal argentino válido (entre 1000 y 9431).');
  }

  try {
    const callable = httpsCallable(functions, 'quoteShipping');
    const res = await callable({ postalCode: cleanCp, subtotal });
    return res.data;
  } catch {
    // Fallback resiliente si las Cloud Functions aún no están desplegadas o en desarrollo local sin emulador
    return buildLocalFallbackQuotes(cleanCp, subtotal, freeShippingThreshold);
  }
}
