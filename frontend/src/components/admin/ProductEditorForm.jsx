import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { PALETTE } from '../../data/assets';
import { useToast } from '../../context/toastStore';
import { uploadCatalogImage } from '../../services/adminService';

const ART_OPTIONS = [
  { value: 'body', label: 'Body' },
  { value: 'hat', label: 'Gorrito' },
  { value: 'bib', label: 'Babero' },
  { value: 'bottle', label: 'Mamadera' },
  { value: 'rattle', label: 'Sonajero' },
  { value: 'teddy', label: 'Osito' },
  { value: 'socks', label: 'Medias' },
  { value: 'blanket', label: 'Manta' },
  { value: 'dress', label: 'Vestido' },
  { value: 'cardigan', label: 'Cardigan' },
  { value: 'pants', label: 'Pantalón' },
  { value: 'romper', label: 'Enterito' },
];

const BG_OPTIONS = [
  { label: 'Crema', value: PALETTE.crema },
  { label: 'Lila suave', value: PALETTE.lilaSoft },
  { label: 'Salvia suave', value: PALETTE.salviaSoft },
  { label: 'Terracota suave', value: PALETTE.terraSoft },
];

const ACCENT_OPTIONS = [
  { label: 'Lila', value: PALETTE.lila },
  { label: 'Salvia', value: PALETTE.salvia },
  { label: 'Terracota', value: PALETTE.terra },
  { label: 'Ocre', value: PALETTE.ocre },
];

function buildInitialState(product, categories) {
  const defaultCat = categories[0] || { id: '', name: '' };
  if (!product) {
    return {
      id: '',
      name: '',
      sku: '',
      categoryId: defaultCat.id,
      categoryName: defaultCat.name,
      price: '',
      compareAtPrice: '',
      ageRange: '0 a 18 meses',
      tagsText: '',
      description: '',
      careInstructions: 'Lavar del revés, en frío y con jabón neutro. Secar a la sombra.',
      specs: {
        material: 'Algodón orgánico 100%',
        care: 'Lavado a máquina en frío',
        origin: 'Industria argentina',
      },
      images: [],
      fallbackArt: 'body',
      bgColor: PALETTE.crema,
      accentColor: PALETTE.lila,
      variants: [{ color: 'Crudo', colorHex: '#EFE6D8', size: '0-3M', stock: 5 }],
      isEssential: true,
      isFeatured: false,
      active: true,
    };
  }

  return {
    id: product.id,
    name: product.name || '',
    sku: product.sku || '',
    categoryId: product.categoryId || defaultCat.id,
    categoryName: product.categoryName || defaultCat.name,
    price: product.price || '',
    compareAtPrice: product.compareAtPrice || '',
    ageRange: product.ageRange || product.specs?.ageRange || '0 a 18 meses',
    tagsText: (product.tags || []).join(', '),
    description: product.description || '',
    careInstructions: product.careInstructions || '',
    specs: {
      material: product.specs?.material || '',
      care: product.specs?.care || '',
      origin: product.specs?.origin || 'Industria argentina',
    },
    images: Array.isArray(product.images) ? [...product.images] : [],
    fallbackArt: product.fallbackArt || product.art || 'body',
    bgColor: product.bgColor || product.bg || PALETTE.crema,
    accentColor: product.accentColor || product.acc || PALETTE.lila,
    variants:
      product.variants?.length > 0
        ? product.variants.map((v) => ({ ...v }))
        : [{ color: 'Crudo', colorHex: '#EFE6D8', size: 'Único', stock: 1 }],
    isEssential: Boolean(product.isEssential),
    isFeatured: Boolean(product.isFeatured),
    active: product.active !== false,
  };
}

export function ProductEditorForm({ product, categories, onSave, onCancel }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(() => buildInitialState(product, categories));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCategoryChange = (catId) => {
    const found = categories.find((c) => c.id === catId);
    setForm((prev) => ({
      ...prev,
      categoryId: catId,
      categoryName: found?.name || '',
    }));
  };

  const handleUploadPhotos = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;

    try {
      setUploading(true);
      const uploadedUrls = [];
      for (const file of files) {
        const url = await uploadCatalogImage('products', file);
        uploadedUrls.push(url);
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      showToast(`${uploadedUrls.length} foto(s) subida(s) ♡`);
    } catch (err) {
      showToast(err.message || 'No se pudieron subir las fotos.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removePhoto = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const updateVariant = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { color: 'Crudo', colorHex: '#EFE6D8', size: '3-6M', stock: 5 }],
    }));
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await onSave({
        ...form,
        tags: form.tagsText,
      });
    } catch (err) {
      showToast(err.message || 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[26px] border border-line bg-crema/75 p-6 sm:p-8 space-y-6"
    >
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <span className="eyebrow">Editor de producto</span>
          <h2 className="mt-1 text-xl font-normal text-ink">
            {form.id ? `Editando: ${form.name}` : 'Nuevo producto'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-full hover:bg-lila-soft"
          aria-label="Cerrar editor"
        >
          <X size={20} />
        </button>
      </div>

      {/* Datos principales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="eyebrow block mb-1.5" htmlFor="p-name">
            Nombre del producto *
          </label>
          <input
            id="p-name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Ej: Babero impermeable en gasa"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-cat">
            Categoría *
          </label>
          <select
            id="p-cat"
            required
            value={form.categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          >
            <option value="">Elegir categoría…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-sku">
            SKU (opcional)
          </label>
          <input
            id="p-sku"
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
            placeholder="AMP-BAB-003"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-price">
            Precio ARS *
          </label>
          <input
            id="p-price"
            type="number"
            min={1}
            required
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="12300"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-old">
            Precio anterior (tachado)
          </label>
          <input
            id="p-old"
            type="number"
            min={0}
            value={form.compareAtPrice}
            onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value }))}
            placeholder="0 si no tiene descuento"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-age">
            Edad sugerida (para la IA)
          </label>
          <input
            id="p-age"
            value={form.ageRange}
            onChange={(e) => setForm((f) => ({ ...f, ageRange: e.target.value }))}
            placeholder="0 a 18 meses"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-tags">
            Tags IA (separados por coma)
          </label>
          <input
            id="p-tags"
            value={form.tagsText}
            onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))}
            placeholder="babero, 3 meses, algodón"
            className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>
      </div>

      {/* Descripción y ficha técnica */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="eyebrow block mb-1.5" htmlFor="p-desc">
            Descripción
          </label>
          <textarea
            id="p-desc"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>
        <div className="grid gap-3">
          <div>
            <label className="eyebrow block mb-1.5" htmlFor="p-mat">
              Material
            </label>
            <input
              id="p-mat"
              value={form.specs.material}
              onChange={(e) =>
                setForm((f) => ({ ...f, specs: { ...f.specs, material: e.target.value } }))
              }
              className="w-full rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-lila"
            />
          </div>
          <div>
            <label className="eyebrow block mb-1.5" htmlFor="p-care">
              Cuidados
            </label>
            <input
              id="p-care"
              value={form.careInstructions}
              onChange={(e) => setForm((f) => ({ ...f, careInstructions: e.target.value }))}
              className="w-full rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-lila"
            />
          </div>
        </div>
      </div>

      {/* Fotos + estética fallback */}
      <div className="space-y-3 rounded-2xl border border-line bg-white/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-ink">Fotos del producto</p>
            <p className="text-xs text-ink-soft">
              Subí una o más fotos (WebP/JPG/PNG, máx. 5 MB). Si no tiene fotos, se muestra la
              ilustración acuarela.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-full border border-ink px-4 py-2 text-xs uppercase tracking-[0.14em] cursor-pointer hover:bg-ink hover:text-white transition-colors">
            <Upload size={14} />
            {uploading ? 'Subiendo…' : 'Subir fotos'}
            <input
              type="file"
              multiple
              accept="image/webp,image/jpeg,image/png,image/avif"
              onChange={handleUploadPhotos}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {form.images.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-1">
            {form.images.map((url, idx) => (
              <div key={`${url}-${idx}`} className="relative">
                <img
                  src={url}
                  alt=""
                  className="h-20 w-16 rounded-xl object-cover border border-line"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  aria-label="Quitar foto"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-ink text-white grid place-items-center"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-line/70">
          <div>
            <label className="eyebrow block mb-1" htmlFor="p-art">
              Ilustración respaldo
            </label>
            <select
              id="p-art"
              value={form.fallbackArt}
              onChange={(e) => setForm((f) => ({ ...f, fallbackArt: e.target.value }))}
              className="w-full rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
            >
              {ART_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eyebrow block mb-1" htmlFor="p-bg">
              Fondo tarjeta
            </label>
            <select
              id="p-bg"
              value={form.bgColor}
              onChange={(e) => setForm((f) => ({ ...f, bgColor: e.target.value }))}
              className="w-full rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
            >
              {BG_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eyebrow block mb-1" htmlFor="p-acc">
              Color acento
            </label>
            <select
              id="p-acc"
              value={form.accentColor}
              onChange={(e) => setForm((f) => ({ ...f, accentColor: e.target.value }))}
              className="w-full rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
            >
              {ACCENT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Gestor de variantes y stock */}
      <div className="space-y-3 rounded-2xl border border-line bg-white/80 p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.16em] text-ink">Variantes y stock</p>
          <button
            type="button"
            onClick={addVariant}
            className="inline-flex items-center gap-1 rounded-full bg-lila-soft px-3 py-1 text-xs text-lila-deep hover:bg-lila hover:text-white transition-colors"
          >
            <Plus size={13} /> Agregar variante
          </button>
        </div>

        <div className="space-y-2">
          {form.variants.map((v, idx) => (
            <div
              key={idx}
              className="grid gap-2 sm:grid-cols-[1fr_70px_1fr_90px_auto] items-center"
            >
              <input
                value={v.color}
                onChange={(e) => updateVariant(idx, 'color', e.target.value)}
                placeholder="Color (Crudo)"
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
              />
              <input
                type="color"
                value={v.colorHex || '#EFE6D8'}
                onChange={(e) => updateVariant(idx, 'colorHex', e.target.value)}
                aria-label="Color visual"
                className="h-8 w-full rounded-full border border-line cursor-pointer bg-white p-0.5"
              />
              <input
                value={v.size}
                onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                placeholder="Talle (0-3M / Único)"
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
              />
              <input
                type="number"
                min={0}
                value={v.stock}
                onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                placeholder="Stock"
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs outline-none"
              />
              <button
                type="button"
                disabled={form.variants.length <= 1}
                onClick={() => removeVariant(idx)}
                className="p-1.5 rounded-full text-ink-soft hover:text-terra disabled:opacity-30"
                aria-label="Quitar variante"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Flags y acciones */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap gap-5">
          <label className="check" style={{ marginTop: 0 }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
            />
            Publicado
          </label>
          <label className="check" style={{ marginTop: 0 }}>
            <input
              type="checkbox"
              checked={form.isEssential}
              onChange={(e) => setForm((f) => ({ ...f, isEssential: e.target.checked }))}
            />
            Esenciales Home
          </label>
          <label className="check" style={{ marginTop: 0 }}>
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
            />
            Destacado temporada
          </label>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-out"
            style={{ padding: '10px 18px' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="btn btn-main"
            style={{ padding: '10px 22px' }}
          >
            {saving ? 'Guardando…' : form.id ? 'Guardar producto' : 'Crear producto'}
          </button>
        </div>
      </div>
    </form>
  );
}
