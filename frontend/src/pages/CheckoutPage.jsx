import { CheckCircle2, Copy, CreditCard, Landmark, Lock, Tag, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductArt } from '../components/common/ProductArt';
import { useCatalog } from '../context/catalogStore';
import { useShop } from '../context/shopStore';
import { useToast } from '../context/toastStore';
import { submitCheckoutOrder, validateCouponRemote } from '../services/checkoutService';
import { requestShippingQuotes } from '../services/shippingService';
import { formatMoney } from '../utils/format';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CheckoutPage() {
  const { cart, subtotal, freeShippingThreshold, transferDiscountPct, clearCart } = useShop();
  const { storeConfig } = useCatalog();
  const { showToast } = useToast();

  const [customer, setCustomer] = useState({ name: '', email: '', phone: '', dni: '' });
  const [shipping, setShipping] = useState({
    postalCode: '',
    optionId: '',
    street: '',
    city: '',
    province: 'Mendoza',
    notes: '',
  });
  const [shippingOptions, setShippingOptions] = useState([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('mercadopago');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [transferReceipt, setTransferReceipt] = useState(null);

  const selectedOption = useMemo(
    () => shippingOptions.find((opt) => opt.id === shipping.optionId) || null,
    [shippingOptions, shipping.optionId]
  );

  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const transferDiscount =
    paymentMethod === 'transfer' ? Math.round(afterCoupon * (transferDiscountPct / 100)) : 0;
  const shippingCost = selectedOption ? selectedOption.cost : 0;
  const estimatedTotal = Math.max(0, afterCoupon - transferDiscount + shippingCost);
  const installments = storeConfig.installmentsCount || 3;

  const handleQuoteShipping = async () => {
    const cleanCp = shipping.postalCode.trim();
    if (!/^\d{4}$/.test(cleanCp)) {
      showToast('Ingresá un código postal de 4 dígitos.');
      return;
    }

    try {
      setLoadingQuotes(true);
      const data = await requestShippingQuotes({
        postalCode: cleanCp,
        subtotal: afterCoupon,
        freeShippingThreshold,
      });
      const opts = data.options || [];
      setShippingOptions(opts);
      setShipping((prev) => ({
        ...prev,
        optionId: opts[0]?.id || '',
      }));
    } catch (err) {
      showToast(err.message || 'No pudimos cotizar el envío.');
    } finally {
      setLoadingQuotes(false);
    }
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    try {
      setCheckingCoupon(true);
      const res = await validateCouponRemote({ code, subtotal });
      setAppliedCoupon(res);
      showToast(`Cupón ${res.code} aplicado (-${res.discountPct}%) ♡`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err?.message || 'No pudimos validar el cupón ingresado.');
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleCopyText = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copiado ♡`);
    } catch {
      showToast(`Copiá manualmente: ${value}`);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!customer.name.trim() || !EMAIL_REGEX.test(customer.email.trim()) || !customer.phone.trim()) {
      setFormError('Completá tu nombre, correo electrónico válido y teléfono.');
      return;
    }
    if (!selectedOption) {
      setFormError('Ingresá tu código postal y elegí una opción de envío.');
      return;
    }
    if (
      selectedOption.serviceType !== 'retiro' &&
      (!shipping.street.trim() || !shipping.city.trim())
    ) {
      setFormError('Completá la calle/altura y la localidad para la entrega.');
      return;
    }

    try {
      setSubmitting(true);
      const result = await submitCheckoutOrder({
        items: cart,
        customer,
        shipping,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
      });

      if (result.paymentMethod === 'mercadopago' && result.initPoint) {
        window.location.assign(result.initPoint);
        return;
      }

      if (result.paymentMethod === 'transfer') {
        setTransferReceipt(result);
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setFormError(
        err?.message ||
          'No pudimos procesar tu pedido en este momento. Verificá que las Cloud Functions estén activas.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Pantalla de confirmación para pago por transferencia bancaria (10% OFF)
  if (transferReceipt) {
    const bank = transferReceipt.bankDetails || {};
    const waDigits = String(bank.whatsappNumber || storeConfig.whatsappNumber || '').replace(
      /\D/g,
      ''
    );
    const waText = encodeURIComponent(
      `Hola Anette ma petite! Realicé el pedido ${transferReceipt.orderNumber} por transferencia (${formatMoney(transferReceipt.total)}). Adjunto mi comprobante.`
    );

    return (
      <main className="sec">
        <div className="wrap max-w-2xl">
          <div className="rounded-[28px] border border-line bg-crema/80 p-7 sm:p-10 text-center space-y-5">
            <CheckCircle2 size={44} className="mx-auto text-salvia-deep" />
            <span className="eyebrow block">Pedido confirmado · Pago pendiente</span>
            <h1 className="text-3xl font-light text-ink">
              ¡Gracias por tu compra!
            </h1>
            <p className="text-sm text-ink-soft">
              Tu número de pedido es <b className="text-ink">{transferReceipt.orderNumber}</b>.
              Reservamos tus productos y aplicamos el {transferDiscountPct}% OFF por transferencia.
            </p>

            <div className="rounded-2xl border border-dashed border-lila bg-white p-5 text-left space-y-2.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-ink-soft">Total a transferir</span>
                <b className="text-lg text-ink">{formatMoney(transferReceipt.total)}</b>
              </div>
              {bank.holder && (
                <div className="flex justify-between items-center">
                  <span className="text-ink-soft">Titular</span>
                  <span className="text-ink">{bank.holder}</span>
                </div>
              )}
              {bank.bankName && (
                <div className="flex justify-between items-center">
                  <span className="text-ink-soft">Entidad</span>
                  <span className="text-ink">{bank.bankName}</span>
                </div>
              )}
              {bank.alias && (
                <div className="flex justify-between items-center gap-2 pt-1 border-t border-line">
                  <span className="text-ink-soft">Alias</span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(bank.alias, 'Alias')}
                    className="inline-flex items-center gap-1.5 font-medium text-lila-deep hover:underline"
                  >
                    {bank.alias} <Copy size={14} />
                  </button>
                </div>
              )}
              {bank.cbu && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-ink-soft">CBU / CVU</span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(bank.cbu, 'CBU/CVU')}
                    className="inline-flex items-center gap-1.5 font-medium text-lila-deep hover:underline"
                  >
                    {bank.cbu} <Copy size={14} />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {waDigits && (
                <a
                  href={`https://wa.me/${waDigits}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-main"
                >
                  Enviar comprobante por WhatsApp
                </a>
              )}
              <Link to="/" className="btn btn-out">
                Volver a la tienda
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Carrito vacío
  if (cart.length === 0) {
    return (
      <main className="sec">
        <div className="wrap text-center space-y-4">
          <div className="sec-head in" style={{ marginBottom: 20 }}>
            <h2>
              Tu bolsa está <em>vacía</em>
            </h2>
            <span className="garland lila" />
            <p>Agregá tus piezas favoritas para iniciar la compra.</p>
          </div>
          <Link to="/" className="btn btn-main">
            Explorar productos
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pb-20">
      <div className="wrap">
        <nav className="crumbs" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link> / Finalizar compra
        </nav>

        <div className="sec-head in" style={{ marginBottom: 34 }}>
          <h2>
            Finalizá tu <em>compra</em>
          </h2>
          <span className="garland" />
        </div>

        <form
          onSubmit={handleSubmitOrder}
          className="grid gap-8 lg:grid-cols-[1.25fr_0.9fr] items-start"
          noValidate
        >
          {/* Columna izquierda: formulario */}
          <div className="space-y-6">
            {/* 1. Datos de contacto */}
            <section className="rounded-[24px] border border-line bg-white p-6 space-y-4">
              <span className="eyebrow">1 · Datos de contacto</span>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="eyebrow block mb-1.5" htmlFor="ck-name">
                    Nombre y apellido *
                  </label>
                  <input
                    id="ck-name"
                    required
                    value={customer.name}
                    onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                    placeholder="Ej: Sofía González"
                    className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="ck-email">
                    Correo electrónico *
                  </label>
                  <input
                    id="ck-email"
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                    placeholder="tu@correo.com"
                    className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="ck-phone">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    id="ck-phone"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                    placeholder="Ej: 261 555 1234"
                    className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="ck-dni">
                    DNI (para correo / retiro)
                  </label>
                  <input
                    id="ck-dni"
                    inputMode="numeric"
                    value={customer.dni}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, dni: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                    }
                    placeholder="Sin puntos"
                    className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
              </div>
            </section>

            {/* 2. Envío */}
            <section className="rounded-[24px] border border-line bg-white p-6 space-y-4">
              <span className="eyebrow inline-flex items-center gap-1.5">
                <Truck size={13} /> 2 · Entrega y envío
              </span>

              <div className="flex gap-2">
                <input
                  value={shipping.postalCode}
                  onChange={(e) =>
                    setShipping((s) => ({
                      ...s,
                      postalCode: e.target.value.replace(/\D/g, '').slice(0, 4),
                    }))
                  }
                  placeholder="Código postal (4 dígitos)"
                  inputMode="numeric"
                  maxLength={4}
                  aria-label="Código postal"
                  className="flex-1 rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                />
                <button
                  type="button"
                  onClick={handleQuoteShipping}
                  disabled={loadingQuotes}
                  className="btn btn-out"
                  style={{ padding: '10px 18px' }}
                >
                  {loadingQuotes ? 'Calculando…' : 'Ver envíos'}
                </button>
              </div>

              {shippingOptions.length > 0 && (
                <div className="space-y-2.5">
                  {shippingOptions.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                        shipping.optionId === opt.id
                          ? 'border-lila bg-lila-soft/35'
                          : 'border-line hover:border-ink/40'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shippingOption"
                          checked={shipping.optionId === opt.id}
                          onChange={() => setShipping((s) => ({ ...s, optionId: opt.id }))}
                        />
                        <div>
                          <p className="text-sm font-medium text-ink">{opt.label}</p>
                          {opt.estimatedDays && (
                            <p className="text-xs text-ink-soft">{opt.estimatedDays}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-medium">
                        {opt.free ? (
                          <span className="text-salvia-deep">Gratis</span>
                        ) : (
                          formatMoney(opt.cost)
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              )}

              {selectedOption && selectedOption.serviceType !== 'retiro' && (
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  <div className="sm:col-span-2">
                    <label className="eyebrow block mb-1.5" htmlFor="ck-street">
                      Dirección (calle, altura, piso/depto) *
                    </label>
                    <input
                      id="ck-street"
                      required
                      value={shipping.street}
                      onChange={(e) => setShipping((s) => ({ ...s, street: e.target.value }))}
                      placeholder="Ej: San Martín 1234, Piso 2 B"
                      className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="ck-city">
                      Localidad *
                    </label>
                    <input
                      id="ck-city"
                      required
                      value={shipping.city}
                      onChange={(e) => setShipping((s) => ({ ...s, city: e.target.value }))}
                      placeholder="Ej: Godoy Cruz"
                      className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="ck-prov">
                      Provincia
                    </label>
                    <input
                      id="ck-prov"
                      value={shipping.province}
                      onChange={(e) => setShipping((s) => ({ ...s, province: e.target.value }))}
                      className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="eyebrow block mb-1.5" htmlFor="ck-notes">
                      Referencias (opcional)
                    </label>
                    <input
                      id="ck-notes"
                      value={shipping.notes}
                      onChange={(e) => setShipping((s) => ({ ...s, notes: e.target.value }))}
                      placeholder="Ej: timbre rojo, horario preferido"
                      className="w-full rounded-full border border-line bg-crema/35 px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* 3. Medio de pago */}
            <section className="rounded-[24px] border border-line bg-white p-6 space-y-3">
              <span className="eyebrow">3 · Medio de pago</span>

              <label
                className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'mercadopago'
                    ? 'border-lila bg-lila-soft/35'
                    : 'border-line hover:border-ink/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'mercadopago'}
                  onChange={() => setPaymentMethod('mercadopago')}
                  className="mt-1"
                />
                <CreditCard size={18} className="mt-0.5 text-lila-deep shrink-0" />
                <div>
                  <p className="text-sm font-medium text-ink">
                    Mercado Pago (Tarjetas, débito y dinero en cuenta)
                  </p>
                  <p className="text-xs text-ink-soft mt-0.5">
                    Hasta {installments} cuotas sin interés de{' '}
                    {formatMoney(estimatedTotal / installments)}. Pago protegido.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === 'transfer'
                    ? 'border-salvia bg-salvia-soft/45'
                    : 'border-line hover:border-ink/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'transfer'}
                  onChange={() => setPaymentMethod('transfer')}
                  className="mt-1"
                />
                <Landmark size={18} className="mt-0.5 text-salvia-deep shrink-0" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-ink">Transferencia bancaria</p>
                    <span className="rounded-full bg-salvia text-white px-2.5 py-0.5 text-[11px]">
                      {transferDiscountPct}% OFF
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft mt-0.5">
                    Al confirmar te mostramos el Alias/CBU y el botón para enviarnos el comprobante.
                  </p>
                </div>
              </label>
            </section>
          </div>

          {/* Columna derecha: resumen */}
          <aside className="rounded-[26px] border border-line bg-crema/80 p-6 space-y-5 lg:sticky lg:top-28">
            <h2 className="text-lg font-normal text-ink">Resumen de tu compra</h2>

            <div className="divide-y divide-line max-h-64 overflow-y-auto pr-1">
              {cart.map((line) => (
                <div key={line.key} className="py-3 flex items-center gap-3 text-sm">
                  <div
                    className="h-14 w-12 rounded-xl grid place-items-center overflow-hidden shrink-0"
                    style={{ backgroundColor: line.bg }}
                  >
                    {line.image ? (
                      <img src={line.image} alt={line.name} className="h-full w-full object-cover" />
                    ) : (
                      <ProductArt type={line.art} accent={line.acc} className="w-8 h-8" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-ink truncate">{line.name}</p>
                    <p className="text-xs text-ink-soft">
                      {line.qty}× {[line.color, line.size].filter(Boolean).join(' · ') || line.cat}
                    </p>
                  </div>
                  <span className="font-medium text-ink shrink-0">
                    {formatMoney(line.price * line.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Cupón */}
            <div className="pt-2 border-t border-line">
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-full bg-lila-soft px-4 py-2 text-xs text-lila-deep">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Tag size={13} /> {appliedCoupon.code} (-{appliedCoupon.discountPct}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                    }}
                    className="underline"
                  >
                    Quitar
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Código de cupón"
                    aria-label="Código de cupón"
                    className="flex-1 rounded-full border border-line bg-white px-4 py-2 text-xs uppercase outline-none focus:border-lila"
                  />
                  <button
                    type="button"
                    disabled={checkingCoupon || !couponInput.trim()}
                    onClick={handleApplyCoupon}
                    className="btn btn-out"
                    style={{ padding: '8px 14px' }}
                  >
                    {checkingCoupon ? '…' : 'Aplicar'}
                  </button>
                </div>
              )}
            </div>

            {/* Totales */}
            <div className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-lila-deep">
                  <span>Cupón ({appliedCoupon.code})</span>
                  <span>− {formatMoney(couponDiscount)}</span>
                </div>
              )}
              {transferDiscount > 0 && (
                <div className="flex justify-between text-salvia-deep">
                  <span>Descuento transferencia ({transferDiscountPct}%)</span>
                  <span>− {formatMoney(transferDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <span>Envío</span>
                <span>
                  {!selectedOption
                    ? 'Ingresá tu CP'
                    : selectedOption.free
                      ? 'Gratis'
                      : formatMoney(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-lg font-medium text-ink">
                <span>Total</span>
                <span>{formatMoney(estimatedTotal)}</span>
              </div>
            </div>

            {formError && <p className="text-xs text-terra">{formError}</p>}

            <button type="submit" disabled={submitting} className="btn btn-main w-full">
              {submitting
                ? 'Procesando…'
                : paymentMethod === 'mercadopago'
                  ? 'Ir a Mercado Pago'
                  : 'Confirmar pedido por transferencia'}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-soft">
              <Lock size={12} /> Compra protegida · totales verificados en servidor
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
