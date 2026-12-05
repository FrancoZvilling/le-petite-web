import { Link } from 'react-router-dom';

export function InfoPageLayout({
  crumb,
  titleLead,
  titleHighlight,
  subtitle,
  garlandVariant = '',
  highlightColor = 'var(--lila-soft)',
  children,
}) {
  return (
    <main className="pb-20">
      <div className="wrap">
        <nav className="crumbs" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link> / {crumb}
        </nav>

        <div className="sec-head in" style={{ '--hl': highlightColor, marginBottom: 38 }}>
          <h2>
            {titleLead} <em>{titleHighlight}</em>
          </h2>
          <span className={`garland ${garlandVariant}`.trim()} />
          {subtitle && <p>{subtitle}</p>}
        </div>

        <div className="mx-auto max-w-3xl">{children}</div>

        <div className="mt-14 text-center">
          <Link to="/" className="btn btn-out">
            Volver a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}
