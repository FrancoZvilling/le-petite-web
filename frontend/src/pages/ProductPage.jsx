import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckIcon, HeartIcon, WhatsAppIcon } from '../components/common/Doodles';
import { ProductAccordion } from '../components/product/ProductAccordion';
import { ProductCard } from '../components/product/ProductCard';
import { ProductCombo } from '../components/product/ProductCombo';
import { ProductGallery } from '../components/product/ProductGallery';
import { ProductReviews } from '../components/product/ProductReviews';
import { ShippingCalculator } from '../components/product/ShippingCalculator';
import { useCatalog } from '../context/catalogStore';
import { useShop } from '../context/shopStore';
import { useToast } from '../context/toastStore';
import { useReveal } from '../hooks/useReveal';
import { createStockAlert } from '../services/catalogService';
import { formatMoney } from '../utils/format';

const DEFAULT_COLORS = [
  { name: 'Crudo', hex: '#EFE6D8', isDefault: true },
  { name: 'Lila', hex: '#B79AB3' },
  { name: 'Salvia', hex: '#A1AB88' },
  { name: 'Terracota', hex: '#C48A6D' },
];

const DEFAULT_SIZES = [
  { label: '0-3M', inStock: true },
  { label: '3-6M', inStock: true },
  { label: '6-9M', inStock: true },
  { label: '9-12M', inStock: true },
  { label: '12-18M', inStock: false },
];

const GUARANTEES = [
  'Envíos a todo el país',
  'Cambios sin cargo dentro de los 30 días',
  'Botón de arrepentimiento: 10 días corridos',
  'Compra protegida · sitio con certificado SSL',
];

export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { products, storeConfig, loading } = useCatalog();
  const {
    addToCart,
    openCart,
    isWished,
    toggleWish,
    freeShippingThreshold,
    transferDiscountPct,
  } = useShop();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || String(p.id) === slug) || null,
    [products, slug]
  );

  // Si el producto de Firestore define variantes propias, derivamos colores y talles dinámicamente
  const colorOptions = useMemo(() => {
    if (!product?.variants?.length) return DEFAULT_COLORS;
    const map = new Map();
    product.variants.forEach((v) => {
      if (v.color && !map.has(v.color)) {
        map.set(v.color, { name: v.color, hex: v.colorHex || '#EFE6D8', isDefault: false });
      }
    });
    const list = [...map.values()];
    return list.length > 0 ? list : DEFAULT_COLORS;
  }, [product]);

  const sizeOptions = useMemo(() => {
    if (!product?.variants?.length) return DEFAULT_SIZES;
    const map = new Map();
    product.variants.forEach((v) => {
      if (!v.size) return;
      const existing = map.get(v.size);
      const hasStock = Number(v.stock) > 0;
      map.set(v.size, {
        label: v.size,
        inStock: existing ? existing.inStock || hasStock : hasStock,
      });
    });
    const list = [...map.values()];
    return list.length > 0 ? list : DEFAULT_SIZES;
  }, [product]);

  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [showStockAlert, setShowStockAlert] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [sendingAlert, setSendingAlert] = useState(false);
  const sizesRef = useRef(null);

  useReveal([product?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSelectedColor(colorOptions[0]);
    const availableSizes = sizeOptions.filter((s) => s.inStock);
    // Si el producto tiene un único talle disponible (ej. "Único" o "260 ml"), lo preselecciona automáticamente
    setSelectedSize(availableSizes.length === 1 ? availableSizes[0].label : '');
    setQty(1);
    setShowStockAlert(false);
    setAlertEmail('');
  }, [slug, colorOptions, sizeOptions]);

  const comboItems = useMemo(() => {
    if (products.length < 2) return [];
    if (storeConfig.activeComboIds?.length) {
      const fromConfig = storeConfig.activeComboIds
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .filter(Boolean);
      if (fromConfig.length >= 2) return fromConfig.slice(0, 3);
    }
    return products.slice(0, 3);
  }, [products, storeConfig.activeComboIds]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id);
    const sameCat = others.filter((p) => p.cat === product.cat);
    const rest = others.filter((p) => p.cat !== product.cat);
    return [...sameCat, ...rest].slice(0, 4);
  }, [product, products]);

  if (loading && !product) {
    return (
      <main className="sec">
        <div className="wrap text-center py-12">
          <p className="text-ink-soft text-sm tracking-wide">Cargando producto…</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="sec">
        <div className="wrap text-center">
          <div className="sec-head in">
            <h2>
              Producto <em>no encontrado</em>
            </h2>
            <span className="garland lila" />
            <p>Puede que haya cambiado de colección o que el enlace no esté vigente.</p>
          </div>
          <Link to="/" className="btn btn-main">
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  const discountPct =
    product.old && product.old > product.price
      ? Math.round((1 - product.price / product.old) * 100)
      : 0;
  const transferPrice = product.price * (1 - transferDiscountPct / 100);
  const wished = isWished(product.id, product.slug);
  const outOfStockSize = sizeOptions.find((s) => !s.inStock);
  const installments = storeConfig.installmentsCount || 3;

  const ensureSizeSelected = () => {
    if (selectedSize) return true;
    showToast('Elegí un talle ♡');
    sizesRef.current?.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 300 }
    );
    return false;
  };

  const handleAddToCart = () => {
    if (!ensureSizeSelected()) return;
    addToCart(product, qty, { size: selectedSize, color: selectedColor.name });
  };

  const handleBuyNow = () => {
    if (!ensureSizeSelected()) return;
    addToCart(product, qty, { size: selectedSize, color: selectedColor.name });
    openCart();
  };

  const handleAddCombo = (items, savings) => {
    items.forEach((item) => addToCart(item, 1, { silent: true }));
    showToast(`¡Combo agregado! Ahorraste ${formatMoney(savings)}`);
  };

  const handleStockAlertSubmit = async (e) => {
    e.preventDefault();
    const clean = alertEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      showToast('Ingresá un correo válido para avisarte ♡');
      return;
    }

    try {
      setSendingAlert(true);
      await createStockAlert({
        productId: product.id,
        variantSize: outOfStockSize?.label || '',
        variantColor: selectedColor.name,
        email: clean,
      });
      setShowStockAlert(false);
      setAlertEmail('');
      showToast('¡Listo! Te avisaremos apenas ingrese stock ♡');
    } catch {
      showToast('No pudimos registrar el aviso ahora. Intentá nuevamente.');
    } finally {
      setSendingAlert(false);
    }
  };

  return (
    <main>
      <div className="wrap">
        <nav className="crumbs" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link> /{' '}
          <a
            href="#esenciales"
            onClick={(e) => {
              e.preventDefault();
              navigate(`/?categoria=${encodeURIComponent(product.cat)}#esenciales`);
            }}
          >
            {product.cat}
          </a>{' '}
          / {product.name}
        </nav>

        <div className="pdp-grid">
          <ProductGallery
            product={product}
            activeColorHex={selectedColor.isDefault ? product.acc : selectedColor.hex}
          />

          <div className="pdp-info">
            <h1>{product.name}</h1>

            <div className="stars">
              <i>★★★★★</i> {String(product.ratingAvg ?? 4.8).replace('.', ',')} ·{' '}
              <a href="#reviews" style={{ textDecoration: 'underline' }}>
                {product.ratingCount ?? 18} opiniones
              </a>
            </div>

            <div className="pdp-price">
              {formatMoney(product.price)}
              {product.old && product.old > product.price && (
                <>
                  <s>{formatMoney(product.old)}</s>
                  <span className="tag">-{discountPct}%</span>
                </>
              )}
            </div>

            <div className="pdp-sub">
              {installments} cuotas sin interés de {formatMoney(product.price / installments)} ·{' '}
              <button
                type="button"
                style={{ textDecoration: 'underline' }}
                onClick={() =>
                  showToast('Aceptamos VISA, Mastercard, AMEX, Mercado Pago y transferencia ♡')
                }
              >
                ver medios de pago
              </button>
            </div>

            <div className="pdp-sub">
              <b>{formatMoney(transferPrice)}</b> pagando con transferencia ({transferDiscountPct}%
              off)
            </div>

            <div className="opt">
              <div className="opt-label">
                <span>
                  Color: <b style={{ fontWeight: 500 }}>{selectedColor.name}</b>
                </span>
              </div>
              <div className="swatches">
                {colorOptions.map((col) => (
                  <button
                    key={col.name}
                    type="button"
                    style={{ backgroundColor: col.hex }}
                    className={selectedColor.name === col.name ? 'on' : ''}
                    title={col.name}
                    aria-label={`Color ${col.name}`}
                    onClick={() => setSelectedColor(col)}
                  />
                ))}
              </div>
            </div>

            <div className="opt">
              <div className="opt-label">
                <span>Talle</span>
                <Link to="/guia-de-talles">Guía de talles</Link>
              </div>
              <div className="sizes" ref={sizesRef}>
                {sizeOptions.map((sz) => (
                  <button
                    key={sz.label}
                    type="button"
                    className={`${!sz.inStock ? 'out' : ''} ${selectedSize === sz.label ? 'on' : ''}`.trim()}
                    onClick={() => {
                      if (!sz.inStock) {
                        setShowStockAlert(true);
                        showToast('Ese talle está agotado, te avisamos cuando vuelva ♡');
                        return;
                      }
                      setSelectedSize(sz.label);
                    }}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>

              {outOfStockSize && (
                <div className="notify">
                  Talle {outOfStockSize.label} sin stock ·{' '}
                  <button type="button" onClick={() => setShowStockAlert((v) => !v)}>
                    avisame cuando vuelva
                  </button>
                </div>
              )}

              {showStockAlert && (
                <form
                  onSubmit={handleStockAlertSubmit}
                  className="mt-3 flex gap-2 items-center"
                  noValidate
                >
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    aria-label="Correo para aviso de stock"
                    className="flex-1 rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-lila"
                  />
                  <button
                    type="submit"
                    disabled={sendingAlert}
                    className="btn btn-out"
                    style={{ padding: '10px 16px' }}
                  >
                    {sendingAlert ? 'Guardando…' : 'Avisarme'}
                  </button>
                </form>
              )}
            </div>

            <div className="buy-row">
              <div className="qty">
                <button
                  type="button"
                  aria-label="Disminuir cantidad"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  onClick={() => setQty((q) => q + 1)}
                >
                  +
                </button>
              </div>

              <button type="button" className="btn btn-main" onClick={handleAddToCart}>
                Agregar al carrito
              </button>
            </div>

            <button type="button" className="btn btn-out btn-full" onClick={handleBuyNow}>
              Comprar ahora
            </button>

            <div className="minor">
              <button type="button" onClick={() => toggleWish(product)}>
                <HeartIcon />
                <span>{wished ? 'Guardado ♡' : 'Guardar'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const waDigits = String(storeConfig.whatsappNumber || '').replace(/\D/g, '');
                  if (!waDigits) {
                    showToast('Configurá tu WhatsApp en /admin/configuracion para consultas directas ♡');
                    return;
                  }
                  const text = encodeURIComponent(
                    `Hola Anette ma petite! Quiero consultar por "${product.name}"${selectedSize ? ` (talle ${selectedSize})` : ''}.`
                  );
                  window.open(`https://wa.me/${waDigits}?text=${text}`, '_blank', 'noopener,noreferrer');
                }}
              >
                <WhatsAppIcon />
                Consultar por WhatsApp
              </button>
            </div>

            <ShippingCalculator productId={product.id} />

            <ul className="checks">
              {GUARANTEES.map((text) => (
                <li key={text}>
                  <CheckIcon />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ProductAccordion
          product={product}
          freeShippingThreshold={freeShippingThreshold}
          onOpenSizeGuide={() => navigate('/guia-de-talles')}
        />

        {comboItems.length >= 2 && (
          <ProductCombo items={comboItems} onAddCombo={handleAddCombo} />
        )}

        <ProductReviews />

        {relatedProducts.length > 0 && (
          <section className="sec">
            <div className="sec-head in">
              <h2>
                También te puede <em>gustar</em>
              </h2>
            </div>
            <div className="prod-grid">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  isWished={isWished(rel.id, rel.slug)}
                  onToggleWish={toggleWish}
                  onQuickAdd={(p) => addToCart(p, 1)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
