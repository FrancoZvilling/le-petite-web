import { useEffect, useState } from 'react';
import { formatMoney } from '../../utils/format';

export function ProductAccordion({
  product,
  freeShippingThreshold = 60000,
  onOpenSizeGuide,
}) {
  const [openIndices, setOpenIndices] = useState(() => new Set([0]));

  useEffect(() => {
    setOpenIndices(new Set([0]));
  }, [product?.id]);

  const toggleIndex = (idx) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const specs = product?.specs || {
    material: 'Algodón orgánico 95% · elastano 5%',
    ageRange: '0 a 18 meses',
    care: 'Lavado a máquina en frío',
    origin: 'Industria argentina',
  };

  const items = [
    {
      title: 'Descripción',
      body: (
        <p>
          {product?.description ||
            'Pieza suave y respirable, pensada para el día a día del bebé. Costuras planas que no marcan la piel y broches a presión para cambios rápidos.'}
        </p>
      ),
    },
    {
      title: 'Ficha técnica',
      body: (
        <table className="spec">
          <tbody>
            <tr>
              <td>Material</td>
              <td>{specs.material}</td>
            </tr>
            <tr>
              <td>Edad sugerida</td>
              <td>{specs.ageRange}</td>
            </tr>
            <tr>
              <td>Cuidado</td>
              <td>{specs.care}</td>
            </tr>
            <tr>
              <td>Origen</td>
              <td>{specs.origin}</td>
            </tr>
            <tr>
              <td>Medidas</td>
              <td>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  style={{ textDecoration: 'underline', color: 'var(--ink)' }}
                >
                  Ver guía de talles
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      ),
    },
    {
      title: 'Composición y cuidados',
      body: (
        <p>
          {product?.careInstructions ||
            'Lavar del revés, en frío y con jabón neutro. No usar blanqueadores. Secar a la sombra.'}
        </p>
      ),
    },
    {
      title: 'Envíos y entregas',
      body: (
        <p>
          Despachamos en 24–48 h hábiles. Envío gratis desde {formatMoney(freeShippingThreshold)}.
        </p>
      ),
    },
    {
      title: 'Cambios y devoluciones',
      body: (
        <p>
          Cambios sin cargo dentro de los 30 días. Botón de arrepentimiento: 10 días corridos.
        </p>
      ),
    },
  ];

  return (
    <div className="acc">
      {items.map((item, idx) => {
        const isOpen = openIndices.has(idx);
        return (
          <div key={item.title} className={`acc-item ${isOpen ? 'open' : ''}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleIndex(idx)}
            >
              {item.title}
              <span className="pm">+</span>
            </button>
            <div className="acc-body">
              <div>{item.body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
