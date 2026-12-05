import { ChevronDown, ChevronUp, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '../../context/toastStore';
import {
  fetchAllOrdersAdmin,
  formatAdminDate,
  updateOrderStatus,
} from '../../services/adminService';
import { formatMoney } from '../../utils/format';

const ORDER_STATUSES = [
  { value: 'pendiente', label: 'Pendiente', tone: 'bg-fondo text-ink-soft' },
  { value: 'pagado', label: 'Pagado', tone: 'bg-salvia-soft text-salvia-deep' },
  { value: 'preparando', label: 'Preparando', tone: 'bg-lila-soft text-lila-deep' },
  { value: 'enviado', label: 'Enviado', tone: 'bg-lila text-white' },
  { value: 'entregado', label: 'Entregado', tone: 'bg-salvia text-white' },
  { value: 'cancelado', label: 'Cancelado', tone: 'bg-terra-soft text-terra' },
];

function getStatusMeta(value) {
  return (
    ORDER_STATUSES.find((s) => s.value === value) || {
      value: value || 'pendiente',
      label: value || 'Pendiente',
      tone: 'bg-fondo text-ink-soft',
    }
  );
}

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState('');
  const [trackingDrafts, setTrackingDrafts] = useState({});
  const [updatingId, setUpdatingId] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllOrdersAdmin();
      setOrders(list);
    } catch {
      showToast('No pudimos cargar los pedidos.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== 'ALL' && (ord.status || 'pendiente') !== statusFilter) return false;
      if (!q) return true;
      return (
        String(ord.orderNumber || ord.id)
          .toLowerCase()
          .includes(q) ||
        String(ord.customer?.name || '')
          .toLowerCase()
          .includes(q) ||
        String(ord.customer?.email || '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const handleUpdate = async (orderId, nextStatus) => {
    try {
      setUpdatingId(orderId);
      await updateOrderStatus(orderId, {
        status: nextStatus,
        trackingCode: trackingDrafts[orderId],
      });
      showToast('Pedido actualizado ♡');
      await loadOrders();
    } catch {
      showToast('No se pudo actualizar el pedido.');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Ventas y logística</span>
          <h1 className="mt-1 text-3xl font-light text-ink">Pedidos</h1>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink hover:border-ink"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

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
            placeholder="Buscar por N° pedido, cliente o email…"
            className="w-full rounded-full border border-line bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-lila"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-ink text-white'
                : 'border border-line bg-white text-ink-soft hover:text-ink'
            }`}
          >
            Todos ({orders.length})
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                statusFilter === s.value
                  ? 'bg-lila text-white'
                  : 'border border-line bg-white text-ink-soft hover:text-ink'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Listado */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-[24px] border border-line bg-white p-10 text-center text-sm text-ink-soft">
            Cargando pedidos…
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-[24px] border border-line bg-white p-10 text-center space-y-2">
            <p className="text-sm text-ink-soft">
              {orders.length === 0
                ? 'Todavía no hay pedidos registrados. Cuando se active el Checkout (Fase 5), cada compra aparecerá acá en tiempo real.'
                : 'No hay pedidos que coincidan con el filtro seleccionado.'}
            </p>
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const isOpen = expandedId === ord.id;
            const meta = getStatusMeta(ord.status);
            const trackingVal = trackingDrafts[ord.id] ?? ord.trackingCode ?? '';

            return (
              <article
                key={ord.id}
                className="rounded-[22px] border border-line bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : ord.id)}
                  className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-crema/25"
                >
                  <div>
                    <p className="font-medium text-ink">
                      Pedido #{ord.orderNumber || ord.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {formatAdminDate(ord.createdAt)} · {ord.customer?.name || 'Cliente'} (
                      {ord.customer?.email || '—'})
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${meta.tone}`}>
                      {meta.label}
                    </span>
                    <span className="font-medium text-ink">{formatMoney(ord.total || 0)}</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-line bg-crema/35 px-5 py-5 space-y-4 text-sm">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="eyebrow mb-1">Productos</p>
                        <ul className="space-y-1 text-xs text-ink">
                          {(ord.items || []).map((item, idx) => (
                            <li key={idx}>
                              {item.qty}× {item.name}{' '}
                              {[item.color, item.size].filter(Boolean).join(' / ') &&
                                `(${[item.color, item.size].filter(Boolean).join(' / ')})`}{' '}
                              — {formatMoney((item.price || 0) * (item.qty || 1))}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1 text-xs text-ink-soft">
                        <p className="eyebrow mb-1">Pago y envío</p>
                        <p>
                          Medio de pago: <b className="text-ink">{ord.paymentMethod || '—'}</b> (
                          {ord.paymentStatus || 'pendiente'})
                        </p>
                        <p>
                          Envío: <b className="text-ink">{ord.shippingMethod || '—'}</b> (
                          {formatMoney(ord.shippingCost || 0)})
                        </p>
                        {ord.shippingAddress && (
                          <p>
                            Dirección: {ord.shippingAddress.street || ''},{' '}
                            {ord.shippingAddress.city || ''} (CP {ord.shippingAddress.postalCode || ''})
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-line">
                      <div>
                        <label className="eyebrow block mb-1" htmlFor={`st-${ord.id}`}>
                          Estado del pedido
                        </label>
                        <select
                          id={`st-${ord.id}`}
                          defaultValue={ord.status || 'pendiente'}
                          onChange={(e) => handleUpdate(ord.id, e.target.value)}
                          disabled={updatingId === ord.id}
                          className="rounded-full border border-line bg-white px-4 py-2 text-xs outline-none focus:border-lila"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-1 min-w-[200px]">
                        <label className="eyebrow block mb-1" htmlFor={`trk-${ord.id}`}>
                          Código de seguimiento
                        </label>
                        <div className="flex gap-2">
                          <input
                            id={`trk-${ord.id}`}
                            value={trackingVal}
                            onChange={(e) =>
                              setTrackingDrafts((d) => ({ ...d, [ord.id]: e.target.value }))
                            }
                            placeholder="Ej: CA123456789AR"
                            className="flex-1 rounded-full border border-line bg-white px-4 py-2 text-xs outline-none focus:border-lila"
                          />
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => handleUpdate(ord.id, ord.status || 'pendiente')}
                            className="btn btn-out"
                            style={{ padding: '8px 14px' }}
                          >
                            Guardar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
