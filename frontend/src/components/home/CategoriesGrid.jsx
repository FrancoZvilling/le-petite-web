import { SparkleIcon } from '../common/Doodles';
import { EmptyCatalogNotice } from '../common/EmptyCatalogNotice';

export function CategoriesGrid({ categories, loading = false, onSelectCategory }) {
  return (
    <section className="sec" id="categorias" style={{ paddingTop: 40 }}>
      <div className="wrap">
        <div className="sec-head reveal">
          <h2>
            Comprá por <em>categoría</em>
          </h2>
          <span className="garland" />
        </div>

        {loading ? (
          <div className="cat-grid">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[465/600] rounded-t-[200px] rounded-b-[26px] bg-crema/80 animate-pulse"
              />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="cat-grid">
            {categories.map((cat, idx) => (
              <a
                key={cat.id}
                href="#esenciales"
                className="cat reveal"
                style={{ transitionDelay: `${idx * 70}ms` }}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory?.(cat.name);
                }}
              >
                <img src={cat.img || cat.imageUrl} alt={cat.name} loading="lazy" />
                <span className="spark">
                  <SparkleIcon />
                </span>
              </a>
            ))}
          </div>
        ) : (
          <EmptyCatalogNotice
            compact
            eyebrow="Categorías"
            title="Todavía no hay categorías publicadas"
            description="Apenas sumemos categorías desde el panel, aparecerán automáticamente acá ♡"
          />
        )}
      </div>
    </section>
  );
}
