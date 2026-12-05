import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';

export async function validateCouponRemote({ code, subtotal }) {
  const callable = httpsCallable(functions, 'validateCoupon');
  const res = await callable({ code, subtotal });
  return res.data;
}

export async function submitCheckoutOrder({
  items,
  customer,
  shipping,
  paymentMethod,
  couponCode,
}) {
  // Solo enviamos identificadores, variantes y cantidades; el backend recalcula todos los precios desde Firestore
  const minimalItems = items.map((line) => ({
    productId: String(line.productId),
    qty: line.qty,
    color: line.color || '',
    size: line.size || '',
  }));

  const callable = httpsCallable(functions, 'createOrderAndPayment');
  const res = await callable({
    items: minimalItems,
    customer,
    shipping,
    paymentMethod,
    couponCode: couponCode || '',
  });
  return res.data;
}
