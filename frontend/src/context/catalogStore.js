import { createContext, useContext } from 'react';

export const CatalogContext = createContext(null);

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog debe utilizarse dentro de CatalogProvider');
  }
  return ctx;
}
