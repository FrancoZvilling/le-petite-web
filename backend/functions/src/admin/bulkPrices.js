import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

const ALLOWED_ROUND_STEPS = new Set([1, 10, 50, 100, 500]);
const MAX_BATCH_WRITES = 450;

export function calculateAdjustedPrice(basePrice, percent, roundTo = 100) {
  const numericBase = Number(basePrice) || 0;
  if (numericBase <= 0) return 0;
  const raw = numericBase * (1 + percent / 100);
  const rounded = Math.round(raw / roundTo) * roundTo;
  return Math.max(roundTo, rounded);
}

export const bulkUpdatePrices = onCall(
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
  if (!request.auth || request.auth.token?.admin !== true) {
    throw new HttpsError(
      'permission-denied',
      'Solo administradores autenticados pueden modificar precios de forma masiva.'
    );
  }

  const data = request.data || {};
  const scope = data.scope;
  const percent = Number(data.percent);
  const roundTo = ALLOWED_ROUND_STEPS.has(Number(data.roundTo)) ? Number(data.roundTo) : 100;
  const updateCompareAt = data.updateCompareAt !== false;
  const note = String(data.note || '').trim().slice(0, 200);

  if (!['all', 'category', 'selected'].includes(scope)) {
    throw new HttpsError('invalid-argument', 'Alcance inválido (all, category o selected).');
  }
  if (!Number.isFinite(percent) || percent === 0 || percent <= -90 || percent > 500) {
    throw new HttpsError(
      'invalid-argument',
      'El porcentaje debe estar entre -89% y +500% y ser distinto de 0.'
    );
  }

  const db = getFirestore();
  let docs = [];

  if (scope === 'all') {
    const snap = await db.collection('products').get();
    docs = snap.docs;
  } else if (scope === 'category') {
    const categoryId = String(data.categoryId || '').trim();
    if (!categoryId) {
      throw new HttpsError('invalid-argument', 'Seleccioná una categoría válida.');
    }
    const snap = await db.collection('products').where('categoryId', '==', categoryId).get();
    docs = snap.docs;
  } else {
    const ids = Array.isArray(data.productIds)
      ? [...new Set(data.productIds.map((id) => String(id).trim()).filter(Boolean))]
      : [];
    if (ids.length === 0) {
      throw new HttpsError('invalid-argument', 'Seleccioná al menos un producto.');
    }
    const refs = ids.map((id) => db.collection('products').doc(id));
    const snaps = await db.getAll(...refs);
    docs = snaps.filter((s) => s.exists);
  }

  if (docs.length === 0) {
    throw new HttpsError('not-found', 'No se encontraron productos para el alcance seleccionado.');
  }

  const now = FieldValue.serverTimestamp();
  const changes = [];

  // Aplica actualizaciones en chunks de 450 para respetar el límite de 500 operaciones por batch
  for (let i = 0; i < docs.length; i += MAX_BATCH_WRITES) {
    const chunk = docs.slice(i, i + MAX_BATCH_WRITES);
    const batch = db.batch();

    for (const docSnap of chunk) {
      const current = docSnap.data();
      const oldPrice = Number(current.price) || 0;
      if (oldPrice <= 0) continue;

      const nextPrice = calculateAdjustedPrice(oldPrice, percent, roundTo);
      const updatePayload = {
        price: nextPrice,
        updatedAt: now,
      };

      const oldCompare = Number(current.compareAtPrice) || 0;
      if (updateCompareAt && oldCompare > oldPrice) {
        const nextCompare = calculateAdjustedPrice(oldCompare, percent, roundTo);
        updatePayload.compareAtPrice = nextCompare > nextPrice ? nextCompare : 0;
      }

      batch.update(docSnap.ref, updatePayload);
      changes.push({
        productId: docSnap.id,
        name: current.name || docSnap.id,
        oldPrice,
        newPrice: nextPrice,
      });
    }

    await batch.commit();
  }

  // Registro inmutable de auditoría (escritura exclusiva desde Admin SDK)
  const auditRef = await db.collection('admin_audit_logs').add({
    adminUid: request.auth.uid,
    adminEmail: request.auth.token.email || '',
    action: 'BULK_PRICE_UPDATE',
    scope,
    categoryId: scope === 'category' ? String(data.categoryId || '') : null,
    percent,
    roundTo,
    affectedCount: changes.length,
    note,
    sampleChanges: changes.slice(0, 15),
    createdAt: now,
  });

  return {
    ok: true,
    affectedCount: changes.length,
    auditLogId: auditRef.id,
  };
});
