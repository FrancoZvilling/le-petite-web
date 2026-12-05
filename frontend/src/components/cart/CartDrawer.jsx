import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/shopStore';
import { ASSETS } from '../../data/assets';
import { formatMoney } from '../../utils/format';
import { CloseIcon } from '../common/Doodles';
import { ProductArt } from '../common/ProductArt';

export function CartDrawer() {
  const {
    cart,
    subtotal,
    freeShippingThreshold,
    transferDiscountPct,
    cartOpen,
    closeCart,
    updateQty,
    removeFromCart,
  } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, closeCart]);

  const hasFreeShipOffer = freeShippingThreshold > 0;
  const remainingForFreeShip = hasFreeShipOffer
    ? Math.max(0, freeShippingThreshold - subtotal)
    : 0;
  const progressPct = hasFreeShipOffer
    ? Math.min(100, (subtotal / freeShippingThreshold) * 100)
    : 0;
  const transferTotal = subtotal * (1 - transferDiscountPct / 100);

  const handleBrowseProducts = () => {
    closeCart();
    navigate('/#esenciales');
    window.setTimeout(() => {
      document.getElementById('esenciales')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <>
      <div
        className={`scrim ${cartOpen ? 'on' : ''}`}
        onClick={closeCart}
        aria-hidden={!cartOpen}
      />

      <aside
        className={`drawer ${cartOpen ? 'on' : ''}`}
        aria-label="Tu bolsa"
        aria-hidden={!cartOpen}
      >
        <div className="drawer-head">
          <h3>Tu bolsa</h3>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="empty">
              <img src={ASSETS.critters.emptyCart} alt="" aria-hidden="true" />
              <p>
                Tu bolsa está vacía.
                <br />
                ¡Hay cositas lindas esperándote!
              </p>
            </div>
          ) : (
            cart.map((line) => {
              const variantLabel = [line.color, line.size].filter(Boolean).join(' · ') || line.cat;
              return (
                <div className="line" key={line.key}>
                  <Link
                    to={`/producto/${line.slug}`}
                    onClick={closeCart}
                    className="thumb tex"
                    style={{ backgroundColor: line.bg }}
                  >
                    {line.image ? (
                      <img src={line.image} alt={line.name} className="w-full h-full object-cover" />
                    ) : (
                      <ProductArt type={line.art} accent={line.acc} />
                    )}
                  </Link>

                  <div>
                    <Link to={`/producto/${line.slug}`} onClick={closeCart}>
                      <h4>{line.name}</h4>
                    </Link>
                    <small>{variantLabel}</small>
                    <br />
                    <div className="qty">
                      <button
                        type="button"
                        aria-label="Restar unidad"
                        onClick={() => updateQty(line.key, -1)}
                      >
                        −
                      </button>
                      <span>{line.qty}</span>
                      <button
                        type="button"
                        aria-label="Sumar unidad"
                        onClick={() => updateQty(line.key, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>
                      {formatMoney(line.price * line.qty)}
                    </div>
                    <button
                      type="button"
                      className="rm"
                      onClick={() => removeFromCart(line.key)}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="drawer-foot">
          {cart.length === 0 ? (
            <button type="button" className="btn btn-main" onClick={handleBrowseProducts}>
              Ver productos
            </button>
          ) : (
            <>
              {hasFreeShipOffer && (
                <div className="ship-bar">
                  {remainingForFreeShip > 0 ? (
                    <>
                      Te faltan <b>{formatMoney(remainingForFreeShip)}</b> para envío gratis
                    </>
                  ) : (
                    '¡Tenés envío gratis! ♡'
                  )}
                  <div className="bar">
                    <i style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              )}

              <div className="totals">
                <span>Subtotal</span>
                <b style={{ fontWeight: 500 }}>{formatMoney(subtotal)}</b>
              </div>
              <div className="totals-sub">
                {formatMoney(transferTotal)} pagando con transferencia ({transferDiscountPct}% off)
              </div>

              <button type="button" className="btn btn-main" onClick={handleCheckout}>
                Iniciar compra
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
