import { Link } from 'react-router-dom';
import { PALETTE } from '../../data/assets';
import { useToast } from '../../context/toastStore';

const TRUST_ITEMS = [
  {
    id: 'envios',
    lines: ['Envíos a todo', 'el país'],
    bg: PALETTE.salviaSoft,
    color: PALETTE.salvia,
    to: '/envios',
    icon: (
      <>
        <path className="dd" d="M3.5 8.3c3.6-.2 7.2-.1 10.7 0l.1 8.6H3.6z" />
        <path className="dd" d="M14.3 11h3.5l2.7 2.8v3.1h-6.2" />
        <circle className="dd" cx="7.2" cy="17.6" r="1.8" />
        <circle className="dd" cx="16.9" cy="17.6" r="1.8" />
        <path className="dd" d="M5.8 11.4c1.4-.1 2.7 0 4 0" />
      </>
    ),
  },
  {
    id: 'cuotas',
    lines: ['3 cuotas', 'sin interés'],
    bg: PALETTE.lilaSoft,
    color: PALETTE.lila,
    toastMsg: 'Pagá en 3 cuotas sin interés con tarjetas bancarias ♡',
    icon: (
      <>
        <rect className="dd" x="3.4" y="6" width="17.2" height="12.2" rx="2.4" />
        <path className="dd" d="M3.6 9.8c5.6-.2 11.2-.1 16.8 0" />
        <path className="dd" d="M6.4 14.7h3.3" />
        <path className="dd" d="M15 13.6c1.6-.6 2.4.6 1.2 1.4 1.4.6.6 2.2-1.3 1.6" />
      </>
    ),
  },
  {
    id: 'transferencia',
    lines: ['10% off con', 'transferencia'],
    bg: PALETTE.terraSoft,
    color: PALETTE.terra,
    toastMsg: '10% OFF abonando por transferencia bancaria ♡',
    icon: (
      <>
        <path className="dd" d="M11.6 3.8l7.9.2.3 8-8.4 8.3-7.9-7.9z" />
        <circle className="dd" cx="15.8" cy="8" r="1.1" />
        <path className="dd" d="M9.2 15.3l4-4.1" />
        <circle className="dd" cx="9.3" cy="11.3" r=".7" />
        <circle className="dd" cx="13.1" cy="15.1" r=".7" />
      </>
    ),
  },
  {
    id: 'contacto',
    lines: ['Contactanos'],
    bg: PALETTE.salviaSoft,
    color: PALETTE.salvia,
    toastMsg: 'Pronto habilitamos nuestro canal directo de WhatsApp y chat IA ♡',
    icon: (
      <>
        <path
          className="dd"
          d="M4.6 18.9l1.1-3.4C5 14.3 4.6 13.1 4.6 11.9c0-4 3.3-7.2 7.4-7.2s7.4 3.2 7.4 7.2-3.3 7.2-7.4 7.2c-1.4 0-2.6-.3-3.7-.9z"
        />
        <path
          className="dd"
          d="M12 14.6c-1.8-1.1-3.2-2.4-3.1-3.8.1-1.1 1.6-1.6 2.5-.7l.6.6.6-.6c.9-.9 2.4-.4 2.5.7.1 1.4-1.3 2.7-3.1 3.8z"
        />
      </>
    ),
  },
  {
    id: 'faq',
    lines: ['Preguntas', 'frecuentes'],
    bg: PALETTE.lilaSoft,
    color: PALETTE.lila,
    to: '/preguntas-frecuentes',
    icon: (
      <>
        <path
          className="dd"
          d="M12.1 4.3c4.2-.1 7.5 3.4 7.4 7.6-.1 4.1-3.5 7.4-7.6 7.3-4.1-.1-7.4-3.5-7.3-7.6.1-4 3.4-7.2 7.5-7.3z"
        />
        <path className="dd" d="M9.8 9.8c.2-1.5 1.4-2.3 2.6-2.2 1.4.1 2.4 1.2 2.1 2.5-.3 1.4-2.3 1.5-2.4 3.3" />
        <circle cx="12.1" cy="16" r=".8" fill="currentColor" />
      </>
    ),
  },
];

export function TrustStrip() {
  const { showToast } = useToast();

  return (
    <section className="trust">
      <div className="wrap trust-grid">
        {TRUST_ITEMS.map((item) => {
          const content = (
            <>
              <span
                className="trust-ico tex"
                style={{ backgroundColor: item.bg, color: item.color }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {item.icon}
                </svg>
              </span>
              <span>
                {item.lines.map((line, i) => (
                  <span key={line}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </span>
            </>
          );

          if (item.to) {
            return (
              <Link key={item.id} to={item.to} className="trust-item">
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              className="trust-item"
              onClick={() => showToast(item.toastMsg)}
            >
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
