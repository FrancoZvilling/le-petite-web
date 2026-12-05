import { Eye, EyeOff, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useCatalog } from '../../context/catalogStore';
import { useToast } from '../../context/toastStore';
import {
  deleteCategorySafe,
  fetchAllCategoriesAdmin,
  saveCategory,
  toggleCategoryActive,
  uploadCatalogImage,
} from '../../services/adminService';

const EMPTY_FORM = {
  id: '',
  name: '',
  imageUrl: '',
  order: 1,
  active: true,
};

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const { refreshCatalog } = useCatalog();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchAllCategoriesAdmin();
      setCategories(list);
    } catch {
      setError('No pudimos cargar las categorías. Verificá tu conexión y permisos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openNewForm = () => {
    const nextOrder =
      categories.length > 0 ? Math.max(...categories.map((c) => c.order || 0)) + 1 : 1;
    setForm({ ...EMPTY_FORM, order: nextOrder });
    setFormOpen(true);
  };

  const openEditForm = (cat) => {
    setForm({
      id: cat.id,
      name: cat.name || '',
      imageUrl: cat.imageUrl || cat.img || '',
      order: cat.order ?? 1,
      active: cat.active !== false,
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadCatalogImage('categories', file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      showToast('Imagen subida correctamente ♡');
    } catch (err) {
      showToast(err.message || 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveCategory(form);
      showToast(form.id ? 'Categoría actualizada ♡' : 'Categoría creada ♡');
      setFormOpen(false);
      setForm(EMPTY_FORM);
      await Promise.all([loadCategories(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Error al guardar la categoría.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await toggleCategoryActive(cat.id, !cat.active);
      showToast(cat.active ? 'Categoría ocultada de la tienda' : 'Categoría activada ♡');
      await Promise.all([loadCategories(), refreshCatalog()]);
    } catch {
      showToast('No se pudo actualizar el estado.');
    }
  };

  const handleDelete = async (catId) => {
    try {
      await deleteCategorySafe(catId);
      setConfirmDeleteId('');
      showToast('Categoría eliminada');
      await Promise.all([loadCategories(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'No se pudo eliminar la categoría.');
      setConfirmDeleteId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Organización del catálogo</span>
          <h1 className="mt-1 text-3xl font-light text-ink">Categorías</h1>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="btn btn-main"
          style={{ padding: '10px 20px' }}
        >
          <Plus size={16} />
          Nueva categoría
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-terra/40 bg-terra-soft/60 px-5 py-4 text-sm text-ink">
          {error}
        </div>
      )}

      {/* Formulario de alta / edición */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-line bg-crema/70 p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-normal text-ink">
              {form.id ? 'Editar categoría' : 'Crear nueva categoría'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-full hover:bg-lila-soft"
              aria-label="Cerrar formulario"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="cat-name" className="eyebrow block mb-1.5">
                Nombre *
              </label>
              <input
                id="cat-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ej: Recién Nacido"
                required
                className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
              />
            </div>

            <div>
              <label htmlFor="cat-order" className="eyebrow block mb-1.5">
                Orden visual
              </label>
              <input
                id="cat-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
                className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-end">
            <div>
              <label htmlFor="cat-img" className="eyebrow block mb-1.5">
                URL de imagen (o subí un archivo)
              </label>
              <input
                id="cat-img"
                value={form.imageUrl}
                onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                placeholder="/assets/categories/... o https://..."
                className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
              />
            </div>

            <label className="inline-flex items-center justify-center gap-2 rounded-full border border-ink px-4 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer hover:bg-ink hover:text-white transition-colors">
              <Upload size={14} />
              {uploading ? 'Subiendo…' : 'Subir foto'}
              <input
                type="file"
                accept="image/webp,image/jpeg,image/png,image/avif"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          {form.imageUrl && (
            <div className="flex items-center gap-4">
              <img
                src={form.imageUrl}
                alt="Vista previa"
                className="h-24 w-20 rounded-t-full rounded-b-xl object-cover border border-line"
              />
              <span className="text-xs text-ink-soft">Vista previa en formato arco de la Home</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="check" style={{ marginTop: 0 }}>
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              />
              Visible en la tienda pública
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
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
                {saving ? 'Guardando…' : form.id ? 'Guardar cambios' : 'Crear categoría'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Listado de categorías */}
      <div className="rounded-[24px] border border-line bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-ink-soft">Cargando categorías…</div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm text-ink-soft">No hay categorías cargadas en Firestore aún.</p>
            <p className="text-xs text-ink-soft">
              Podés crear la primera acá o correr <code>npm run seed</code> en{' '}
              <code>backend/functions</code>.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-crema/50 text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Categoría</th>
                  <th className="px-4 py-3.5 font-medium">Orden</th>
                  <th className="px-4 py-3.5 font-medium">Productos</th>
                  <th className="px-4 py-3.5 font-medium">Estado</th>
                  <th className="px-5 py-3.5 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-crema/25">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {cat.imageUrl ? (
                          <img
                            src={cat.imageUrl}
                            alt={cat.name}
                            className="h-12 w-10 rounded-t-full rounded-b-lg object-cover border border-line shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-10 rounded-t-full rounded-b-lg bg-lila-soft shrink-0" />
                        )}
                        <div>
                          <p className="font-medium text-ink">{cat.name}</p>
                          <p className="text-xs text-ink-soft">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-ink-soft">#{cat.order}</td>

                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-fondo px-3 py-1 text-xs text-ink">
                        {cat.productCount} prod.
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          cat.active
                            ? 'bg-salvia-soft text-salvia-deep'
                            : 'bg-line/70 text-ink-soft'
                        }`}
                      >
                        {cat.active ? 'Activa' : 'Oculta'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(cat)}
                          title={cat.active ? 'Ocultar categoría' : 'Activar categoría'}
                          className="p-2 rounded-full hover:bg-lila-soft text-ink-soft hover:text-ink"
                        >
                          {cat.active ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditForm(cat)}
                          title="Editar categoría"
                          className="p-2 rounded-full hover:bg-lila-soft text-ink-soft hover:text-ink"
                        >
                          <Pencil size={16} />
                        </button>

                        {cat.productCount > 0 ? (
                          <button
                            type="button"
                            disabled
                            title={`Tiene ${cat.productCount} producto(s) asociado(s). Reasigná o quitá los productos para eliminarla.`}
                            className="p-2 rounded-full text-ink-soft/35 cursor-not-allowed"
                            aria-label="No se puede eliminar una categoría con productos"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : confirmDeleteId === cat.id ? (
                          <div className="flex items-center gap-1 bg-terra-soft rounded-full px-2.5 py-1 text-xs">
                            <button
                              type="button"
                              onClick={() => handleDelete(cat.id)}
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
                            onClick={() => setConfirmDeleteId(cat.id)}
                            title="Eliminar categoría"
                            className="p-2 rounded-full hover:bg-terra-soft text-ink-soft hover:text-terra"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
