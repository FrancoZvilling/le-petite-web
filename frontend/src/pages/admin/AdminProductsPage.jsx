import { Check, Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ProductEditorForm } from '../../components/admin/ProductEditorForm';
import { ProductArt } from '../../components/common/ProductArt';
import { useCatalog } from '../../context/catalogStore';
import { useToast } from '../../context/toastStore';
import {
  deleteProduct,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  saveProduct,
  toggleProductActive,
  updateProductPriceQuick,
} from '../../services/adminService';
import { formatMoney } from '../../utils/format';

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const { refreshCatalog } = useCatalog();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [editorState, setEditorState] = useState({ open: false, product: null });
  const [quickPriceId, setQuickPriceId] = useState('');
  const [quickPriceValue, setQuickPriceValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prods, cats] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllCategoriesAdmin(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch {
      setError('No pudimos cargar el catálogo desde Firestore.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'ALL' && p.categoryId !== categoryFilter) return false;
      if (statusFilter === 'ACTIVE' && !p.active) return false;
      if (statusFilter === 'HIDDEN' && p.active) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleSaveProduct = async (payload) => {
    await saveProduct(payload);
    showToast(payload.id ? 'Producto actualizado ♡' : 'Producto creado ♡');
    setEditorState({ open: false, product: null });
    await Promise.all([loadData(), refreshCatalog()]);
  };

  const handleQuickPriceSave = async (product) => {
    try {
      await updateProductPriceQuick(product.id, quickPriceValue, product.compareAtPrice);
      setQuickPriceId('');
      showToast(`Precio de ${product.name} actualizado ♡`);
      await Promise.all([loadData(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'No se pudo actualizar el precio.');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await toggleProductActive(product.id, !product.active);
      showToast(product.active ? 'Producto ocultado' : 'Producto publicado ♡');
      await Promise.all([loadData(), refreshCatalog()]);
    } catch {
      showToast('No se pudo actualizar el estado.');
    }
  };

  const handleDelete = async (productId) => {
    try {
      await deleteProduct(productId);
      setConfirmDeleteId('');
      showToast('Producto eliminado');
      await Promise.all([loadData(), refreshCatalog()]);
    } catch {
      showToast('No se pudo eliminar el producto.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Catálogo e inventario</span>
          <h1 className="mt-1 text-3xl font-light text-ink">Productos</h1>
        </div>

        <button
          type="button"
          onClick={() => setEditorState({ open: true, product: null })}
          className="btn btn-main"
          style={{ padding: '10px 20px' }}
        >
          <Plus size={16} />
          Nuevo producto
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-terra/40 bg-terra-soft/60 px-5 py-4 text-sm text-ink">
          {error}
        </div>
      )}

      {editorState.open && (
        <ProductEditorForm
          key={editorState.product?.id || 'new'}
          product={editorState.product}
          categories={categories}
          onSave={handleSaveProduct}
          onCancel={() => setEditorState({ open: false, product: null })}
        />
      )}

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, SKU o tag…"
            className="w-full rounded-full border border-line bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filtrar por categoría"
          className="rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
        >
          <option value="ALL">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filtrar por estado"
          className="rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
        >
          <option value="ALL">Todos los estados</option>
          <option value="ACTIVE">Publicados</option>
          <option value="HIDDEN">Ocultos</option>
        </select>
      </div>

      {/* Tabla de productos */}
      <div className="rounded-[24px] border border-line bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-soft">Cargando productos…</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink-soft">
            No se encontraron productos con estos filtros.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-crema/50 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Producto</th>
                  <th className="px-4 py-3.5 font-medium">Categoría</th>
                  <th className="px-4 py-3.5 font-medium">Precio (clic para editar)</th>
                  <th className="px-4 py-3.5 font-medium">Stock total</th>
                  <th className="px-4 py-3.5 font-medium">Estado</th>
                  <th className="px-5 py-3.5 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredProducts.map((p) => {
                  const totalStock = (p.variants || []).reduce(
                    (sum, v) => sum + (Number(v.stock) || 0),
                    0
                  );
                  const editingPrice = quickPriceId === p.id;

                  return (
                    <tr key={p.id} className="hover:bg-crema/25">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-12 w-10 rounded-xl grid place-items-center overflow-hidden shrink-0 border border-line/60"
                            style={{ backgroundColor: p.bgColor || '#F9F3ED' }}
                          >
                            {p.images?.[0] ? (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ProductArt
                                type={p.fallbackArt || 'body'}
                                accent={p.accentColor || '#B79AB3'}
                                className="w-7 h-7"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-ink truncate max-w-[240px]">{p.name}</p>
                            <div className="flex flex-wrap gap-1.5 mt-0.5 text-[11px] text-ink-soft">
                              {p.sku && <span>{p.sku}</span>}
                              {p.isEssential && (
                                <span className="rounded-full bg-salvia-soft px-2 text-salvia-deep">
                                  Esencial
                                </span>
                              )}
                              {p.isFeatured && (
                                <span className="rounded-full bg-lila-soft px-2 text-lila-deep">
                                  Destacado
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-ink-soft">{p.categoryName}</td>

                      <td className="px-4 py-3.5">
                        {editingPrice ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={1}
                              value={quickPriceValue}
                              onChange={(e) => setQuickPriceValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleQuickPriceSave(p);
                                if (e.key === 'Escape') setQuickPriceId('');
                              }}
                              className="w-24 rounded-full border border-lila bg-white px-2.5 py-1 text-xs outline-none"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleQuickPriceSave(p)}
                              className="p-1 rounded-full bg-salvia text-white"
                              aria-label="Guardar precio"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickPriceId('')}
                              className="p-1 rounded-full text-ink-soft hover:bg-line/50"
                              aria-label="Cancelar"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setQuickPriceId(p.id);
                              setQuickPriceValue(String(p.price));
                            }}
                            className="text-left group"
                            title="Editar precio rápido"
                          >
                            <span className="font-medium text-ink group-hover:underline">
                              {formatMoney(p.price)}
                            </span>
                            {p.compareAtPrice > p.price && (
                              <span className="block text-xs text-ink-soft line-through">
                                {formatMoney(p.compareAtPrice)}
                              </span>
                            )}
                          </button>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            totalStock === 0
                              ? 'bg-terra text-white'
                              : totalStock <= 5
                                ? 'bg-terra-soft text-terra'
                                : 'bg-salvia-soft text-salvia-deep'
                          }`}
                        >
                          {totalStock} u.
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            p.active
                              ? 'bg-salvia-soft text-salvia-deep'
                              : 'bg-line/70 text-ink-soft'
                          }`}
                        >
                          {p.active ? 'Publicado' : 'Oculto'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(p)}
                            title={p.active ? 'Ocultar' : 'Publicar'}
                            className="p-2 rounded-full hover:bg-lila-soft text-ink-soft hover:text-ink"
                          >
                            {p.active ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditorState({ open: true, product: p });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            title="Editar producto completo"
                            className="p-2 rounded-full hover:bg-lila-soft text-ink-soft hover:text-ink"
                          >
                            <Pencil size={16} />
                          </button>

                          {confirmDeleteId === p.id ? (
                            <div className="flex items-center gap-1 bg-terra-soft rounded-full px-2.5 py-1 text-xs">
                              <button
                                type="button"
                                onClick={() => handleDelete(p.id)}
                                className="font-medium text-terra underline"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId('')}
                                className="text-ink-soft ml-1"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              title="Eliminar producto"
                              className="p-2 rounded-full hover:bg-terra-soft text-ink-soft hover:text-terra"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
