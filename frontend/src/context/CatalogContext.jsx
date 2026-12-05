import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_STORE_CONFIG,
  fetchActiveCategories,
  fetchActiveProducts,
  fetchStorePublicConfig,
  subscribeActiveCategories,
  subscribeActiveProducts,
  subscribeStorePublicConfig,
} from '../services/catalogService';
import { CatalogContext } from './catalogStore';

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [storeConfig, setStoreConfig] = useState(DEFAULT_STORE_CONFIG);
  const [catsLoaded, setCatsLoaded] = useState(false);
  const [prodsLoaded, setProdsLoaded] = useState(false);

  // Sincronización en tiempo real con Firestore (sin datos de ejemplo ni caché vieja)
  useEffect(() => {
    const unsubCats = subscribeActiveCategories(
      (list) => {
        setCategories(list);
        setCatsLoaded(true);
      },
      () => {
        setCategories([]);
        setCatsLoaded(true);
      }
    );

    const unsubProds = subscribeActiveProducts(
      (list) => {
        setProducts(list);
        setProdsLoaded(true);
      },
      () => {
        setProducts([]);
        setProdsLoaded(true);
      }
    );

    const unsubConfig = subscribeStorePublicConfig(
      (cfg) => setStoreConfig(cfg),
      () => setStoreConfig(DEFAULT_STORE_CONFIG)
    );

    return () => {
      unsubCats();
      unsubProds();
      unsubConfig();
    };
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [remoteCats, remoteProds, remoteConfig] = await Promise.all([
        fetchActiveCategories(),
        fetchActiveProducts(),
        fetchStorePublicConfig(),
      ]);
      setCategories(remoteCats);
      setProducts(remoteProds);
      setStoreConfig(remoteConfig);
    } catch {
      // Mantiene el estado actual ante errores transitorios de red
    } finally {
      setCatsLoaded(true);
      setProdsLoaded(true);
    }
  }, []);

  const loading = !catsLoaded || !prodsLoaded;

  const essentialProducts = useMemo(() => {
    if (products.length === 0) return [];
    const marked = products.filter((p) => p.isEssential);
    return marked.length > 0 ? marked : products.slice(0, 8);
  }, [products]);

  const featuredProducts = useMemo(() => {
    if (products.length === 0) return [];
    const marked = products.filter((p) => p.isFeatured);
    return marked.length > 0 ? marked : products.slice(0, 6);
  }, [products]);

  const value = useMemo(
    () => ({
      categories,
      products,
      essentialProducts,
      featuredProducts,
      storeConfig,
      loading,
      refreshCatalog,
    }),
    [
      categories,
      products,
      essentialProducts,
      featuredProducts,
      storeConfig,
      loading,
      refreshCatalog,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
