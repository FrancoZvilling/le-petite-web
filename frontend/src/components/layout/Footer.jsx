import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/toastStore';
import { ASSETS } from '../../data/assets';
import { InstagramIcon, WhatsAppIcon } from '../common/Doodles';

export function Footer({ categories = [], storeConfig = {} }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const igHandle = String(storeConfig.instagramHandle || '@anettemapetite').replace(/^@/, '');
  const waDigits = String(storeConfig.whatsappNumber || '').replace(/\D/g, '');
  const legalPrefix = storeConfig.legalInfo || '© 2026 Anette ma petite · CUIT 00-00000000-0';

  const handleCategoryClick = (e, catName) => {
    e.preventDefault();
    navigate(`/?categoria=${encodeURIComponent(catName)}#esenciales`);
    if (location.pathname === '/') {
      window.setTimeout(() => {
        document.getElementById('esenciales')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    }
  };

  const handleAnchor = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleWhatsApp = (e) => {
    if (!waDigits) {
      e.preventDefault();
      showToast('Configurá tu número de WhatsApp desde /admin/configuracion ♡');
    }
  };

  return (
    <footer className="site-footer scallop-top">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <img className="wordmark" src={ASSETS.brand.wordmark} alt="Anette ma petite" />
            <p>Accesorios y prendas para cada etapa.</p>
            <div className="foot-social">
              <a
                href={`https://instagram.com/${encodeURIComponent(igHandle)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
              <a
                href={waDigits ? `https://wa.me/${waDigits}` : '#whatsapp'}
                target={waDigits ? '_blank' : undefined}
                rel={waDigits ? 'noopener noreferrer' : undefined}
                aria-label="WhatsApp"
                onClick={handleWhatsApp}
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          <div>
            <h4>TIENDA</h4>
            <ul>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a href="#esenciales" onClick={(e) => handleCategoryClick(e, cat.name)}>
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>AYUDA</h4>
            <ul>
              <li>
                <Link to="/preguntas-frecuentes">Preguntas frecuentes</Link>
              </li>
              <li>
                <Link to="/envios">Envíos y entregas</Link>
              </li>
              <li>
                <Link to="/cambios">Cambios y devoluciones</Link>
              </li>
              <li>
                <Link to="/guia-de-talles">Guía de talles</Link>
              </li>
              <li>
                <a href="#mundo" onClick={(e) => handleAnchor(e, 'mundo')}>
                  Conocenos
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4>MEDIOS DE PAGO</h4>
            <div className="pills">
              <span>VISA</span>
              <span>Mastercard</span>
              <span>AMEX</span>
              <span>Mercado Pago</span>
              <span>Transferencia</span>
            </div>
            <h4>MEDIOS DE ENVÍO</h4>
            <div className="pills">
              <span>Correo Argentino</span>
              <span>Andreani</span>
              <span>Retiro en local</span>
            </div>
          </div>
        </div>

        <div className="legal">
          <span>
            {legalPrefix} · Defensa de las y los consumidores. Para reclamos{' '}
            <a
              href="https://www.argentina.gob.ar/economia/comercio/defensadelconsumidor"
              target="_blank"
              rel="noopener noreferrer"
            >
              ingresá acá
            </a>
            .
          </span>
          <span>
            <Link to="/arrepentimiento">Botón de arrepentimiento</Link> · Data Fiscal
          </span>
        </div>
      </div>
    </footer>
  );
}
