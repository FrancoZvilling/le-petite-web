import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export function MobileNav({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleAnchor = (e, sectionId) => {
    e.preventDefault();
    onClose();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <div
        className={`scrim ${isOpen ? 'on' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />
      <nav
        className={`mobile-nav ${isOpen ? 'on' : ''}`}
        aria-label="Menú móvil"
        aria-hidden={!isOpen}
      >
        <a href="#categorias" onClick={(e) => handleAnchor(e, 'categorias')}>
          Categorías
        </a>
        <a href="#mundo" onClick={(e) => handleAnchor(e, 'mundo')}>
          Conocenos
        </a>
        <Link to="/cambios" onClick={onClose}>
          Política de cambios
        </Link>
        <a href="#esenciales" onClick={(e) => handleAnchor(e, 'esenciales')}>
          Esenciales
        </a>
      </nav>
    </>
  );
}
