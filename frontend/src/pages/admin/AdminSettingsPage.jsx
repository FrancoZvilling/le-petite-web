import { Bot, Eye, EyeOff, Pencil, Plus, Save, Sliders, Tag, Trash2, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useCatalog } from '../../context/catalogStore';
import { useToast } from '../../context/toastStore';
import {
  deleteCoupon,
  deleteShippingRate,
  fetchAdminSettingsBundle,
  saveAiKnowledgeSettings,
  saveCoupon,
  saveShippingRate,
  saveStorePublicConfig,
  toggleCouponActive,
  toggleShippingRateActive,
} from '../../services/adminService';
import { DEFAULT_STORE_CONFIG } from '../../services/catalogService';
import { formatMoney } from '../../utils/format';

const DEFAULT_POLICIES = {
  storeName: 'Anette ma petite',
  location: 'Mendoza, Argentina',
  dispatchTime: '24 a 48 horas hábiles',
  exchanges: 'Cambios sin cargo dentro de los 30 días corridos con prenda sin uso y empaque original.',
  withdrawal: 'Botón de arrepentimiento disponible durante 10 días corridos (Res. 424/2020).',
  welcomeCoupon: 'Suscribiéndose al newsletter se obtiene 5% OFF con el código BIENVENIDA5.',
  mendozaShippingNote: 'Retiro en local Mendoza sin cargo (CP 5500 a 5699).',
};

const DEFAULT_GUARDRAILS = {
  tone: 'Cálido, cercano, amable y servicial (estilo boutique infantil argentina en español rioplatense/vos).',
  strictRefusalRule:
    'Si el usuario pregunta sobre cualquier tema ajeno a Anette ma petite y sus productos, rechazá con amabilidad recordando que solo podés ayudar con consultas de la tienda.',
};

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const { refreshCatalog } = useCatalog();

  const [tab, setTab] = useState('store');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Tab 1: Configuración pública
  const [storeForm, setStoreForm] = useState({
    announcementsText: DEFAULT_STORE_CONFIG.announcementMessages.join('\n'),
    freeShippingThreshold: DEFAULT_STORE_CONFIG.freeShippingThreshold,
    installmentsCount: DEFAULT_STORE_CONFIG.installmentsCount,
    transferDiscountPct: DEFAULT_STORE_CONFIG.transferDiscountPct,
    whatsappNumber: '',
    instagramHandle: DEFAULT_STORE_CONFIG.instagramHandle,
    legalInfo: DEFAULT_STORE_CONFIG.legalInfo,
  });

  // Tab 2: Envíos (tarifas por zona editables)
  const [shippingRates, setShippingRates] = useState([]);
  const [rateForm, setRateForm] = useState({
    id: '',
    label: '',
    carrier: '',
    serviceType: 'domicilio',
    localCost: '4900',
    nationalCost: '6900',
    estimatedDays: '3 a 6 días hábiles',
    onlyLocal: false,
    freeEligible: true,
    order: 1,
  });

  // Tab 3: Cupones
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountPct: '10',
    minAmount: '0',
    description: '',
  });

  // Tab 3: Base privada IA
  const [aiPolicies, setAiPolicies] = useState(DEFAULT_POLICIES);
  const [aiGuardrails, setAiGuardrails] = useState(DEFAULT_GUARDRAILS);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const bundle = await fetchAdminSettingsBundle();

      if (bundle.publicConfig) {
        const cfg = { ...DEFAULT_STORE_CONFIG, ...bundle.publicConfig };
        setStoreForm({
          announcementsText: (cfg.announcementMessages || []).join('\n'),
          freeShippingThreshold: cfg.freeShippingThreshold,
          installmentsCount: cfg.installmentsCount,
          transferDiscountPct: cfg.transferDiscountPct,
          whatsappNumber: cfg.whatsappNumber || '',
          instagramHandle: cfg.instagramHandle || '@anettemapetite',
          legalInfo: cfg.legalInfo || DEFAULT_STORE_CONFIG.legalInfo,
        });
      }

      setCoupons(bundle.coupons || []);
      setShippingRates(bundle.shippingRates || []);

      if (bundle.aiPolicies) {
        setAiPolicies({
          storeName: bundle.aiPolicies.storeName || DEFAULT_POLICIES.storeName,
          location: bundle.aiPolicies.location || DEFAULT_POLICIES.location,
          dispatchTime:
            bundle.aiPolicies.shipping?.dispatchTime ||
            bundle.aiPolicies.dispatchTime ||
            DEFAULT_POLICIES.dispatchTime,
          exchanges: bundle.aiPolicies.policies?.exchanges || DEFAULT_POLICIES.exchanges,
          withdrawal: bundle.aiPolicies.policies?.withdrawal || DEFAULT_POLICIES.withdrawal,
          welcomeCoupon:
            bundle.aiPolicies.policies?.welcomeCoupon || DEFAULT_POLICIES.welcomeCoupon,
          mendozaShippingNote:
            bundle.aiPolicies.mendozaShippingNote || DEFAULT_POLICIES.mendozaShippingNote,
        });
      }

      if (bundle.aiGuardrails) {
        setAiGuardrails({
          tone: bundle.aiGuardrails.tone || DEFAULT_GUARDRAILS.tone,
          strictRefusalRule:
            bundle.aiGuardrails.strictRefusalRule || DEFAULT_GUARDRAILS.strictRefusalRule,
        });
      }
    } catch {
      showToast('No pudimos cargar la configuración desde Firestore.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSaveStore = async (e) => {
    e.preventDefault();
    const messages = storeForm.announcementsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      setSaving(true);
      await saveStorePublicConfig({
        announcementMessages:
          messages.length > 0 ? messages : DEFAULT_STORE_CONFIG.announcementMessages,
        freeShippingThreshold: Math.max(0, Math.round(Number(storeForm.freeShippingThreshold) || 0)),
        installmentsCount: Math.max(1, Math.round(Number(storeForm.installmentsCount) || 3)),
        transferDiscountPct: Math.min(
          50,
          Math.max(0, Math.round(Number(storeForm.transferDiscountPct) || 0))
        ),
        whatsappNumber: storeForm.whatsappNumber.trim(),
        instagramHandle: storeForm.instagramHandle.trim(),
        legalInfo: storeForm.legalInfo.trim(),
      });
      await refreshCatalog();
      showToast('Configuración de tienda guardada ♡');
    } catch {
      showToast('No se pudo guardar la configuración.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveCoupon({
        code: couponForm.code,
        discountPct: couponForm.discountPct,
        minAmount: couponForm.minAmount,
        description: couponForm.description,
        active: true,
      });
      setCouponForm({ code: '', discountPct: '10', minAmount: '0', description: '' });
      showToast('Cupón guardado ♡');
      await loadSettings();
    } catch (err) {
      showToast(err.message || 'No se pudo guardar el cupón.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveShippingRate(rateForm);
      setRateForm({
        id: '',
        label: '',
        carrier: '',
        serviceType: 'domicilio',
        localCost: '4900',
        nationalCost: '6900',
        estimatedDays: '3 a 6 días hábiles',
        onlyLocal: false,
        freeEligible: true,
        order: shippingRates.length + 1,
      });
      showToast('Tarifa de envío guardada ♡');
      await loadSettings();
    } catch (err) {
      showToast(err.message || 'No se pudo guardar la tarifa de envío.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAi = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveAiKnowledgeSettings({
        policies: {
          storeName: aiPolicies.storeName.trim(),
          location: aiPolicies.location.trim(),
          mendozaShippingNote: aiPolicies.mendozaShippingNote.trim(),
          shipping: {
            dispatchTime: aiPolicies.dispatchTime.trim(),
            freeShippingFrom: Number(storeForm.freeShippingThreshold) || 60000,
          },
          policies: {
            exchanges: aiPolicies.exchanges.trim(),
            withdrawal: aiPolicies.withdrawal.trim(),
            welcomeCoupon: aiPolicies.welcomeCoupon.trim(),
          },
        },
        guardrails: {
          tone: aiGuardrails.tone.trim(),
          strictRefusalRule: aiGuardrails.strictRefusalRule.trim(),
        },
      });
      showToast('Base privada del Asistente IA actualizada ♡');
    } catch {
      showToast('No se pudo guardar la configuración de IA.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Ajustes generales</span>
        <h1 className="mt-1 text-3xl font-light text-ink">Tienda, cupones e IA</h1>
      </div>

      {/* Selector de pestañas */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'store', label: 'Tienda pública', icon: Sliders },
          { id: 'shipping', label: 'Envíos', icon: Truck },
          { id: 'coupons', label: 'Cupones', icon: Tag },
          { id: 'ai', label: 'Base privada IA', icon: Bot },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
              tab === id
                ? 'bg-lila text-white font-medium'
                : 'border border-line bg-white text-ink-soft hover:text-ink'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-[24px] border border-line bg-white p-10 text-center text-sm text-ink-soft">
          Cargando configuración…
        </div>
      ) : (
        <>
          {/* TAB 1: TIENDA */}
          {tab === 'store' && (
            <form
              onSubmit={handleSaveStore}
              className="rounded-[24px] border border-line bg-white p-6 sm:p-8 space-y-5"
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cfg-free">
                    Envío gratis desde ARS (0 = desactivado)
                  </label>
                  <input
                    id="cfg-free"
                    type="number"
                    min={0}
                    value={storeForm.freeShippingThreshold}
                    onChange={(e) =>
                      setStoreForm((f) => ({ ...f, freeShippingThreshold: e.target.value }))
                    }
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cfg-inst">
                    Cuotas sin interés
                  </label>
                  <input
                    id="cfg-inst"
                    type="number"
                    min={1}
                    max={12}
                    value={storeForm.installmentsCount}
                    onChange={(e) =>
                      setStoreForm((f) => ({ ...f, installmentsCount: e.target.value }))
                    }
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cfg-tr">
                    % OFF transferencia
                  </label>
                  <input
                    id="cfg-tr"
                    type="number"
                    min={0}
                    max={50}
                    value={storeForm.transferDiscountPct}
                    onChange={(e) =>
                      setStoreForm((f) => ({ ...f, transferDiscountPct: e.target.value }))
                    }
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
              </div>

              <div>
                <label className="eyebrow block mb-1.5" htmlFor="cfg-ann">
                  Mensajes de la barra superior (uno por línea)
                </label>
                <textarea
                  id="cfg-ann"
                  rows={3}
                  value={storeForm.announcementsText}
                  onChange={(e) =>
                    setStoreForm((f) => ({ ...f, announcementsText: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-line bg-crema/40 px-4 py-3 text-sm outline-none focus:border-lila"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cfg-wa">
                    WhatsApp (ej: 5492610000000)
                  </label>
                  <input
                    id="cfg-wa"
                    value={storeForm.whatsappNumber}
                    onChange={(e) =>
                      setStoreForm((f) => ({ ...f, whatsappNumber: e.target.value }))
                    }
                    placeholder="549261..."
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cfg-ig">
                    Usuario Instagram
                  </label>
                  <input
                    id="cfg-ig"
                    value={storeForm.instagramHandle}
                    onChange={(e) =>
                      setStoreForm((f) => ({ ...f, instagramHandle: e.target.value }))
                    }
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
              </div>

              <div>
                <label className="eyebrow block mb-1.5" htmlFor="cfg-legal">
                  Pie legal / CUIT
                </label>
                <input
                  id="cfg-legal"
                  value={storeForm.legalInfo}
                  onChange={(e) => setStoreForm((f) => ({ ...f, legalInfo: e.target.value }))}
                  className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="btn btn-main">
                  <Save size={15} />
                  {saving ? 'Guardando…' : 'Guardar configuración'}
                </button>
              </div>
            </form>
          )}

          {/* TAB: ENVÍOS */}
          {tab === 'shipping' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveRate}
                className="rounded-[24px] border border-line bg-crema/70 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-medium text-ink">
                    {rateForm.id ? 'Editar tarifa de envío' : 'Agregar opción de envío'}
                  </h2>
                  {rateForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setRateForm({
                          id: '',
                          label: '',
                          carrier: '',
                          serviceType: 'domicilio',
                          localCost: '4900',
                          nationalCost: '6900',
                          estimatedDays: '3 a 6 días hábiles',
                          onlyLocal: false,
                          freeEligible: true,
                          order: shippingRates.length + 1,
                        })
                      }
                      className="text-xs underline text-ink-soft"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="eyebrow block mb-1.5" htmlFor="sh-label">
                      Nombre visible *
                    </label>
                    <input
                      id="sh-label"
                      required
                      value={rateForm.label}
                      onChange={(e) => setRateForm((f) => ({ ...f, label: e.target.value }))}
                      placeholder="Ej: Correo Argentino · a domicilio"
                      className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="sh-type">
                      Modalidad
                    </label>
                    <select
                      id="sh-type"
                      value={rateForm.serviceType}
                      onChange={(e) => setRateForm((f) => ({ ...f, serviceType: e.target.value }))}
                      className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                    >
                      <option value="domicilio">A domicilio</option>
                      <option value="sucursal">A sucursal</option>
                      <option value="retiro">Retiro en local</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="sh-loc">
                      Costo Mendoza ARS (CP 5500–5699)
                    </label>
                    <input
                      id="sh-loc"
                      type="number"
                      min={0}
                      value={rateForm.localCost}
                      onChange={(e) => setRateForm((f) => ({ ...f, localCost: e.target.value }))}
                      className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="sh-nat">
                      Costo Resto del país ARS
                    </label>
                    <input
                      id="sh-nat"
                      type="number"
                      min={0}
                      value={rateForm.nationalCost}
                      onChange={(e) => setRateForm((f) => ({ ...f, nationalCost: e.target.value }))}
                      className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                  <div>
                    <label className="eyebrow block mb-1.5" htmlFor="sh-days">
                      Plazo estimado
                    </label>
                    <input
                      id="sh-days"
                      value={rateForm.estimatedDays}
                      onChange={(e) => setRateForm((f) => ({ ...f, estimatedDays: e.target.value }))}
                      placeholder="3 a 6 días hábiles"
                      className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex flex-wrap gap-5">
                    <label className="check" style={{ marginTop: 0 }}>
                      <input
                        type="checkbox"
                        checked={rateForm.onlyLocal}
                        onChange={(e) => setRateForm((f) => ({ ...f, onlyLocal: e.target.checked }))}
                      />
                      Solo visible para Mendoza (CP 5500–5699)
                    </label>
                    <label className="check" style={{ marginTop: 0 }}>
                      <input
                        type="checkbox"
                        checked={rateForm.freeEligible}
                        onChange={(e) =>
                          setRateForm((f) => ({ ...f, freeEligible: e.target.checked }))
                        }
                      />
                      Aplica envío gratis por monto mínimo
                    </label>
                  </div>

                  <button type="submit" disabled={saving} className="btn btn-main">
                    <Save size={15} />
                    {saving ? 'Guardando…' : rateForm.id ? 'Actualizar tarifa' : 'Guardar tarifa'}
                  </button>
                </div>
              </form>

              <div className="rounded-[24px] border border-line bg-white divide-y divide-line">
                {shippingRates.length === 0 ? (
                  <p className="p-8 text-center text-sm text-ink-soft">
                    No hay tarifas personalizadas aún (se usan los valores base hasta que guardes la
                    primera o corras el seed).
                  </p>
                ) : (
                  shippingRates.map((r) => (
                    <div
                      key={r.id}
                      className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium text-ink">{r.label}</p>
                        <p className="text-xs text-ink-soft">
                          Mendoza: {r.localCost === 0 ? 'Gratis' : formatMoney(r.localCost)} ·
                          Nacional:{' '}
                          {r.onlyLocal
                            ? 'Solo local'
                            : r.nationalCost === 0
                              ? 'Gratis'
                              : formatMoney(r.nationalCost)}
                          {r.estimatedDays ? ` · ${r.estimatedDays}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            r.active !== false
                              ? 'bg-salvia-soft text-salvia-deep'
                              : 'bg-line/70 text-ink-soft'
                          }`}
                        >
                          {r.active !== false ? 'Activa' : 'Pausada'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRateForm({
                              id: r.id,
                              label: r.label || '',
                              carrier: r.carrier || '',
                              serviceType: r.serviceType || 'domicilio',
                              localCost: String(r.localCost ?? 0),
                              nationalCost: String(r.nationalCost ?? 0),
                              estimatedDays: r.estimatedDays || '',
                              onlyLocal: Boolean(r.onlyLocal),
                              freeEligible: r.freeEligible !== false,
                              order: r.order ?? 1,
                            })
                          }
                          className="p-2 rounded-full hover:bg-lila-soft text-ink-soft"
                          title="Editar tarifa"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleShippingRateActive(r.id, r.active === false);
                            showToast(r.active === false ? 'Tarifa activada ♡' : 'Tarifa pausada');
                            loadSettings();
                          }}
                          className="p-2 rounded-full hover:bg-lila-soft text-ink-soft"
                          title={r.active === false ? 'Activar' : 'Pausar'}
                        >
                          {r.active === false ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteShippingRate(r.id);
                            showToast('Tarifa eliminada');
                            loadSettings();
                          }}
                          className="p-2 rounded-full hover:bg-terra-soft text-ink-soft hover:text-terra"
                          title="Eliminar tarifa"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CUPONES */}
          {tab === 'coupons' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateCoupon}
                className="rounded-[24px] border border-line bg-crema/70 p-6 grid gap-4 sm:grid-cols-4 items-end"
              >
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cp-code">
                    Código *
                  </label>
                  <input
                    id="cp-code"
                    required
                    value={couponForm.code}
                    onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value }))}
                    placeholder="BIENVENIDA5"
                    className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm uppercase outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cp-pct">
                    % Descuento *
                  </label>
                  <input
                    id="cp-pct"
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={couponForm.discountPct}
                    onChange={(e) => setCouponForm((f) => ({ ...f, discountPct: e.target.value }))}
                    className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="cp-min">
                    Compra mínima ARS
                  </label>
                  <input
                    id="cp-min"
                    type="number"
                    min={0}
                    value={couponForm.minAmount}
                    onChange={(e) => setCouponForm((f) => ({ ...f, minAmount: e.target.value }))}
                    className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-main"
                  style={{ padding: '11px 18px' }}
                >
                  <Plus size={15} />
                  Agregar cupón
                </button>
              </form>

              <div className="rounded-[24px] border border-line bg-white divide-y divide-line">
                {coupons.length === 0 ? (
                  <p className="p-8 text-center text-sm text-ink-soft">
                    No hay cupones cargados aún.
                  </p>
                ) : (
                  coupons.map((c) => (
                    <div
                      key={c.id}
                      className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium text-ink tracking-wider">
                          {c.code}{' '}
                          <span className="ml-2 rounded-full bg-lila-soft px-2.5 py-0.5 text-xs text-lila-deep tracking-normal">
                            -{c.discountPct}%
                          </span>
                        </p>
                        <p className="text-xs text-ink-soft">
                          Mínimo: {formatMoney(c.minAmount || 0)}
                          {c.description ? ` · ${c.description}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            c.active
                              ? 'bg-salvia-soft text-salvia-deep'
                              : 'bg-line/70 text-ink-soft'
                          }`}
                        >
                          {c.active ? 'Activo' : 'Pausado'}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleCouponActive(c.id, !c.active);
                            showToast(c.active ? 'Cupón pausado' : 'Cupón activado ♡');
                            loadSettings();
                          }}
                          className="p-2 rounded-full hover:bg-lila-soft text-ink-soft"
                          title={c.active ? 'Pausar' : 'Activar'}
                        >
                          {c.active ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteCoupon(c.id);
                            showToast('Cupón eliminado');
                            loadSettings();
                          }}
                          className="p-2 rounded-full hover:bg-terra-soft text-ink-soft hover:text-terra"
                          title="Eliminar cupón"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BASE PRIVADA IA */}
          {tab === 'ai' && (
            <form
              onSubmit={handleSaveAi}
              className="rounded-[24px] border border-line bg-white p-6 sm:p-8 space-y-5"
            >
              <div className="rounded-2xl bg-lila-soft/60 px-4 py-3 text-xs text-ink">
                Esta información se guarda en la colección privada <code>ai_knowledge</code>{' '}
                (bloqueada al público en <code>firestore.rules</code>) y alimenta al asistente
                Gemini Flash junto con el catálogo y precios actualizados.
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="ai-loc">
                    Ubicación / Retiro
                  </label>
                  <input
                    id="ai-loc"
                    value={aiPolicies.location}
                    onChange={(e) => setAiPolicies((p) => ({ ...p, location: e.target.value }))}
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
                <div>
                  <label className="eyebrow block mb-1.5" htmlFor="ai-disp">
                    Plazo de despacho
                  </label>
                  <input
                    id="ai-disp"
                    value={aiPolicies.dispatchTime}
                    onChange={(e) => setAiPolicies((p) => ({ ...p, dispatchTime: e.target.value }))}
                    className="w-full rounded-full border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                  />
                </div>
              </div>

              <div>
                <label className="eyebrow block mb-1.5" htmlFor="ai-exch">
                  Política de cambios
                </label>
                <textarea
                  id="ai-exch"
                  rows={2}
                  value={aiPolicies.exchanges}
                  onChange={(e) => setAiPolicies((p) => ({ ...p, exchanges: e.target.value }))}
                  className="w-full rounded-2xl border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                />
              </div>

              <div>
                <label className="eyebrow block mb-1.5" htmlFor="ai-tone">
                  Tono de atención del asistente
                </label>
                <textarea
                  id="ai-tone"
                  rows={2}
                  value={aiGuardrails.tone}
                  onChange={(e) => setAiGuardrails((g) => ({ ...g, tone: e.target.value }))}
                  className="w-full rounded-2xl border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                />
              </div>

              <div>
                <label className="eyebrow block mb-1.5" htmlFor="ai-refuse">
                  Regla estricta fuera de dominio (guardrail)
                </label>
                <textarea
                  id="ai-refuse"
                  rows={3}
                  value={aiGuardrails.strictRefusalRule}
                  onChange={(e) =>
                    setAiGuardrails((g) => ({ ...g, strictRefusalRule: e.target.value }))
                  }
                  className="w-full rounded-2xl border border-line bg-crema/40 px-4 py-2.5 text-sm outline-none focus:border-lila"
                />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="btn btn-main">
                  <Save size={15} />
                  {saving ? 'Guardando…' : 'Guardar conocimiento IA'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
