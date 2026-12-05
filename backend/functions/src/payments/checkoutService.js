import crypto from 'node:crypto';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { resolveShippingOptions } from '../shipping/shippingService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function todayKeyAR() {
  const now = new Date();
  const arDate = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  return arDate.toISOString().slice(0, 10);
}

function generateOrderNumber() {
  const datePart = todayKeyAR().replace(/-/g, '').slice(2);
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `AMP-${datePart}-${randPart}`;
}

async function resolveCoupon(db, rawCode, subtotal) {
  const code = String(rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (!code) return null;

  const snap = await db.collection('coupons').doc(code).get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'El cupón ingresado no existe.');
  }

  const coupon = snap.data();
  if (coupon.active !== true) {
    throw new HttpsError('failed-precondition', 'Este cupón ya no se encuentra activo.');
  }

  const minAmount = Math.max(0, Number(coupon.minAmount) || 0);
  if (subtotal < minAmount) {
    throw new HttpsError(
      'failed-precondition',
      `Este cupón requiere una compra mínima de $ ${minAmount.toLocaleString('es-AR')}.`
    );
  }

  const usageLimit = Number(coupon.usageLimit) || 0;
  const usedCount = Number(coupon.usedCount) || 0;
  if (usageLimit > 0 && usedCount >= usageLimit) {
    throw new HttpsError('failed-precondition', 'Este cupón alcanzó su límite de usos.');
  }

  if (coupon.expiresAt && typeof coupon.expiresAt.toMillis === 'function') {
    if (Date.now() > coupon.expiresAt.toMillis()) {
      throw new HttpsError('failed-precondition', 'Este cupón se encuentra vencido.');
    }
  }

  const discountPct = Math.min(90, Math.max(0, Number(coupon.discountPct) || 0));
  const discountAmount = Math.round(subtotal * (discountPct / 100));

  return {
    code,
    discountPct,
    discountAmount,
    description: coupon.description || '',
  };
}

// Descuenta stock de variantes dentro de una transacción de Firestore
function deductStockInTransaction(tx, productSnapsMap, items) {
  const updatedVariantsByProduct = new Map();

  for (const item of items) {
    const snap = productSnapsMap.get(item.productId);
    if (!snap || !snap.exists) continue;

    const currentVariants =
      updatedVariantsByProduct.get(item.productId) ||
      (Array.isArray(snap.data().variants) ? snap.data().variants.map((v) => ({ ...v })) : []);

    if (currentVariants.length === 0) continue;

    let matchIdx = currentVariants.findIndex(
      (v) =>
        (!item.color || v.color === item.color) &&
        (!item.size || v.size === item.size)
    );
    if (matchIdx === -1) {
      matchIdx = currentVariants.findIndex((v) => Number(v.stock) >= item.qty);
    }

    if (matchIdx >= 0) {
      const nextStock = Math.max(0, (Number(currentVariants[matchIdx].stock) || 0) - item.qty);
      currentVariants[matchIdx].stock = nextStock;
      updatedVariantsByProduct.set(item.productId, currentVariants);
    }
  }

  const now = FieldValue.serverTimestamp();
  for (const [productId, variants] of updatedVariantsByProduct.entries()) {
    const snap = productSnapsMap.get(productId);
    tx.update(snap.ref, { variants, updatedAt: now });
  }
}

export const validateCoupon = onCall(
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
  const { code, subtotal } = request.data || {};
  const numericSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!String(code || '').trim()) {
    throw new HttpsError('invalid-argument', 'Ingresá un código de cupón.');
  }

  const db = getFirestore();
  const result = await resolveCoupon(db, code, numericSubtotal);
  return { valid: true, ...result };
});

export const createOrderAndPayment = onCall(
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
    secrets: ['MERCADOPAGO_ACCESS_TOKEN'],
  },
  async (request) => {
    const data = request.data || {};
    const rawItems = Array.isArray(data.items) ? data.items : [];
    const customer = data.customer || {};
    const shipping = data.shipping || {};
    const paymentMethod = data.paymentMethod;
    const couponCode = data.couponCode || '';

    if (rawItems.length === 0 || rawItems.length > 50) {
      throw new HttpsError('invalid-argument', 'El carrito debe contener entre 1 y 50 productos.');
    }
    if (!['mercadopago', 'transfer'].includes(paymentMethod)) {
      throw new HttpsError('invalid-argument', 'Medio de pago no soportado.');
    }

    const cleanCustomer = {
      name: String(customer.name || '').trim().slice(0, 120),
      email: String(customer.email || '').trim().toLowerCase().slice(0, 160),
      phone: String(customer.phone || '').trim().slice(0, 40),
      dni: String(customer.dni || '').replace(/\D/g, '').slice(0, 12),
    };

    if (!cleanCustomer.name || !EMAIL_REGEX.test(cleanCustomer.email) || !cleanCustomer.phone) {
      throw new HttpsError('invalid-argument', 'Completá nombre, correo válido y teléfono.');
    }

    const db = getFirestore();

    // 1. Validar y recalcular todos los productos y precios exclusivamente desde Firestore
    const uniqueIds = [...new Set(rawItems.map((i) => String(i.productId || '').trim()).filter(Boolean))];
    if (uniqueIds.length === 0) {
      throw new HttpsError('invalid-argument', 'Ítems de compra inválidos.');
    }

    const productRefs = uniqueIds.map((id) => db.collection('products').doc(id));
    const productSnaps = await db.getAll(...productRefs);
    const productMap = new Map(productSnaps.map((s) => [s.id, s]));

    const verifiedItems = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      const productId = String(raw.productId || '').trim();
      const qty = Math.round(Number(raw.qty) || 0);
      if (!productId || qty < 1 || qty > 20) {
        throw new HttpsError('invalid-argument', 'Cantidad inválida en uno de los productos.');
      }

      const snap = productMap.get(productId);
      if (!snap || !snap.exists || snap.data().active === false) {
        throw new HttpsError(
          'failed-precondition',
          'Uno de los productos del carrito ya no se encuentra disponible.'
        );
      }

      const prod = snap.data();
      const unitPrice = Math.round(Number(prod.price) || 0);
      if (unitPrice <= 0) {
        throw new HttpsError('failed-precondition', `Precio inválido para ${prod.name}.`);
      }

      const color = String(raw.color || '').trim().slice(0, 40);
      const size = String(raw.size || '').trim().slice(0, 30);

      // Control de stock si el producto gestiona variantes
      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        const matched = prod.variants.find(
          (v) => (!color || v.color === color) && (!size || v.size === size)
        );
        if (matched && Number(matched.stock) < qty) {
          throw new HttpsError(
            'failed-precondition',
            `Sin stock suficiente para ${prod.name} (${[color, size].filter(Boolean).join(' / ')}).`
          );
        }
      }

      subtotal += unitPrice * qty;
      verifiedItems.push({
        productId,
        slug: prod.slug || '',
        name: prod.name || 'Producto',
        price: unitPrice,
        qty,
        color,
        size,
      });
    }

    // 2. Recalcular cupón, envío y descuento por transferencia en servidor
    const appliedCoupon = couponCode ? await resolveCoupon(db, couponCode, subtotal) : null;
    const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;

    const shippingQuote = await resolveShippingOptions({
      postalCode: shipping.postalCode,
      subtotal: Math.max(0, subtotal - couponDiscount),
    });

    const chosenShipping = shippingQuote.options.find((opt) => opt.id === shipping.optionId);
    if (!chosenShipping) {
      throw new HttpsError('invalid-argument', 'Seleccioná una opción de envío válida.');
    }

    const cleanAddress = {
      postalCode: shippingQuote.postalCode,
      street: String(shipping.street || '').trim().slice(0, 160),
      city: String(shipping.city || '').trim().slice(0, 80),
      province: String(shipping.province || '').trim().slice(0, 80),
      notes: String(shipping.notes || '').trim().slice(0, 200),
    };

    if (chosenShipping.serviceType !== 'retiro' && (!cleanAddress.street || !cleanAddress.city)) {
      throw new HttpsError('invalid-argument', 'Completá la dirección y localidad de entrega.');
    }

    const configSnap = await db.collection('store_public_config').doc('general').get();
    const storeConfig = configSnap.exists ? configSnap.data() : {};
    const transferDiscountPct = Math.min(50, Math.max(0, Number(storeConfig.transferDiscountPct ?? 10)));

    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const transferDiscount =
      paymentMethod === 'transfer' ? Math.round(afterCoupon * (transferDiscountPct / 100)) : 0;
    const shippingCost = chosenShipping.cost;
    const total = Math.max(0, afterCoupon - transferDiscount + shippingCost);

    const orderNumber = generateOrderNumber();
    const orderRef = db.collection('orders').doc();
    const now = FieldValue.serverTimestamp();

    const baseOrder = {
      orderNumber,
      items: verifiedItems,
      subtotal,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      couponDiscount,
      transferDiscount,
      shippingMethod: chosenShipping.label,
      shippingOptionId: chosenShipping.id,
      shippingCost,
      shippingAddress: cleanAddress,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'transfer' ? 'awaiting_transfer' : 'pending',
      status: 'pendiente',
      stockDeducted: false,
      customer: cleanCustomer,
      createdAt: now,
      updatedAt: now,
    };

    // 3A. Flujo Transferencia bancaria (10% OFF): reserva stock en transacción atómica
    if (paymentMethod === 'transfer') {
      await db.runTransaction(async (tx) => {
        const freshSnaps = await Promise.all(productRefs.map((ref) => tx.get(ref)));
        const freshMap = new Map(freshSnaps.map((s) => [s.id, s]));

        deductStockInTransaction(tx, freshMap, verifiedItems);
        tx.set(orderRef, { ...baseOrder, stockDeducted: true });

        if (appliedCoupon) {
          tx.update(db.collection('coupons').doc(appliedCoupon.code), {
            usedCount: FieldValue.increment(1),
          });
        }

        tx.set(
          db.collection('metrics_daily').doc(todayKeyAR()),
          {
            date: todayKeyAR(),
            ordersCount: FieldValue.increment(1),
            updatedAt: now,
          },
          { merge: true }
        );
      });

      return {
        ok: true,
        orderId: orderRef.id,
        orderNumber,
        paymentMethod: 'transfer',
        total,
        subtotal,
        couponDiscount,
        transferDiscount,
        shippingCost,
        bankDetails: {
          alias: process.env.BANK_ALIAS || 'Configurar BANK_ALIAS en backend',
          cbu: process.env.BANK_CBU || '',
          holder: process.env.BANK_HOLDER || 'Anette ma petite',
          bankName: process.env.BANK_NAME || '',
          whatsappNumber: storeConfig.whatsappNumber || '',
        },
      };
    }

    // 3B. Flujo Mercado Pago Checkout Pro
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!mpToken) {
      throw new HttpsError(
        'failed-precondition',
        'Mercado Pago aún no está configurado en el servidor (falta MERCADOPAGO_ACCESS_TOKEN).'
      );
    }

    await orderRef.set(baseOrder);

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const mpItems = verifiedItems.map((item) => ({
      id: item.productId,
      title: `${item.name}${item.size ? ` (${item.size})` : ''}`,
      quantity: item.qty,
      unit_price: item.price,
      currency_id: 'ARS',
    }));

    if (couponDiscount > 0) {
      mpItems.push({
        id: 'COUPON',
        title: `Descuento cupón ${appliedCoupon.code}`,
        quantity: 1,
        unit_price: -couponDiscount,
        currency_id: 'ARS',
      });
    }

    const preferenceBody = {
      items: mpItems,
      shipments: shippingCost > 0 ? { cost: shippingCost, mode: 'not_specified' } : undefined,
      payer: {
        name: cleanCustomer.name,
        email: cleanCustomer.email,
      },
      external_reference: orderRef.id,
      statement_descriptor: 'ANETTE MA PETITE',
      back_urls: {
        success: `${frontendUrl}/checkout/resultado?status=approved&order=${orderNumber}`,
        pending: `${frontendUrl}/checkout/resultado?status=pending&order=${orderNumber}`,
        failure: `${frontendUrl}/checkout/resultado?status=failure&order=${orderNumber}`,
      },
      auto_return: frontendUrl.startsWith('https://') ? 'approved' : undefined,
      notification_url: process.env.MP_WEBHOOK_URL || undefined,
    };

    const mpResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferenceBody),
    });

    const mpData = await mpResponse.json();
    if (!mpResponse.ok || !mpData.init_point) {
      await orderRef.update({
        paymentStatus: 'preference_error',
        updatedAt: FieldValue.serverTimestamp(),
      });
      throw new HttpsError('internal', 'No pudimos iniciar el pago con Mercado Pago. Intentá nuevamente.');
    }

    await orderRef.update({
      paymentPreferenceId: mpData.id,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {
      ok: true,
      orderId: orderRef.id,
      orderNumber,
      paymentMethod: 'mercadopago',
      total,
      initPoint: mpData.init_point,
      sandboxInitPoint: mpData.sandbox_init_point || '',
    };
  }
);

// Verifica firma HMAC-SHA256 de Mercado Pago cuando MERCADOPAGO_WEBHOOK_SECRET está configurado
function verifyMercadoPagoSignature(req, dataId) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return true;

  const xSignature = req.get('x-signature') || '';
  const xRequestId = req.get('x-request-id') || '';
  const parts = Object.fromEntries(
    xSignature.split(',').map((pair) => {
      const [k, v] = pair.split('=');
      return [k?.trim(), v?.trim()];
    })
  );

  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  const sigBuf = Buffer.from(parts.v1, 'hex');
  const expBuf = Buffer.from(expected, 'hex');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export const mercadoPagoWebhook = onRequest(
  {
    region: 'southamerica-east1',
    invoker: 'public',
    cors: false,
    secrets: ['MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_WEBHOOK_SECRET'],
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    try {
      const topic = req.body?.type || req.query?.type || req.query?.topic;
      const paymentId = req.body?.data?.id || req.query?.['data.id'] || req.query?.id;

      if (topic !== 'payment' || !paymentId) {
        res.status(200).json({ ignored: true });
        return;
      }

      if (!verifyMercadoPagoSignature(req, paymentId)) {
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }

      const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
      if (!mpToken) {
        res.status(500).json({ error: 'Missing Mercado Pago token' });
        return;
      }

      // Consulta autoritativa directo a la API oficial de Mercado Pago
      const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Bearer ${mpToken}` },
      });

      if (!mpRes.ok) {
        res.status(502).json({ error: 'Failed to verify payment with Mercado Pago' });
        return;
      }

      const payment = await mpRes.json();
      const orderId = payment.external_reference;
      if (!orderId) {
        res.status(200).json({ ignored: true });
        return;
      }

      const db = getFirestore();
      const orderRef = db.collection('orders').doc(orderId);

      await db.runTransaction(async (tx) => {
        const orderSnap = await tx.get(orderRef);
        if (!orderSnap.exists) return;

        const order = orderSnap.data();
        // Idempotencia: si ya fue procesado como aprobado, no descontar stock dos veces
        if (order.paymentStatus === 'approved' && order.stockDeducted === true) {
          return;
        }

        const now = FieldValue.serverTimestamp();
        if (payment.status === 'approved') {
          const paidAmount = Number(payment.transaction_amount) || 0;
          if (Math.abs(paidAmount - Number(order.total || 0)) > 2) {
            tx.update(orderRef, {
              paymentStatus: 'amount_mismatch',
              paymentExternalId: String(paymentId),
              updatedAt: now,
            });
            return;
          }

          const items = Array.isArray(order.items) ? order.items : [];
          const refs = [...new Set(items.map((i) => i.productId))].map((id) =>
            db.collection('products').doc(id)
          );
          const prodSnaps = await Promise.all(refs.map((r) => tx.get(r)));
          const prodMap = new Map(prodSnaps.map((s) => [s.id, s]));

          if (!order.stockDeducted) {
            deductStockInTransaction(tx, prodMap, items);
          }

          tx.update(orderRef, {
            status: 'pagado',
            paymentStatus: 'approved',
            paymentExternalId: String(paymentId),
            stockDeducted: true,
            updatedAt: now,
          });

          if (order.couponCode) {
            tx.update(db.collection('coupons').doc(order.couponCode), {
              usedCount: FieldValue.increment(1),
            });
          }

          tx.set(
            db.collection('metrics_daily').doc(todayKeyAR()),
            {
              date: todayKeyAR(),
              ordersCount: FieldValue.increment(1),
              revenue: FieldValue.increment(Number(order.total) || 0),
              updatedAt: now,
            },
            { merge: true }
          );
        } else {
          tx.update(orderRef, {
            paymentStatus: String(payment.status || 'pending'),
            paymentExternalId: String(paymentId),
            updatedAt: now,
          });
        }
      });

      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('Error en mercadoPagoWebhook:', err);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);
