import { ASSETS } from '../../data/assets';

// Cartel de catálogo vacío siguiendo la estética artesanal/vintage de Anette ma petite
export function EmptyCatalogNotice({
  eyebrow = 'Próximamente',
  title = 'Por el momento no hay productos disponibles',
  description = 'Estamos preparando con mucho cariño nuestra nueva selección de prendas, accesorios y juguetes para los más pequeños ♡',
  actionLabel = '',
  onAction,
  compact = false,
}) {
  return (
    <div
      className={`mx-auto max-w-xl rounded-[26px] border border-dashed border-brown/35 bg-crema/85 tex text-center ${
        compact ? 'px-6 py-8' : 'px-7 py-11 sm:px-12'
      }`}
    >
      <img
        src={ASSETS.critters.emptyCart}
        alt=""
        aria-hidden="true"
        className={`mx-auto w-auto opacity-90 ${compact ? 'h-16 mb-3' : 'h-24 mb-4'}`}
      />
      <span className="eyebrow block" style={{ color: 'var(--brown)' }}>
        {eyebrow}
      </span>
      <h3
        className={`mt-2 font-light text-ink ${
          compact ? 'text-xl' : 'text-2xl sm:text-[28px]'
        }`}
        style={{ letterSpacing: '-0.02em', lineHeight: 1.15 }}
      >
        {title}
      </h3>
      <span className="garland lila" />
      <p className="mt-4 text-sm text-ink-soft leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn btn-out mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
