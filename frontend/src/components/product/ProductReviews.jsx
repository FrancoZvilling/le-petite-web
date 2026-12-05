import { useToast } from '../../context/toastStore';

const DEFAULT_REVIEWS = [
  {
    id: 'r1',
    stars: '★★★★★',
    who: 'Carolina M. · compra verificada · talle 3-6M',
    text: 'Suavísimo y el talle es exacto. Lo lavé varias veces y queda igual. Llegó súper bien empaquetado.',
  },
  {
    id: 'r2',
    stars: '★★★★☆',
    who: 'Julieta R. · compra verificada · talle 6-9M',
    text: 'Hermosa calidad. Le puse 4 porque tardó un día más de lo previsto, pero el producto es divino.',
  },
];

const RATING_BARS = [
  { star: 5, pct: 83, count: 15 },
  { star: 4, pct: 11, count: 2 },
  { star: 3, pct: 6, count: 1 },
  { star: 2, pct: 0, count: 0 },
  { star: 1, pct: 0, count: 0 },
];

export function ProductReviews({ reviews = DEFAULT_REVIEWS }) {
  const { showToast } = useToast();

  return (
    <div className="reviews" id="reviews">
      <div>
        <div className="score">4,8</div>
        <div className="stars">
          <i>★★★★★</i> 18 opiniones
        </div>

        <div className="bars">
          {RATING_BARS.map((bar) => (
            <div key={bar.star}>
              {bar.star} ★
              <i>
                <b style={{ width: `${bar.pct}%` }} />
              </i>
              {bar.count}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-out"
          onClick={() => showToast('Las opiniones se habilitan tras tu compra verificada ♡')}
        >
          Escribir opinión
        </button>
      </div>

      <div>
        {reviews.map((rev) => (
          <div className="rev" key={rev.id}>
            <div className="stars" style={{ margin: 0 }}>
              <i>{rev.stars}</i>
            </div>
            <div className="who">{rev.who}</div>
            <p>{rev.text}</p>
          </div>
        ))}

        <button
          type="button"
          style={{
            marginTop: 18,
            textDecoration: 'underline',
            textUnderlineOffset: 4,
            fontSize: 14,
          }}
          onClick={() => showToast('Mostrando opiniones destacadas ♡')}
        >
          Ver las 18 opiniones
        </button>
      </div>
    </div>
  );
}
