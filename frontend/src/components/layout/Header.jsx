import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../../context/shopStore';
import { ASSETS } from '../../data/assets';
import { BagIcon, BurgerIcon, HeartIcon, SearchIcon } from '../common/Doodles';
import { ProductArt } from '../common/ProductArt';

export function Header({ products = [], onOpenMobileNav }) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, wishlistCount, openCart, openWishlist, cartBump, wishBump } = useShop();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 200);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) => p.name.toLowerCase().includes(q) || (p.cat || '').toLowerCase().includes(q)
        )
      : products.slice(0, 5);
    return list.slice(0, 8);
  }, [products, query]);

  const handleAnchorNav = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectProduct = (slug) => {
    setSearchOpen(false);
    setQuery('');
    navigate(`/producto/${slug}`);
  };

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="head-row">
        <button
          type="button"
          className="icon-btn burger"
          onClick={onOpenMobileNav}
          aria-label="Menú"
        >
          <BurgerIcon />
        </button>

        <nav className="head-left" aria-label="Navegación principal">
          <a href="#categorias" onClick={(e) => handleAnchorNav(e, 'categorias')}>
            Categorías
          </a>
          <a href="#mundo" onClick={(e) => handleAnchorNav(e, 'mundo')}>
            Conocenos
          </a>
          <Link to="/cambios">Cambios</Link>
        </nav>

        <Link
          to="/"
          className="logo"
          aria-label="Anette ma petite — inicio"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <img src={ASSETS.brand.logo} alt="Anette ma petite" />
        </Link>

        <div className="head-right">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar"
            aria-expanded={searchOpen}
          >
            <SearchIcon />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={openWishlist}
            aria-label={`Favoritos (${wishlistCount})`}
          >
            <HeartIcon />
            <span
              key={`wish-${wishBump}`}
              className={`badge ${wishBump > 0 ? 'badge-pop' : ''}`}
              style={{ backgroundColor: 'var(--lila)' }}
            >
              {wishlistCount}
            </span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={openCart}
            aria-label={`Bolsa (${cartCount})`}
          >
            <BagIcon />
            <span
              key={`cart-${cartBump}`}
              className={`badge ${cartBump > 0 ? 'badge-pop' : ''}`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      <div className={`search-panel ${searchOpen ? 'open' : ''}`}>
        <div className="search-inner">
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="¿Qué estás buscando? Body, gorrito, osito…"
            autoComplete="off"
          />
          <div className="search-results">
            {searchResults.length > 0 ? (
              searchResults.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProduct(p.slug)}
                >
                  <span className="mini tex" style={{ backgroundColor: p.bg }}>
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ProductArt type={p.art} accent={p.acc} />
                    )}
                  </span>
                  {p.name}
                </button>
              ))
            ) : (
              <span style={{ color: 'var(--ink-soft)', fontSize: '14px' }}>
                {products.length === 0
                  ? 'Por el momento no hay productos disponibles ♡'
                  : `Sin resultados para “${query.trim()}” ♡`}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
