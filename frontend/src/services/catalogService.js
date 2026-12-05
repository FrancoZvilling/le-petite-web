import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { PALETTE } from '../data/assets';
import { slugify } from '../utils/format';

export const DEFAULT_STORE_CONFIG = {
  announcementMessages: [
    'Envíos a todo el país',
    '3 cuotas sin interés',
    '10% off con transferencia',
  ],
  freeShippingThreshold: 60000,
  installmentsCount: 3,
  transferDiscountPct: 10,
  whatsappNumber: '',
  instagramHandle: '@anettemapetite',
  legalInfo: '© 2026 Anette ma petite · CUIT 00-00000000-0',
  activeComboIds: [],
};

function normalizeCategory(id, data = {}) {
  return {
    id,
    name: data.name || 'Sin nombre',
    slug: data.slug || slugify(data.name || id),
    img: data.imageUrl || data.img || '',
    imageUrl: data.imageUrl || data.img || '',
    order: Number(data.order ?? 99),
    active: data.active !== false,
  };
}

function normalizeProduct(id, data = {}) {
  const price = Number(data.price) || 0;
  const compareAt = Number(data.compareAtPrice ?? data.old ?? 0);
  return {
    id,
    slug: data.slug || slugify(data.name || id),
    sku: data.sku || '',
    name: data.name || 'Producto sin nombre',
    price,
    old: compareAt > price ? compareAt : 0,
    compareAtPrice: compareAt > price ? compareAt : 0,
    categoryId: data.categoryId || '',
    cat: data.categoryName || data.cat || 'General',
    categoryName: data.categoryName || data.cat || 'General',
    description: data.description || '',
    specs: data.specs || null,
    careInstructions: data.careInstructions || '',
    images: Array.isArray(data.images) ? data.images.filter(Boolean) : [],
    art: data.fallbackArt || data.art || 'body',
    bg: data.bgColor || data.bg || PALETTE.crema,
    acc: data.accentColor || data.acc || PALETTE.lila,
    variants: Array.isArray(data.variants) ? data.variants : [],
    ageRange: data.ageRange || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    isEssential: Boolean(data.isEssential),
    isFeatured: Boolean(data.isFeatured),
    active: data.active !== false,
    ratingAvg: Number(data.ratingAvg ?? 4.8),
    ratingCount: Number(data.ratingCount ?? 18),
  };
}

export async function fetchActiveCategories() {
  const q = query(collection(db, 'categories'), where('active', '==', true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => normalizeCategory(d.id, d.data()))
    .sort((a, b) => a.order - b.order);
}

export async function fetchActiveProducts() {
  const q = query(collection(db, 'products'), where('active', '==', true));
  const snap = await getDocs(q);
  return snap.docs.map((d) => normalizeProduct(d.id, d.data()));
}

export async function fetchStorePublicConfig() {
  const snap = await getDoc(doc(db, 'store_public_config', 'general'));
  if (!snap.exists()) return DEFAULT_STORE_CONFIG;
  return { ...DEFAULT_STORE_CONFIG, ...snap.data() };
}

// Suscripciones en tiempo real a Firestore: reflejan al instante cualquier alta, edición o borrado desde /admin
export function subscribeActiveCategories(onData, onError) {
  const q = query(collection(db, 'categories'), where('active', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => normalizeCategory(d.id, d.data()))
        .sort((a, b) => a.order - b.order);
      onData(list);
    },
    onError
  );
}

export function subscribeActiveProducts(onData, onError) {
  const q = query(collection(db, 'products'), where('active', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => normalizeProduct(d.id, d.data()));
      onData(list);
    },
    onError
  );
}

export function subscribeStorePublicConfig(onData, onError) {
  return onSnapshot(
    doc(db, 'store_public_config', 'general'),
    (snap) => {
      onData(snap.exists() ? { ...DEFAULT_STORE_CONFIG, ...snap.data() } : DEFAULT_STORE_CONFIG);
    },
    onError
  );
}

export async function subscribeNewsletter({ email, source = 'home' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const safeSource = source === 'popup' ? 'popup' : 'home';

  await addDoc(collection(db, 'newsletter_subscribers'), {
    email: cleanEmail,
    acceptedPrivacy: true,
    source: safeSource,
    createdAt: serverTimestamp(),
  });
}

export async function createStockAlert({ productId, variantSize, variantColor, email }) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  await addDoc(collection(db, 'stock_alerts'), {
    productId: String(productId),
    variantSize: String(variantSize || ''),
    variantColor: String(variantColor || ''),
    email: cleanEmail,
    notified: false,
    createdAt: serverTimestamp(),
  });
}
