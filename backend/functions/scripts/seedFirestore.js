import { FieldValue } from 'firebase-admin/firestore';
import { initAdminServices } from './initAdmin.js';
import {
  SEED_AI_GUARDRAILS,
  SEED_AI_POLICIES,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_PUBLIC_CONFIG,
  SEED_SHIPPING_RATES,
} from './seedData.js';

function buildCatalogSnapshot(products) {
  return products
    .filter((p) => p.active !== false)
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: p.categoryName,
      ageRange: p.ageRange,
      price: p.price,
      transferPrice: Math.round(p.price * 0.9),
      installment3x: Math.round(p.price / 3),
      inStockVariants: (p.variants || [])
        .filter((v) => Number(v.stock) > 0)
        .map((v) => `${v.color} / ${v.size} (${v.stock} u.)`),
      tags: p.tags || [],
      url: `/producto/${p.slug}`,
    }));
}

async function runSeed() {
  const { db, usingEmulator } = initAdminServices();
  const batch = db.batch();
  const now = FieldValue.serverTimestamp();

  console.log(`Iniciando seed de Firestore (${usingEmulator ? 'EMULADOR' : 'PRODUCCIÓN'})...`);

  // 1. Categorías
  for (const cat of SEED_CATEGORIES) {
    const { id, ...data } = cat;
    batch.set(
      db.collection('categories').doc(id),
      { ...data, updatedAt: now, createdAt: now },
      { merge: true }
    );
  }

  // 2. Productos
  for (const prod of SEED_PRODUCTS) {
    const { id, ...data } = prod;
    batch.set(
      db.collection('products').doc(id),
      { ...data, updatedAt: now, createdAt: now },
      { merge: true }
    );
  }

  // 3. Configuración pública
  batch.set(
    db.collection('store_public_config').doc('general'),
    { ...SEED_PUBLIC_CONFIG, updatedAt: now },
    { merge: true }
  );

  // 4. Cupones iniciales (colección privada)
  for (const coupon of SEED_COUPONS) {
    const { id, ...data } = coupon;
    batch.set(
      db.collection('coupons').doc(id),
      { ...data, updatedAt: now, createdAt: now },
      { merge: true }
    );
  }

  // 4b. Tarifas de envío configurables (colección privada)
  for (const rate of SEED_SHIPPING_RATES) {
    const { id, ...data } = rate;
    batch.set(
      db.collection('shipping_rates').doc(id),
      { ...data, updatedAt: now, createdAt: now },
      { merge: true }
    );
  }

  // 5. Base de conocimiento privada para el Asistente IA
  batch.set(
    db.collection('ai_knowledge').doc('catalog_snapshot'),
    {
      items: buildCatalogSnapshot(SEED_PRODUCTS),
      totalActiveProducts: SEED_PRODUCTS.length,
      updatedAt: now,
    },
    { merge: true }
  );

  batch.set(
    db.collection('ai_knowledge').doc('shipping_and_policies'),
    { ...SEED_AI_POLICIES, updatedAt: now },
    { merge: true }
  );

  batch.set(
    db.collection('ai_knowledge').doc('guardrails_config'),
    { ...SEED_AI_GUARDRAILS, updatedAt: now },
    { merge: true }
  );

  await batch.commit();

  console.log(
    `Seed completado: ${SEED_CATEGORIES.length} categorías, ${SEED_PRODUCTS.length} productos, ` +
      `${SEED_COUPONS.length} cupón(es) y base privada ai_knowledge inicializada.`
  );
}

runSeed().catch((err) => {
  console.error('Error ejecutando seedFirestore:', err.message);
  process.exit(1);
});
