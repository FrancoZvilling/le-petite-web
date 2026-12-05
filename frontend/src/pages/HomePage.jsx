import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { BreatherSection } from '../components/home/BreatherSection';
import { CategoriesGrid } from '../components/home/CategoriesGrid';
import { EssentialsGrid } from '../components/home/EssentialsGrid';
import { FeaturedSlider } from '../components/home/FeaturedSlider';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { ParallaxBanner } from '../components/home/ParallaxBanner';
import { SocialNewsletterSection } from '../components/home/SocialNewsletterSection';
import { TrustStrip } from '../components/home/TrustStrip';
import { useCatalog } from '../context/catalogStore';
import { useShop } from '../context/shopStore';
import { useReveal } from '../hooks/useReveal';
import { subscribeNewsletter } from '../services/catalogService';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { categories, products, essentialProducts, featuredProducts, loading } = useCatalog();
  const { isWished, toggleWish, addToCart } = useShop();

  const activeCategory = searchParams.get('categoria') || 'Todos';

  useReveal([activeCategory, categories.length, products.length, loading]);

  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'Todos') return essentialProducts;
    return products.filter((p) => p.cat === activeCategory);
  }, [activeCategory, essentialProducts, products]);

  const handleSelectCategory = (cat) => {
    const next = !cat || cat === 'all' ? 'Todos' : cat;
    if (next === 'Todos') {
      setSearchParams({});
    } else {
      setSearchParams({ categoria: next });
    }
    window.setTimeout(() => {
      document.getElementById('esenciales')?.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  return (
    <main>
      <HeroCarousel onSelectCategory={handleSelectCategory} />
      <TrustStrip />
      <CategoriesGrid
        categories={categories}
        loading={loading}
        onSelectCategory={handleSelectCategory}
      />
      <EssentialsGrid
        products={filteredProducts}
        loading={loading}
        activeCategory={activeCategory}
        onClearCategory={() => setSearchParams({})}
        isWished={isWished}
        onToggleWish={toggleWish}
        onQuickAdd={(product) => addToCart(product, 1)}
      />
      <BreatherSection />
      <FeaturedSlider
        products={featuredProducts}
        loading={loading}
        isWished={isWished}
        onToggleWish={toggleWish}
        onQuickAdd={(product) => addToCart(product, 1)}
      />
      <ParallaxBanner onSelectCategory={handleSelectCategory} />
      <SocialNewsletterSection onSubscribe={subscribeNewsletter} />
    </main>
  );
}
