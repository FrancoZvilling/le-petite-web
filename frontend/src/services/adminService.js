import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, functions, storage } from '../config/firebase';
import { slugify } from '../utils/format';

const ALLOWED_IMAGE_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png', 'image/avif']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function formatAdminDate(ts) {
  if (!ts) return '—';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  const d = new Date(ts).getTime();
  return Number.isNaN(d) ? 0 : d;
}

async function safeGetCollection(colName) {
  const snap = await getDocs(collection(db, colName));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function uploadCatalogImage(folder, file) {
  if (!file) throw new Error('Seleccioná un archivo de imagen.');
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Formato no permitido. Usá WebP, JPG, PNG o AVIF.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('La imagen supera el límite máximo de 5 MB.');
  }

  const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
  const baseName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'imagen';
  const path = `${folder}/${Date.now()}-${baseName}.${ext}`;
  const storageRef = ref(storage, path);

  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// ---------- Dashboard ----------

export async function fetchAdminDashboardData() {
  const [productsRes, categoriesRes, ordersRes, subscribersRes, alertsRes, metricsRes] =
    await Promise.allSettled([
      safeGetCollection('products'),
      safeGetCollection('categories'),
      safeGetCollection('orders'),
      safeGetCollection('newsletter_subscribers'),
      safeGetCollection('stock_alerts'),
      safeGetCollection('metrics_daily'),
    ]);

  const products = productsRes.status === 'fulfilled' ? productsRes.value : [];
  const categories = categoriesRes.status === 'fulfilled' ? categoriesRes.value : [];
  const orders = (ordersRes.status === 'fulfilled' ? ordersRes.value : []).sort(
    (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  );
  const subscribers = (subscribersRes.status === 'fulfilled' ? subscribersRes.value : []).sort(
    (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  );
  const stockAlerts = (alertsRes.status === 'fulfilled' ? alertsRes.value : []).sort(
    (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  );
  const metrics = metricsRes.status === 'fulfilled' ? metricsRes.value : [];

  const activeProducts = products.filter((p) => p.active !== false).length;
  const activeCategories = categories.filter((c) => c.active !== false).length;

  const lowStockItems = [];
  products.forEach((p) => {
    (p.variants || []).forEach((v) => {
      const stock = Number(v.stock ?? 0);
      if (stock <= 3) {
        lowStockItems.push({
          productId: p.id,
          productName: p.name || 'Sin nombre',
          categoryName: p.categoryName || '',
          color: v.color || '—',
          size: v.size || '—',
          stock,
        });
      }
    });
  });
  lowStockItems.sort((a, b) => a.stock - b.stock);

  const paidRevenue = orders
    .filter((o) =>
      ['paid', 'delivered', 'shipped', 'approved'].includes(o.paymentStatus || o.status)
    )
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const totalAiChats = metrics.reduce((sum, m) => sum + (Number(m.aiChatsCount) || 0), 0);
  const totalPageViews = metrics.reduce((sum, m) => sum + (Number(m.pageViews) || 0), 0);

  return {
    kpis: {
      totalProducts: products.length,
      activeProducts,
      totalCategories: categories.length,
      activeCategories,
      ordersCount: orders.length,
      paidRevenue,
      lowStockCount: lowStockItems.length,
      subscribersCount: subscribers.length,
      pendingAlertsCount: stockAlerts.filter((a) => !a.notified).length,
      totalAiChats,
      totalPageViews,
    },
    lowStockItems: lowStockItems.slice(0, 10),
    recentSubscribers: subscribers.slice(0, 8),
    recentAlerts: stockAlerts.slice(0, 8),
    recentOrders: orders.slice(0, 8),
  };
}

// ---------- Categorías CRUD ----------

export async function fetchAllCategoriesAdmin() {
  const [categories, products] = await Promise.all([
    safeGetCollection('categories'),
    safeGetCollection('products'),
  ]);

  const countByCat = new Map();
  products.forEach((p) => {
    const key = p.categoryId || slugify(p.categoryName || '');
    if (key) countByCat.set(key, (countByCat.get(key) || 0) + 1);
  });

  return categories
    .map((c) => ({
      ...c,
      order: Number(c.order ?? 99),
      active: c.active !== false,
      productCount: countByCat.get(c.id) || 0,
    }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es'));
}

export async function saveCategory({ id, name, imageUrl, order, active }) {
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Ingresá un nombre para la categoría.');

  const slug = slugify(cleanName);
  if (!slug) throw new Error('El nombre de la categoría no genera un identificador válido.');

  const docId = id || slug;
  const payload = {
    name: cleanName,
    slug,
    imageUrl: String(imageUrl || '').trim(),
    order: Number.isFinite(Number(order)) ? Number(order) : 99,
    active: Boolean(active),
    updatedAt: serverTimestamp(),
  };

  if (!id) {
    payload.createdAt = serverTimestamp();
  }

  await setDoc(doc(db, 'categories', docId), payload, { merge: true });
  return { id: docId, ...payload };
}

export async function toggleCategoryActive(categoryId, nextActive) {
  await updateDoc(doc(db, 'categories', categoryId), {
    active: Boolean(nextActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCategorySafe(categoryId) {
  const linkedSnap = await getDocs(
    query(collection(db, 'products'), where('categoryId', '==', categoryId))
  );

  if (!linkedSnap.empty) {
    throw new Error(
      `No se puede eliminar porque tiene ${linkedSnap.size} producto(s) asociado(s). Reasigná esos productos o desactivá la categoría.`
    );
  }

  await deleteDoc(doc(db, 'categories', categoryId));
}

// ---------- Productos CRUD ----------

export async function fetchAllProductsAdmin() {
  const products = await safeGetCollection('products');
  return products
    .map((p) => ({
      ...p,
      price: Number(p.price) || 0,
      compareAtPrice: Number(p.compareAtPrice ?? p.old ?? 0),
      images: Array.isArray(p.images) ? p.images : [],
      variants: Array.isArray(p.variants) ? p.variants : [],
      tags: Array.isArray(p.tags) ? p.tags : [],
      active: p.active !== false,
    }))
    .sort((a, b) => toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt));
}

export async function saveProduct(input) {
  const name = String(input.name || '').trim();
  if (!name) throw new Error('Ingresá el nombre del producto.');

  const price = Math.round(Number(input.price));
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error('Ingresá un precio válido mayor a 0.');
  }

  const rawCompare = Math.round(Number(input.compareAtPrice) || 0);
  const compareAtPrice = rawCompare > price ? rawCompare : 0;

  const categoryId = String(input.categoryId || '').trim();
  const categoryName = String(input.categoryName || '').trim();
  if (!categoryId || !categoryName) {
    throw new Error('Seleccioná una categoría para el producto.');
  }

  const slug = slugify(input.slug || name);
  const docId = input.id || `prod-${Date.now().toString(36)}`;

  const cleanVariants = (Array.isArray(input.variants) ? input.variants : [])
    .map((v) => ({
      color: String(v.color || 'Crudo').trim(),
      colorHex: String(v.colorHex || '#EFE6D8').trim(),
      size: String(v.size || 'Único').trim(),
      stock: Math.max(0, Math.round(Number(v.stock) || 0)),
    }))
    .filter((v) => v.color && v.size);

  const cleanTags = Array.isArray(input.tags)
    ? input.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : String(input.tags || '')
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

  const payload = {
    name,
    slug,
    sku: String(input.sku || '').trim().toUpperCase(),
    categoryId,
    categoryName,
    price,
    compareAtPrice,
    description: String(input.description || '').trim(),
    careInstructions: String(input.careInstructions || '').trim(),
    ageRange: String(input.ageRange || '').trim(),
    specs: {
      material: String(input.specs?.material || '').trim() || 'Algodón orgánico',
      ageRange: String(input.ageRange || input.specs?.ageRange || '').trim() || '0 a 18 meses',
      care: String(input.specs?.care || '').trim() || 'Lavado en frío',
      origin: String(input.specs?.origin || '').trim() || 'Industria argentina',
    },
    tags: cleanTags,
    images: (Array.isArray(input.images) ? input.images : []).filter(Boolean),
    fallbackArt: String(input.fallbackArt || 'body'),
    bgColor: String(input.bgColor || '#F9F3ED'),
    accentColor: String(input.accentColor || '#B79AB3'),
    variants:
      cleanVariants.length > 0
        ? cleanVariants
        : [{ color: 'Crudo', colorHex: '#EFE6D8', size: 'Único', stock: 1 }],
    isEssential: Boolean(input.isEssential),
    isFeatured: Boolean(input.isFeatured),
    active: Boolean(input.active),
    updatedAt: serverTimestamp(),
  };

  if (!input.id) {
    payload.createdAt = serverTimestamp();
    payload.ratingAvg = 5.0;
    payload.ratingCount = 0;
  }

  await setDoc(doc(db, 'products', docId), payload, { merge: true });
  return { id: docId, ...payload };
}

export async function updateProductPriceQuick(productId, price, compareAtPrice = 0) {
  const cleanPrice = Math.round(Number(price));
  if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
    throw new Error('El precio debe ser mayor a 0.');
  }
  const cleanCompare = Math.round(Number(compareAtPrice) || 0);
  await updateDoc(doc(db, 'products', productId), {
    price: cleanPrice,
    compareAtPrice: cleanCompare > cleanPrice ? cleanCompare : 0,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleProductActive(productId, nextActive) {
  await updateDoc(doc(db, 'products', productId), {
    active: Boolean(nextActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(productId) {
  await deleteDoc(doc(db, 'products', productId));
}

// ---------- Precios Masivos + Auditoría ----------

export function computeAdjustedPrice(basePrice, percent, roundTo = 100) {
  const numBase = Number(basePrice) || 0;
  const numPct = Number(percent);
  const step = Number(roundTo) || 100;
  if (numBase <= 0 || !Number.isFinite(numPct)) return numBase;
  const raw = numBase * (1 + numPct / 100);
  const rounded = Math.round(raw / step) * step;
  return Math.max(step, rounded);
}

export async function applyBulkPriceUpdate(payload) {
  const callable = httpsCallable(functions, 'bulkUpdatePrices');
  const res = await callable(payload);
  return res.data;
}

export async function fetchPriceAuditLogs() {
  const logs = await safeGetCollection('admin_audit_logs');
  return logs
    .filter((l) => l.action === 'BULK_PRICE_UPDATE')
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    .slice(0, 12);
}

// ---------- Pedidos ----------

export async function fetchAllOrdersAdmin() {
  const orders = await safeGetCollection('orders');
  return orders.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

export async function updateOrderStatus(orderId, { status, paymentStatus, trackingCode }) {
  const payload = {
    updatedAt: serverTimestamp(),
  };
  if (status) payload.status = status;
  if (paymentStatus) payload.paymentStatus = paymentStatus;
  if (trackingCode !== undefined) payload.trackingCode = String(trackingCode).trim();

  await updateDoc(doc(db, 'orders', orderId), payload);
}

// ---------- Configuración Pública, Cupones y Base Privada IA ----------

export async function fetchAdminSettingsBundle() {
  const [configSnap, couponsRes, policiesSnap, guardrailsSnap, shippingRatesRes] =
    await Promise.allSettled([
      getDoc(doc(db, 'store_public_config', 'general')),
      safeGetCollection('coupons'),
      getDoc(doc(db, 'ai_knowledge', 'shipping_and_policies')),
      getDoc(doc(db, 'ai_knowledge', 'guardrails_config')),
      safeGetCollection('shipping_rates'),
    ]);

  return {
    publicConfig:
      configSnap.status === 'fulfilled' && configSnap.value.exists()
        ? configSnap.value.data()
        : null,
    coupons: couponsRes.status === 'fulfilled' ? couponsRes.value : [],
    shippingRates: (shippingRatesRes.status === 'fulfilled' ? shippingRatesRes.value : []).sort(
      (a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)
    ),
    aiPolicies:
      policiesSnap.status === 'fulfilled' && policiesSnap.value.exists()
        ? policiesSnap.value.data()
        : null,
    aiGuardrails:
      guardrailsSnap.status === 'fulfilled' && guardrailsSnap.value.exists()
        ? guardrailsSnap.value.data()
        : null,
  };
}

export async function saveShippingRate(input) {
  const label = String(input.label || '').trim();
  if (!label) throw new Error('Ingresá un nombre visible para la opción de envío.');

  const docId = input.id || slugify(label) || `ship-${Date.now().toString(36)}`;
  await setDoc(
    doc(db, 'shipping_rates', docId),
    {
      label,
      carrier: String(input.carrier || '').trim() || label,
      serviceType: ['domicilio', 'sucursal', 'retiro'].includes(input.serviceType)
        ? input.serviceType
        : 'domicilio',
      localCost: Math.max(0, Math.round(Number(input.localCost) || 0)),
      nationalCost: Math.max(0, Math.round(Number(input.nationalCost) || 0)),
      estimatedDays: String(input.estimatedDays || '').trim(),
      onlyLocal: Boolean(input.onlyLocal),
      freeEligible: input.serviceType === 'retiro' ? false : Boolean(input.freeEligible),
      active: input.active !== false,
      order: Number.isFinite(Number(input.order)) ? Number(input.order) : 10,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function toggleShippingRateActive(rateId, nextActive) {
  await updateDoc(doc(db, 'shipping_rates', rateId), {
    active: Boolean(nextActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteShippingRate(rateId) {
  await deleteDoc(doc(db, 'shipping_rates', rateId));
}

export async function saveStorePublicConfig(config) {
  await setDoc(
    doc(db, 'store_public_config', 'general'),
    {
      ...config,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveCoupon({ code, discountPct, minAmount = 0, active = true, description = '' }) {
  const cleanCode = String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (cleanCode.length < 3) {
    throw new Error('El código del cupón debe tener al menos 3 caracteres alfanuméricos.');
  }
  const pct = Number(discountPct);
  if (!Number.isFinite(pct) || pct <= 0 || pct > 90) {
    throw new Error('El descuento debe ser un porcentaje entre 1% y 90%.');
  }

  await setDoc(
    doc(db, 'coupons', cleanCode),
    {
      code: cleanCode,
      discountPct: pct,
      minAmount: Math.max(0, Math.round(Number(minAmount) || 0)),
      active: Boolean(active),
      description: String(description || '').trim(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function toggleCouponActive(couponId, nextActive) {
  await updateDoc(doc(db, 'coupons', couponId), {
    active: Boolean(nextActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCoupon(couponId) {
  await deleteDoc(doc(db, 'coupons', couponId));
}

export async function saveAiKnowledgeSettings({ policies, guardrails }) {
  const now = serverTimestamp();
  await Promise.all([
    setDoc(
      doc(db, 'ai_knowledge', 'shipping_and_policies'),
      { ...policies, updatedAt: now },
      { merge: true }
    ),
    setDoc(
      doc(db, 'ai_knowledge', 'guardrails_config'),
      { ...guardrails, updatedAt: now },
      { merge: true }
    ),
  ]);
}
