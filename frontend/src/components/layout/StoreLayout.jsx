import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useCatalog } from '../../context/catalogStore';
import { subscribeNewsletter } from '../../services/catalogService';
import { AiChatWidget } from '../ai/AiChatWidget';
import { CartDrawer } from '../cart/CartDrawer';
import { WishlistDrawer } from '../cart/WishlistDrawer';
import { WatercolorFilter } from '../common/Doodles';
import { HeartsCursor } from '../common/HeartsCursor';
import { NewsletterPopup } from '../common/NewsletterPopup';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileNav } from './MobileNav';

export function StoreLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { categories, products, storeConfig } = useCatalog();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return (
    <>
      <WatercolorFilter />
      <HeartsCursor />
      <AnnouncementBar messages={storeConfig.announcementMessages} />
      <Header products={products} onOpenMobileNav={() => setMobileNavOpen(true)} />
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <Outlet />
      <Footer categories={categories} storeConfig={storeConfig} />
      <CartDrawer />
      <WishlistDrawer />
      <NewsletterPopup onSubscribe={subscribeNewsletter} />
      <AiChatWidget />
    </>
  );
}
