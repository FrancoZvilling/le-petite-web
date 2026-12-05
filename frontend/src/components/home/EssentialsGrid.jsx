import { ASSETS } from '../../data/assets';
import { EmptyCatalogNotice } from '../common/EmptyCatalogNotice';
import { ProductCard } from '../product/ProductCard';

export function EssentialsGrid({
  products,
  loading = false,
  activeCategory,
  onClearCategory,
  isWished,
  onToggleWish,
  onQuickAdd,
}) {
  return (
    <section className="sec" id="esenciales" style={{ paddingTop: 30 }}>
      <div className="wrap">
        <div className="sec-head reveal" style={{ '--hl': 'var(--salvia-soft)' }}>
          <img
            className="critter c-head c-head-r"
            src={ASSETS.critters.essentials}
            alt=""
            aria-hidden="true"
          />
          <h2>
            Esenciales <em>primera infancia</em>
          </h2>
          <span className="garland lila" />
        </div>

        <div className="tabs">
          {activeCategory !== 'Todos' && (
            <button type="button" className="on" onClick={onClearCategory}>
              {activeCategory} &nbsp;×
            </button>
          )}
        </div>

        {loading ? (
          <div className="prod-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[3/4] rounded-[26px] bg-crema/80 animate-pulse" />
                <div className="h-4 w-3/4 rounded-full bg-crema/80 animate-pulse" />
                <div className="h-4 w-1/3 rounded-full bg-crema/80 animate-pulse" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="prod-grid">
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
        ) : activeCategory !== 'Todos' ? (
          <EmptyCatalogNotice
            eyebrow={activeCategory}
            title={`Sin productos en ${activeCategory} por el momento`}
            description="Pronto vamos a sumar nuevas piezas en esta categoría. Mientras tanto, podés explorar el resto de la tienda ♡"
            actionLabel="Ver todo el catálogo"
            onAction={onClearCategory}
          />
        ) : (
          <EmptyCatalogNotice
            eyebrow="Catálogo en actualización"
            title="Por el momento no hay productos disponibles"
            description="Estamos renovando nuestro catálogo con nuevas prendas, accesorios y juguetes para acompañar cada etapa. ¡Volvé pronto o suscribite al newsletter para enterarte primero ♡!"
          />
        )}
      </div>
    </section>
  );
}
