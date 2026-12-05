import {
  AlertTriangle,
  Bot,
  FolderTree,
  Mail,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminDashboardData, formatAdminDate } from '../../services/adminService';
import { formatMoney } from '../../utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activityTab, setActivityTab] = useState('subscribers');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchAdminDashboardData();
      setData(result);
    } catch {
      setError('No pudimos cargar las métricas desde Firestore. Verificá tu conexión y permisos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const kpis = data?.kpis;

  const cards = kpis
    ? [
        {
          label: 'Productos activos',
          value: `${kpis.activeProducts} / ${kpis.totalProducts}`,
          sub: 'Catálogo publicado',
          icon: Package,
          tone: 'bg-lila-soft text-lila-deep',
        },
        {
          label: 'Categorías',
          value: `${kpis.activeCategories} / ${kpis.totalCategories}`,
          sub: 'Visibles en tienda',
          icon: FolderTree,
          tone: 'bg-salvia-soft text-salvia-deep',
        },
        {
          label: 'Pedidos e ingresos',
          value: `${kpis.ordersCount}`,
          sub: `Cobrado: ${formatMoney(kpis.paidRevenue)}`,
          icon: ShoppingBag,
          tone: 'bg-crema text-brown',
        },
        {
          label: 'Stock crítico',
          value: `${kpis.lowStockCount}`,
          sub: `${kpis.pendingAlertsCount} aviso(s) pendientes`,
          icon: AlertTriangle,
          tone: 'bg-terra-soft text-terra',
        },
        {
          label: 'Suscriptores',
          value: `${kpis.subscribersCount}`,
          sub: 'Newsletter + cupón 5%',
          icon: Mail,
          tone: 'bg-salvia-soft text-salvia-deep',
        },
        {
          label: 'Uso IA / Visitas',
          value: `${kpis.totalAiChats}`,
          sub: `${kpis.totalPageViews} visitas registradas`,
          icon: Bot,
          tone: 'bg-lila-soft text-lila-deep',
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">Métricas básicas</span>
          <h1 className="mt-1 text-3xl font-light text-ink">Resumen general</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink hover:border-ink"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Actualizar
          </button>
          <Link to="/admin/productos" className="btn btn-main" style={{ padding: '10px 20px' }}>
            Gestionar productos
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-terra/40 bg-terra-soft/60 px-5 py-4 text-sm text-ink">
          {error}
        </div>
      )}

      {/* Tarjetas KPI */}
      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-[22px] border border-line bg-crema/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ label, value, sub, icon: Icon, tone }) => (
            <div
              key={label}
              className="rounded-[22px] border border-line bg-white p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">{label}</p>
                <p className="mt-2 text-2xl font-medium text-ink">{value}</p>
                <p className="mt-1 text-xs text-ink-soft">{sub}</p>
              </div>
              <span className={`rounded-2xl p-3 ${tone}`}>
                <Icon size={20} />
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Paneles operativos */}
      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Stock crítico */}
          <section className="rounded-[24px] border border-line bg-white p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-normal text-ink">Variantes con stock bajo</h2>
                <p className="text-xs text-ink-soft">Stock igual o menor a 3 unidades</p>
              </div>
              <Link
                to="/admin/productos"
                className="text-xs underline underline-offset-4 text-lila-deep"
              >
                Ver catálogo
              </Link>
            </div>

            {data.lowStockItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-soft">
                Todo el catálogo cuenta con stock saludable ♡
              </p>
            ) : (
              <div className="divide-y divide-line">
                {data.lowStockItems.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.color}-${item.size}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">{item.productName}</p>
                      <p className="text-xs text-ink-soft">
                        {item.color} · Talle {item.size}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                        item.stock === 0
                          ? 'bg-terra text-white'
                          : 'bg-terra-soft text-terra'
                      }`}
                    >
                      {item.stock === 0 ? 'Sin stock' : `${item.stock} u.`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Actividad reciente */}
          <section className="rounded-[24px] border border-line bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-normal text-ink">Actividad reciente</h2>
              <div className="flex gap-1.5">
                {[
                  { id: 'subscribers', label: 'Newsletter' },
                  { id: 'alerts', label: 'Avisos stock' },
                  { id: 'orders', label: 'Pedidos' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivityTab(tab.id)}
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${
                      activityTab === tab.id
                        ? 'bg-lila text-white'
                        : 'border border-line text-ink-soft hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activityTab === 'subscribers' && (
              <div className="divide-y divide-line">
                {data.recentSubscribers.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-soft">
                    Aún no hay suscriptores registrados.
                  </p>
                ) : (
                  data.recentSubscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-ink">{sub.email}</p>
                        <p className="text-xs text-ink-soft">Origen: {sub.source || 'home'}</p>
                      </div>
                      <span className="text-xs text-ink-soft shrink-0">
                        {formatAdminDate(sub.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activityTab === 'alerts' && (
              <div className="divide-y divide-line">
                {data.recentAlerts.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-soft">
                    No hay solicitudes de aviso de stock.
                  </p>
                ) : (
                  data.recentAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-ink">{alert.email}</p>
                        <p className="text-xs text-ink-soft">
                          Prod. {alert.productId} · {alert.variantColor} {alert.variantSize}
                        </p>
                      </div>
                      <span className="text-xs text-ink-soft shrink-0">
                        {formatAdminDate(alert.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activityTab === 'orders' && (
              <div className="divide-y divide-line">
                {data.recentOrders.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-soft">
                    Todavía no se registraron pedidos.
                  </p>
                ) : (
                  data.recentOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          #{ord.orderNumber || ord.id.slice(0, 6)}
                        </p>
                        <p className="text-xs text-ink-soft truncate">
                          {ord.customer?.name || ord.customer?.email || 'Cliente'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-medium text-ink">{formatMoney(ord.total || 0)}</p>
                        <p className="text-xs text-ink-soft">{ord.status || 'pendiente'}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
