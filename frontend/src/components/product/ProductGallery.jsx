import { useEffect, useMemo, useState } from 'react';
import { PALETTE } from '../../data/assets';
import { ProductArt } from '../common/ProductArt';

export function ProductGallery({ product, activeColorHex }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setZoomed(false);
  }, [product?.id]);

  const hasPhotos = Array.isArray(product?.images) && product.images.length > 0;

  const fallbackViews = useMemo(() => {
    const primaryAccent = activeColorHex || product?.acc || PALETTE.lila;
    return [
      { bg: product?.bg || PALETTE.crema, acc: primaryAccent },
      { bg: PALETTE.fondo, acc: primaryAccent },
      { bg: PALETTE.crema, acc: PALETTE.salvia },
      { bg: PALETTE.lilaSoft, acc: PALETTE.terra },
    ];
  }, [activeColorHex, product?.acc, product?.bg]);

  const totalViews = hasPhotos ? product.images.length : fallbackViews.length;
  const safeIdx = Math.min(activeIdx, totalViews - 1);
  const currentFallback = fallbackViews[safeIdx] || fallbackViews[0];

  return (
    <div className="gallery">
      <div className="thumbs">
        {hasPhotos
          ? product.images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                className={idx === safeIdx ? 'on' : ''}
                aria-label={`Ver foto ${idx + 1}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setZoomed(false);
                }}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))
          : fallbackViews.map((view, idx) => (
              <button
                key={idx}
                type="button"
                className={`tex ${idx === safeIdx ? 'on' : ''}`}
                style={{ backgroundColor: view.bg }}
                aria-label={`Vista ${idx + 1}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setZoomed(false);
                }}
              >
                <ProductArt type={product.art} accent={view.acc} />
              </button>
            ))}
      </div>

      <div
        className={`main-img tex ${zoomed ? 'zoom' : ''}`}
        style={{ backgroundColor: hasPhotos ? PALETTE.crema : currentFallback.bg }}
        onClick={() => setZoomed((z) => !z)}
        role="button"
        tabIndex={0}
        aria-label={zoomed ? 'Reducir zoom de imagen' : 'Ampliar imagen'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomed((z) => !z);
          }
        }}
      >
        {hasPhotos ? (
          <img
            src={product.images[safeIdx]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <ProductArt type={product.art} accent={currentFallback.acc} />
        )}
      </div>
    </div>
  );
}
