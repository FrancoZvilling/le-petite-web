import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShopContext } from './shopStore';
import { useToast } from './toastStore';

const CART_STORAGE_KEY = 'anette_cart_v1';
const WISH_STORAGE_KEY = 'anette_wish_v1';

function readStorageArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeWishEntry(entry) {
  if (!entry) return null;
  if (typeof entry === 'object' && entry.productId != null) {
    return {
      productId: String(entry.productId),
      slug: entry.slug || '',
      name: entry.name || 'Producto',
      price: Number(entry.price) || 0,
      cat: entry.cat || '',
      bg: entry.bg || '#F9F3ED',
      acc: entry.acc || '#B79AB3',
      art: entry.art || 'body',
      image: entry.image || '',
    };
  }
  return null;
}

export function ShopProvider({
  children,
  freeShippingThreshold = 60000,
  transferDiscountPct = 10,
}) {
  const { showToast } = useToast();

  const [cart, setCart] = useState(() =>
    readStorageArray(CART_STORAGE_KEY).filter(
      (item) => item && item.key && item.productId != null && Number(item.qty) > 0
    )
  );
  const [wishlist, setWishlist] = useState(() =>
    readStorageArray(WISH_STORAGE_KEY).map(normalizeWishEntry).filter(Boolean)
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartBump, setCartBump] = useState(0);
  const [wishBump, setWishBump] = useState(0);

  // Ref para leer estado actual sin depender de efectos secundarios dentro de updaters (React 19 StrictMode safe)
  const wishlistRef = useRef(wishlist);
  wishlistRef.current = wishlist;

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignora errores de cuota o modo privado
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignora errores de cuota o modo privado
    }
  }, [wishlist]);

  const openCart = useCallback(() => {
    setWishlistOpen(false);
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setCartOpen(false);
  }, []);

  const openWishlist = useCallback(() => {
    setCartOpen(false);
    setWishlistOpen(true);
  }, []);

  const closeWishlist = useCallback(() => {
    setWishlistOpen(false);
  }, []);

  const addToCart = useCallback(
    (product, qty = 1, opts = {}) => {
      if (!product) return;
      const productId = String(product.productId ?? product.id);
      const safeQty = Math.max(1, Number(qty) || 1);
      const size = opts.size || '';
      const color = opts.color || '';
      const key = `${productId}|${size}|${color}`;

      setCart((prev) => {
        const idx = prev.findIndex((line) => line.key === key);
        if (idx >= 0) {
          return prev.map((line, i) =>
            i === idx ? { ...line, qty: line.qty + safeQty, price: product.price } : line
          );
        }
        return [
          ...prev,
          {
            key,
            productId,
            slug: product.slug,
            name: product.name,
            price: product.price,
            cat: product.cat || product.categoryName || '',
            bg: product.bg || product.bgColor || '#F9F3ED',
            acc: product.acc || product.accentColor || '#B79AB3',
            art: product.art || product.fallbackArt || 'body',
            image: product.image || product.images?.[0] || '',
            qty: safeQty,
            size,
            color,
          },
        ];
      });

      setCartBump((n) => n + 1);
      if (!opts.silent) {
        showToast(`${product.name} agregado a tu bolsa`);
      }
    },
    [showToast]
  );

  const updateQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((line) => (line.key === key ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWish = useCallback(
    (product) => {
      if (!product) return;
      const id = String(product.productId ?? product.id);
      const slug = product.slug || '';
      const matches = (item) =>
        String(item.productId) === id || (slug && item.slug && item.slug === slug);
      const exists = wishlistRef.current.some(matches);

      if (exists) {
        setWishlist((prev) => prev.filter((item) => !matches(item)));
        setWishBump((n) => n + 1);
        showToast('Quitado de favoritos');
      } else {
        const snapshot = {
          productId: id,
          slug,
          name: product.name || 'Producto',
          price: Number(product.price) || 0,
          cat: product.cat || product.categoryName || '',
          bg: product.bg || product.bgColor || '#F9F3ED',
          acc: product.acc || product.accentColor || '#B79AB3',
          art: product.art || product.fallbackArt || 'body',
          image: product.image || product.images?.[0] || '',
        };
        setWishlist((prev) => {
          if (prev.some(matches)) return prev;
          return [...prev, snapshot];
        });
        setWishBump((n) => n + 1);
        showToast('Guardado en favoritos ♡');
      }
    },
    [showToast]
  );

  const removeFromWishlist = useCallback((productId) => {
    const id = String(productId);
    setWishlist((prev) => prev.filter((item) => String(item.productId) !== id));
  }, []);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
  }, []);

  const isWished = useCallback(
    (productId, slug = '') =>
      wishlist.some(
        (item) =>
          String(item.productId) === String(productId) ||
          (slug && item.slug && item.slug === slug)
      ),
    [wishlist]
  );

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.qty, 0), [cart]);
  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.price * line.qty, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      subtotal,
      freeShippingThreshold,
      transferDiscountPct,
      cartOpen,
      openCart,
      closeCart,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      wishlist,
      wishlistCount: wishlist.length,
      wishlistOpen,
      openWishlist,
      closeWishlist,
      isWished,
      toggleWish,
      removeFromWishlist,
      clearWishlist,
      cartBump,
      wishBump,
    }),
    [
      cart,
      cartCount,
      subtotal,
      freeShippingThreshold,
      transferDiscountPct,
      cartOpen,
      openCart,
      closeCart,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      wishlist,
      wishlistOpen,
      openWishlist,
      closeWishlist,
      isWished,
      toggleWish,
      removeFromWishlist,
      clearWishlist,
      cartBump,
      wishBump,
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
