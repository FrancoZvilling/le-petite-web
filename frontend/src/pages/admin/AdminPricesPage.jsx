import { AlertCircle, ArrowRight, History, Percent } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../../context/catalogStore';
import { useToast } from '../../context/toastStore';
import {
  applyBulkPriceUpdate,
  computeAdjustedPrice,
  fetchAllCategoriesAdmin,
  fetchAllProductsAdmin,
  fetchPriceAuditLogs,
  formatAdminDate,
} from '../../services/adminService';
import { formatMoney } from '../../utils/format';

const QUICK_PERCENTS = [5, 10, 15, 20, -10, -20];
const ROUND_OPTIONS = [
  { value: 1, label: 'Exacto ($ 1)' },
  { value: 10, label: 'Múltiplo de $ 10' },
  { value: 100, label: 'Múltiplo de $ 100 (recomendado)' },
  { value: 500, label: 'Múltiplo de $ 500' },
];

export default function AdminPricesPage() {
  const { showToast } = useToast();
  const { refreshCatalog } = useCatalog();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [scope, setScope] = useState('all');
  const [categoryId, setCategoryId] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [percent, setPercent] = useState('10');
  const [roundTo, setRoundTo] = useState(100);
  const [updateCompareAt, setUpdateCompareAt] = useState(true);
  const [note, setNote] = useState('');

  const [confirmStep, setConfirmStep] = useState(false);
  const [applying, setApplying] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats, logs] = await Promise.all([
        fetchAllProductsAdmin(),
        fetchAllCategoriesAdmin(),
        fetchPriceAuditLogs().catch(() => []),
      ]);
      setProducts(prods);
      setCategories(cats);
      setAuditLogs(logs);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    } catch {
      showToast('No pudimos cargar el catálogo para simular precios.');
    } finally {
      setLoading(false);
    }
  }, [categoryId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const numericPercent = Number(percent);
  const isValidPercent =
    Number.isFinite(numericPercent) &&
    numericPercent !== 0 &&
    numericPercent > -90 &&
    numericPercent <= 500;

  const targetProducts = useMemo(() => {
    if (scope === 'all') return products;
    if (scope === 'category') return products.filter((p) => p.categoryId === categoryId);
    return products.filter((p) => selectedIds.has(p.id));
  }, [products, scope, categoryId, selectedIds]);

  const previewRows = useMemo(() => {
    return targetProducts.map((p) => {
      const nextPrice = isValidPercent
        ? computeAdjustedPrice(p.price, numericPercent, roundTo)
        : p.price;
      return {
        ...p,
        nextPrice,
        diff: nextPrice - p.price,
      };
    });
  }, [targetProducts, isValidPercent, numericPercent, roundTo]);

  const toggleProductSelect = (id) => {
    setConfirmStep(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleApply = async () => {
    if (!isValidPercent || previewRows.length === 0) return;

    try {
      setApplying(true);
      const res = await applyBulkPriceUpdate({
        scope,
        categoryId: scope === 'category' ? categoryId : null,
        productIds: scope === 'selected' ? [...selectedIds] : [],
        percent: numericPercent,
        roundTo,
        updateCompareAt,
        note: note.trim(),
      });

      showToast(`¡Listo! Se actualizaron ${res.affectedCount} producto(s) con registro de auditoría ♡`);
      setConfirmStep(false);
      setNote('');
      await Promise.all([loadData(), refreshCatalog()]);
    } catch (err) {
      showToast(
        err?.message ||
          'No se pudo ejecutar la Cloud Function bulkUpdatePrices. Verificá que las Functions estén desplegadas o el emulador activo.'
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Ajustes de catálogo auditados</span>
        <h1 className="mt-1 text-3xl font-light text-ink">Actualización masiva de precios</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Simulá aumentos o descuentos globales, por categoría o por selección antes de confirmar.
          Cada operación corre en el backend y queda guardada en auditoría.
        </p>
      </div>

      {/* Configuración del ajuste */}
      <div className="rounded-[24px] border border-line bg-crema/75 p-6 space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="eyebrow block mb-1.5" htmlFor="scope-select">
              Alcance
            </label>
            <select
              id="scope-select"
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                setConfirmStep(false);
              }}
              className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
            >
              <option value="all">Toda la tienda ({products.length} prod.)</option>
              <option value="category">Por categoría</option>
              <option value="selected">Selección manual de productos</option>
            </select>
          </div>

          {scope === 'category' && (
            <div>
              <label className="eyebrow block mb-1.5" htmlFor="cat-select">
                Categoría objetivo
              </label>
              <select
                id="cat-select"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setConfirmStep(false);
                }}
                className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="eyebrow block mb-1.5" htmlFor="round-select">
              Redondeo
            </label>
            <select
              id="round-select"
              value={roundTo}
              onChange={(e) => {
                setRoundTo(Number(e.target.value));
                setConfirmStep(false);
              }}
              className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
            >
              {ROUND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Porcentaje y atajos */}
        <div className="grid gap-4 md:grid-cols-2 items-end">
          <div>
            <label className="eyebrow block mb-1.5" htmlFor="pct-input">
              Variación porcentual (% positivo = aumento / negativo = descuento)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-32">
                <input
                  id="pct-input"
                  type="number"
                  step="0.5"
                  value={percent}
                  onChange={(e) => {
                    setPercent(e.target.value);
                    setConfirmStep(false);
                  }}
                  className="w-full rounded-full border border-line bg-white pl-4 pr-8 py-2.5 text-sm font-medium outline-none focus:border-lila"
                />
                <Percent
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_PERCENTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setPercent(String(val));
                      setConfirmStep(false);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs border transition-colors ${
                      Number(percent) === val
                        ? 'bg-lila text-white border-lila'
                        : 'bg-white border-line text-ink hover:border-ink'
                    }`}
                  >
                    {val > 0 ? `+${val}%` : `${val}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="eyebrow block mb-1.5" htmlFor="audit-note">
              Motivo / nota de auditoría (opcional)
            </label>
            <input
              id="audit-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              placeholder="Ej: Actualización lista proveedores mayo"
              className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
            />
          </div>
        </div>

        <label className="check" style={{ marginTop: 0 }}>
          <input
            type="checkbox"
            checked={updateCompareAt}
            onChange={(e) => setUpdateCompareAt(e.target.checked)}
          />
          Ajustar proporcionalmente también el precio anterior (tachado) en productos en oferta
        </label>

        {/* Selector manual cuando scope === 'selected' */}
        {scope === 'selected' && (
          <div className="rounded-2xl border border-line bg-white p-4 max-h-56 overflow-y-auto space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] text-ink-soft mb-2">
              Marcá los productos a modificar ({selectedIds.size} seleccionado(s))
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {products.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2.5 rounded-xl border border-line/70 px-3 py-2 text-xs cursor-pointer hover:bg-crema/40"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(p.id)}
                    onChange={() => toggleProductSelect(p.id)}
                  />
                  <span className="truncate flex-1 text-ink">{p.name}</span>
                  <span className="text-ink-soft shrink-0">{formatMoney(p.price)}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Vista previa en vivo */}
      <section className="rounded-[24px] border border-line bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4 bg-crema/35">
          <div>
            <h2 className="text-base font-medium text-ink">
              Vista previa ({previewRows.length} producto{previewRows.length === 1 ? '' : 's'})
            </h2>
            <p className="text-xs text-ink-soft">
              {isValidPercent
                ? `Variación simulada: ${numericPercent > 0 ? '+' : ''}${numericPercent}% · redondeo a ${formatMoney(roundTo)}`
                : 'Ingresá un porcentaje válido distinto de 0 (entre -89% y +500%).'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {confirmStep ? (
              <div className="flex flex-wrap items-center gap-2 rounded-full bg-terra-soft px-4 py-1.5">
                <AlertCircle size={15} className="text-terra" />
                <span className="text-xs text-ink">
                  ¿Aplicar en {previewRows.length} producto(s)?
                </span>
                <button
                  type="button"
                  disabled={applying}
                  onClick={handleApply}
                  className="rounded-full bg-terra px-3.5 py-1 text-xs font-medium text-white hover:opacity-90"
                >
                  {applying ? 'Aplicando…' : 'Sí, confirmar'}
                </button>
                <button
                  type="button"
                  disabled={applying}
                  onClick={() => setConfirmStep(false)}
                  className="text-xs text-ink-soft underline ml-1"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!isValidPercent || previewRows.length === 0 || loading}
                onClick={() => setConfirmStep(true)}
                className="btn btn-main disabled:opacity-40"
                style={{ padding: '10px 20px' }}
              >
                Aplicar ajuste
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-ink-soft">Cargando catálogo…</div>
        ) : previewRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-soft">
            Seleccioná al menos un producto para ver la simulación de precios.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-line bg-white text-[11px] uppercase tracking-[0.16em] text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Actual</th>
                  <th className="px-4 py-3 font-medium">Nuevo</th>
                  <th className="px-5 py-3 font-medium text-right">Diferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {previewRows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3 font-medium text-ink">{row.name}</td>
                    <td className="px-4 py-3 text-ink-soft">{row.categoryName}</td>
                    <td className="px-4 py-3 text-ink-soft">{formatMoney(row.price)}</td>
                    <td className="px-4 py-3 font-medium text-ink">
                      <span className="inline-flex items-center gap-1.5">
                        <ArrowRight size={13} className="text-lila-deep" />
                        {formatMoney(row.nextPrice)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          row.diff > 0
                            ? 'bg-salvia-soft text-salvia-deep'
                            : row.diff < 0
                              ? 'bg-terra-soft text-terra'
                              : 'bg-fondo text-ink-soft'
                        }`}
                      >
                        {row.diff > 0 ? `+${formatMoney(row.diff)}` : formatMoney(row.diff)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Historial de auditoría */}
      <section className="rounded-[24px] border border-line bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <History size={17} className="text-lila-deep" />
          <h2 className="text-base font-medium text-ink">Historial reciente de cambios</h2>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Aún no hay ajustes masivos registrados en auditoría.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">
                    {log.percent > 0 ? `+${log.percent}%` : `${log.percent}%`} en{' '}
                    {log.affectedCount} producto(s) · alcance: {log.scope}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {log.adminEmail || 'Admin'}
                    {log.note ? ` · “${log.note}”` : ''}
                  </p>
                </div>
                <span className="text-xs text-ink-soft">{formatAdminDate(log.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
