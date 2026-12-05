import { useRef } from 'react';
import { ASSETS } from '../../data/assets';
import { ChevronLeftIcon, ChevronRightIcon } from '../common/Doodles';
import { EmptyCatalogNotice } from '../common/EmptyCatalogNotice';
import { ProductCard } from '../product/ProductCard';

export function FeaturedSlider({
  products,
  loading = false,
  isWished,
  onToggleWish,
  onQuickAdd,
}) {
  const railRef = useRef(null);

  const scrollRail = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    const firstCard = rail.querySelector('.card');
    const step = firstCard ? firstCard.offsetWidth + 22 : 300;
    rail.scrollBy({ left: step * direction, behavior: 'smooth' });
  };

  return (
    <section className="sec" style={{ paddingTop: 60 }}>
      <div className="wrap">
        <div className="sec-head reveal" style={{ '--hl': 'var(--terra-soft)' }}>
          <img
            className="critter c-head c-head-l"
            src={ASSETS.critters.featured}
            alt=""
            aria-hidden="true"
          />
          <h2>
            Destacados de la <em>temporada</em>
          </h2>
          <span className="hand-sub">selección de indumentaria infantil en fibras nobles</span>
          <span className="garland" />
        </div>

        {loading ? (
          <div className="prod-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[3/4] rounded-[26px] bg-crema/80 animate-pulse" />
                <div className="h-4 w-2/3 rounded-full bg-crema/80 animate-pulse" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="slider-wrap">
            <div className="rail" ref={railRef}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWished={isWished?.(product.id, product.slug)}
                  onToggleWish={onToggleWish}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>

            {products.length > 1 && (
              <div className="rail-ctrl">
                <button type="button" aria-label="Anterior" onClick={() => scrollRail(-1)}>
                  <ChevronLeftIcon />
                </button>
                <button type="button" aria-label="Siguiente" onClick={() => scrollRail(1)}>
                  <ChevronRightIcon />
                </button>
              </div>
            )}
          </div>
        ) : (
          <EmptyCatalogNotice
            compact
            eyebrow="Nueva colección"
            title="Muy pronto llegarán los destacados de temporada"
            description="Estamos seleccionando las próximas piezas en fibras nobles para sumarlas a esta vidriera ♡"
          />
        )}
      </div>
    </section>
  );
}
