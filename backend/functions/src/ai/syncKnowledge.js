import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { DEFAULT_SHIPPING_RATES } from '../shipping/shippingService.js';

// Construye una instantánea compacta y autoritativa del catálogo activo en ai_knowledge/catalog_snapshot
export async function rebuildCatalogSnapshot(db = getFirestore()) {
  const [productsSnap, configSnap] = await Promise.all([
    db.collection('products').where('active', '==', true).get(),
    db.collection('store_public_config').doc('general').get(),
  ]);

  const config = configSnap.exists ? configSnap.data() : {};
  const installmentsCount = Math.max(1, Number(config.installmentsCount ?? 3));
  const transferDiscountPct = Math.min(50, Math.max(0, Number(config.transferDiscountPct ?? 10)));

  const items = productsSnap.docs.map((docSnap) => {
    const p = docSnap.data();
    const price = Math.round(Number(p.price) || 0);
    const compareAtPrice = Math.round(Number(p.compareAtPrice) || 0);
    const variants = Array.isArray(p.variants) ? p.variants : [];

    const inStockVariants = variants
      .filter((v) => Number(v.stock) > 0)
      .map((v) => `${v.color || 'Único'} / ${v.size || 'Único'} (${Number(v.stock)} u.)`);

    const outOfStockVariants = variants
      .filter((v) => Number(v.stock) <= 0)
      .map((v) => `${v.color || 'Único'} / ${v.size || 'Único'}`);

    return {
      id: docSnap.id,
      name: p.name || '',
      slug: p.slug || docSnap.id,
      category: p.categoryName || '',
      ageRange: p.ageRange || p.specs?.ageRange || '',
      price,
      compareAtPrice: compareAtPrice > price ? compareAtPrice : 0,
      transferPrice: Math.round(price * (1 - transferDiscountPct / 100)),
      installmentsCount,
      installmentPrice: Math.round(price / installmentsCount),
      description: String(p.description || '').slice(0, 260),
      material: p.specs?.material || '',
      tags: Array.isArray(p.tags) ? p.tags : [],
      hasStock: variants.length === 0 ? true : inStockVariants.length > 0,
      inStockVariants,
      outOfStockVariants,
      url: `/producto/${p.slug || docSnap.id}`,
    };
  });

  await db.collection('ai_knowledge').doc('catalog_snapshot').set(
    {
      items,
      totalActiveProducts: items.length,
      installmentsCount,
      transferDiscountPct,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  return items;
}

// Sincroniza tarifas de envío y parámetros comerciales hacia ai_knowledge/shipping_and_policies
export async function rebuildShippingSnapshot(db = getFirestore()) {
  const [ratesSnap, configSnap] = await Promise.all([
    db.collection('shipping_rates').get(),
    db.collection('store_public_config').doc('general').get(),
  ]);

  const rawRates = ratesSnap.empty
    ? DEFAULT_SHIPPING_RATES
    : ratesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const config = configSnap.exists ? configSnap.data() : {};
  const freeShippingThreshold = Math.max(0, Number(config.freeShippingThreshold ?? 60000));
  const installmentsCount = Math.max(1, Number(config.installmentsCount ?? 3));
  const transferDiscountPct = Math.min(50, Math.max(0, Number(config.transferDiscountPct ?? 10)));

  const activeRates = rawRates
    .filter((r) => r.active !== false)
    .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
    .map((r) => ({
      label: r.label || r.carrier || 'Envío',
      serviceType: r.serviceType || 'domicilio',
      mendozaCost: Number(r.localCost) || 0,
      nationalCost: r.onlyLocal ? null : Number(r.nationalCost) || 0,
      onlyMendoza: Boolean(r.onlyLocal),
      estimatedDays: r.estimatedDays || '',
      freeEligible: r.freeEligible !== false,
    }));

  await db.collection('ai_knowledge').doc('shipping_and_policies').set(
    {
      paymentMethods: [
        `Tarjetas de crédito/débito y Mercado Pago (hasta ${installmentsCount} cuotas sin interés)`,
        `Transferencia bancaria (${transferDiscountPct}% OFF adicional)`,
      ],
      whatsappNumber: config.whatsappNumber || '',
      shipping: {
        freeShippingFrom: freeShippingThreshold,
        freeShippingEnabled: freeShippingThreshold > 0,
        options: activeRates,
      },
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

export const syncAiCatalogOnProductWrite = onDocumentWritten(
  { document: 'products/{productId}', region: 'southamerica-east1' },
  async () => {
    await rebuildCatalogSnapshot();
  }
);

export const syncAiShippingOnRateWrite = onDocumentWritten(
  { document: 'shipping_rates/{rateId}', region: 'southamerica-east1' },
  async () => {
    await rebuildShippingSnapshot();
  }
);

export const syncAiOnConfigWrite = onDocumentWritten(
  { document: 'store_public_config/general', region: 'southamerica-east1' },
  async () => {
    await Promise.all([rebuildCatalogSnapshot(), rebuildShippingSnapshot()]);
  }
);
