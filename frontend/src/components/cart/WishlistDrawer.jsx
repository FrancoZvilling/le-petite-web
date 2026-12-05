import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/shopStore';
import { useToast } from '../../context/toastStore';
import { ASSETS } from '../../data/assets';
import { formatMoney } from '../../utils/format';
import { CloseIcon } from '../common/Doodles';
import { ProductArt } from '../common/ProductArt';

export function WishlistDrawer() {
  const {
    wishlist,
    wishlistOpen,
    closeWishlist,
    removeFromWishlist,
    clearWishlist,
    addToCart,
    openCart,
  } = useShop();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!wishlistOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeWishlist();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wishlistOpen, closeWishlist]);

  const handleBrowse = () => {
    closeWishlist();
    navigate('/#esenciales');
    window.setTimeout(() => {
      document.getElementById('esenciales')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleMoveAllToCart = () => {
    wishlist.forEach((item) => addToCart(item, 1, { silent: true }));
    showToast(`${wishlist.length} favorito(s) agregado(s) a tu bolsa ♡`);
    openCart();
  };

  return (
    <>
      <div
        className={`scrim ${wishlistOpen ? 'on' : ''}`}
        onClick={closeWishlist}
        aria-hidden={!wishlistOpen}
      />

      <aside
        className={`drawer ${wishlistOpen ? 'on' : ''}`}
        aria-label="Tus favoritos"
        aria-hidden={!wishlistOpen}
      >
        <div className="drawer-head">
          <h3>Tus favoritos ({wishlist.length})</h3>
          <button type="button" className="icon-btn" onClick={closeWishlist} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-body">
          {wishlist.length === 0 ? (
            <div className="empty">
              <img src={ASSETS.critters.emptyCart} alt="" aria-hidden="true" />
              <p>
                Todavía no guardaste favoritos.
                <br />
                Tocá el ♡ en las piezas que más te gusten.
              </p>
            </div>
          ) : (
            wishlist.map((item) => (
              <div className="line" key={item.productId}>
                <Link
                  to={`/producto/${item.slug}`}
                  onClick={closeWishlist}
                  className="thumb tex"
                  style={{ backgroundColor: item.bg }}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <ProductArt type={item.art} accent={item.acc} />
                  )}
                </Link>

                <div>
                  <Link to={`/producto/${item.slug}`} onClick={closeWishlist}>
                    <h4>{item.name}</h4>
                  </Link>
                  <small>{item.cat}</small>
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => addToCart(item, 1)}
                      className="rounded-full bg-lila-soft px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-lila-deep hover:bg-lila hover:text-white transition-colors"
                    >
                      + Al carrito
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{formatMoney(item.price)}</div>
                  <button
                    type="button"
                    className="rm mt-1"
                    onClick={() => removeFromWishlist(item.productId)}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="drawer-foot">
          {wishlist.length === 0 ? (
            <button type="button" className="btn btn-main" onClick={handleBrowse}>
              Ver productos
            </button>
          ) : (
            <div className="space-y-2.5">
              <button type="button" className="btn btn-main" onClick={handleMoveAllToCart}>
                Agregar todos a la bolsa
              </button>
              <button
                type="button"
                onClick={clearWishlist}
                className="w-full text-center text-xs text-ink-soft underline underline-offset-4 hover:text-ink py-1"
              >
                Vaciar favoritos
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
