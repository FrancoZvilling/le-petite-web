import { useEffect, useState } from 'react';
import { useShop } from '../../context/shopStore';
import { requestShippingQuotes } from '../../services/shippingService';
import { formatMoney } from '../../utils/format';

export function ShippingCalculator({ productId }) {
  const { subtotal, freeShippingThreshold } = useShop();
  const [cp, setCp] = useState('');
  const [error, setError] = useState('');
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCp('');
    setError('');
    setQuotes([]);
  }, [productId]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    const clean = cp.trim();
    const cpNum = Number(clean);
    if (!/^\d{4}$/.test(clean) || cpNum < 1000 || cpNum > 9431) {
      setError('Ingresá un código postal argentino válido (entre 1000 y 9431).');
      setQuotes([]);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await requestShippingQuotes({
        postalCode: clean,
        subtotal,
        freeShippingThreshold,
      });
      setQuotes(data.options || []);
    } catch (err) {
      setError(err.message || 'No pudimos cotizar tu envío ahora.');
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ship-calc">
      <span className="eyebrow" style={{ color: 'var(--ink)' }}>
        Calculá tu envío
      </span>
      <form className="row" onSubmit={handleCalculate} noValidate>
        <input
          value={cp}
          onChange={(e) => setCp(e.target.value.replace(/\D/g, '').slice(0, 4))}
          placeholder="Código postal"
          inputMode="numeric"
          maxLength={4}
          aria-label="Código postal"
        />
        <button
          className="btn btn-out"
          type="submit"
          disabled={loading}
          style={{ padding: '12px 20px' }}
        >
          {loading ? 'Calculando…' : 'Calcular'}
        </button>
      </form>

      {(error || quotes.length > 0) && (
        <div className="ship-out">
          {error && <span style={{ color: 'var(--terra)' }}>{error}</span>}
          {quotes.map((q) => (
            <div key={q.id || q.label}>
              <span>
                {q.label}
                {q.estimatedDays && (
                  <small className="block text-[11px] text-ink-soft">{q.estimatedDays}</small>
                )}
              </span>
              {q.free ? (
                <b style={{ color: 'var(--salvia-deep)' }}>Gratis</b>
              ) : (
                <b>{formatMoney(q.cost)}</b>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
