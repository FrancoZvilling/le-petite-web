import { Fragment } from 'react';
import { formatMoney } from '../../utils/format';
import { ProductArt } from '../common/ProductArt';

export function ProductCombo({ items, onAddCombo }) {
  if (!items || items.length === 0) return null;

  const originalTotal = items.reduce((sum, p) => sum + p.price, 0);
  const discount = Math.round(originalTotal * 0.1);
  const comboPrice = originalTotal - discount;

  return (
    <div className="combo reveal">
      <div className="combo-items">
        {items.map((item, idx) => (
          <Fragment key={item.id}>
            {idx > 0 && <span className="plus">+</span>}
            <div className="ci tex" style={{ backgroundColor: item.bg }}>
              {item.images?.[0] ? (
                <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <ProductArt type={item.art} accent={item.acc} />
              )}
            </div>
          </Fragment>
        ))}
      </div>

      <div>
        <span className="eyebrow">Completá tu compra</span>
        <h3 style={{ marginTop: 8 }}>Body manga larga + Gorrito + Babero</h3>
        <p>El trío que más eligen para el ajuar.</p>
        <div className="tot">
          {formatMoney(comboPrice)}
          <s>{formatMoney(originalTotal)}</s>
        </div>
        <div className="save">Ahorrás {formatMoney(discount)} llevando los tres</div>
        <button
          type="button"
          className="btn btn-main"
          onClick={() => onAddCombo?.(items, discount)}
        >
          Agregar los {items.length} al carrito
        </button>
      </div>
    </div>
  );
}
