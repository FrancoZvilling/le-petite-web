import { useNavigate } from 'react-router-dom';
import { formatMoney } from '../../utils/format';
import { HeartIcon } from '../common/Doodles';
import { ProductArt } from '../common/ProductArt';

export function ProductCard({
  product,
  isWished = false,
  onToggleWish,
  onQuickAdd,
  installments = 3,
}) {
  const navigate = useNavigate();
  const discountPct =
    product.old && product.old > product.price
      ? Math.round((1 - product.price / product.old) * 100)
      : 0;

  const handleOpen = () => {
    navigate(`/producto/${product.slug}`);
  };

  return (
    <article
      className="card"
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
      tabIndex={0}
      role="link"
      aria-label={`Ver ${product.name}`}
    >
      <div className="card-media tex" style={{ backgroundColor: product.bg }}>
        {discountPct > 0 && <span className="tag">-{discountPct}%</span>}

        <button
          type="button"
          className={`wish ${isWished ? 'on' : ''}`}
          aria-label={isWished ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          aria-pressed={isWished}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWish?.(product);
          }}
        >
          <HeartIcon />
        </button>

        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="prod-photo"
          />
        ) : (
          <ProductArt type={product.art} accent={product.acc} />
        )}

        <button
          type="button"
          className="quick"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd?.(product);
          }}
        >
          Agregar rápido +
        </button>
      </div>

      <div className="card-info">
        <h3>{product.name}</h3>
        <div className="price">
          {formatMoney(product.price)}{' '}
          {product.old && product.old > product.price ? <s>{formatMoney(product.old)}</s> : null}
        </div>
        <div className="cuotas">
          {installments} cuotas sin interés de {formatMoney(product.price / installments)}
        </div>
      </div>
    </article>
  );
}
