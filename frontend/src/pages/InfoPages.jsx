import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckIcon } from '../components/common/Doodles';
import { InfoPageLayout } from '../components/common/InfoPageLayout';
import { ShippingCalculator } from '../components/product/ShippingCalculator';
import { useShop } from '../context/shopStore';
import { formatMoney } from '../utils/format';

const FAQ_ITEMS = [
  {
    q: '¿Cuáles son los medios de pago disponibles?',
    a: 'Aceptamos tarjetas de crédito y débito (VISA, Mastercard, AMEX) con 3 cuotas sin interés, Mercado Pago y transferencia bancaria con 10% OFF adicional.',
  },
  {
    q: '¿Cuánto demora en llegar mi pedido?',
    a: 'Preparamos y despachamos tu compra dentro de las 24 a 48 horas hábiles. Los tiempos de entrega dependen del correo elegido y tu código postal (habitualmente entre 2 y 6 días hábiles).',
  },
  {
    q: '¿Cómo sé qué talle elegir para mi bebé?',
    a: 'Cada bebé crece a su ritmo; te recomendamos revisar nuestra Guía de talles por altura y peso orientativo. Si estás entre dos talles, siempre sugerimos elegir el más grande para mayor comodidad.',
  },
  {
    q: '¿Los cambios tienen costo?',
    a: 'Los cambios dentro de los 30 días corridos no tienen cargo de gestión. La prenda debe estar sin uso, sin lavar y en su empaque original.',
  },
  {
    q: '¿Cómo lavo las prendas de algodón orgánico y lino?',
    a: 'Lavalas del revés, en agua fría con jabón neutro y sin blanqueadores. Secalas a la sombra para conservar la suavidad y los tonos naturales.',
  },
];

const SIZE_TABLE = [
  { size: '0-3M', weight: '3,5 – 5,5 kg', height: '50 – 60 cm', length: '36 cm' },
  { size: '3-6M', weight: '5,5 – 7,5 kg', height: '60 – 68 cm', length: '39 cm' },
  { size: '6-9M', weight: '7,5 – 9,0 kg', height: '68 – 74 cm', length: '42 cm' },
  { size: '9-12M', weight: '9,0 – 10,5 kg', height: '74 – 80 cm', length: '45 cm' },
  { size: '12-18M', weight: '10,5 – 12,5 kg', height: '80 – 86 cm', length: '48 cm' },
];

export function ReturnsPage() {
  return (
    <InfoPageLayout
      crumb="Cambios y devoluciones"
      titleLead="Cambios y"
      titleHighlight="devoluciones"
      subtitle="Queremos que disfrutes cada prenda. Tenés 30 días para cambiar sin complicaciones."
      garlandVariant="lila"
    >
      <div className="space-y-6 rounded-[24px] border border-line bg-crema/70 p-7 sm:p-10">
        <div>
          <span className="eyebrow">Plazo y condiciones</span>
          <h3 className="mt-2 text-2xl font-light">Cambios sin cargo dentro de los 30 días</h3>
          <p className="mt-2 text-[15px] text-ink-soft">
            Podés cambiar cualquier producto por talle, color u otro artículo disponible en la
            tienda dentro de los 30 días corridos desde que recibiste tu pedido.
          </p>
        </div>

        <ul className="checks">
          <li>
            <CheckIcon />
            La prenda debe encontrarse sin uso, sin lavado y con su etiqueta y bolsa original.
          </li>
          <li>
            <CheckIcon />
            Por razones de higiene, artículos de lactancia abiertos o mordillos sin sello no admiten
            cambio salvo falla de fábrica.
          </li>
          <li>
            <CheckIcon />
            Si retiraste en Mendoza, podés realizar el cambio directamente coordinando horario.
          </li>
        </ul>

        <div className="rounded-2xl border border-dashed border-brown/35 bg-white/80 p-5 text-sm text-ink-soft">
          ¿Querés cancelar una compra reciente? Recordá que contás con el{' '}
          <Link to="/arrepentimiento" className="underline text-ink">
            Botón de arrepentimiento
          </Link>{' '}
          dentro de los 10 días corridos desde la entrega.
        </div>
      </div>
    </InfoPageLayout>
  );
}

export function ShippingInfoPage() {
  const { freeShippingThreshold } = useShop();

  return (
    <InfoPageLayout
      crumb="Envíos y entregas"
      titleLead="Envíos y"
      titleHighlight="entregas"
      subtitle={`Despachamos a todo el país en 24–48 h hábiles. Envío gratis desde ${formatMoney(freeShippingThreshold)}.`}
      highlightColor="var(--salvia-soft)"
    >
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: 'Correo Argentino',
              desc: 'Envío a domicilio en todo el país con código de seguimiento online.',
            },
            {
              title: 'Andreani',
              desc: 'Entrega en la sucursal más cercana a tu código postal.',
            },
            {
              title: 'Retiro en Mendoza',
              desc: 'Retirá tu pedido sin costo coordinando día y franja horaria.',
            },
          ].map((opt) => (
            <div
              key={opt.title}
              className="rounded-[22px] border border-line bg-crema/70 p-5"
            >
              <h3 className="text-base font-medium text-ink">{opt.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{opt.desc}</p>
            </div>
          ))}
        </div>

        <ShippingCalculator productId="shipping-info" />
      </div>
    </InfoPageLayout>
  );
}

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <InfoPageLayout
      crumb="Preguntas frecuentes"
      titleLead="Preguntas"
      titleHighlight="frecuentes"
      subtitle="Todo lo que necesitás saber antes de hacer tu pedido."
      garlandVariant="lila"
      highlightColor="var(--terra-soft)"
    >
      <div className="acc" style={{ marginTop: 0, maxWidth: '100%' }}>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className={`acc-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              >
                {item.q}
                <span className="pm">+</span>
              </button>
              <div className="acc-body">
                <div>
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </InfoPageLayout>
  );
}

export function SizeGuidePage() {
  return (
    <InfoPageLayout
      crumb="Guía de talles"
      titleLead="Guía de"
      titleHighlight="talles"
      subtitle="Referencias orientativas para indumentaria de 0 a 18 meses."
      highlightColor="var(--salvia-soft)"
    >
      <div className="rounded-[24px] border border-line bg-crema/70 p-6 sm:p-9">
        <div className="overflow-x-auto">
          <table className="spec w-full text-left">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.18em] text-ink-soft">
                <th className="py-3 pr-4 font-medium">Talle</th>
                <th className="py-3 pr-4 font-medium">Peso aprox.</th>
                <th className="py-3 pr-4 font-medium">Altura</th>
                <th className="py-3 font-medium">Largo body</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_TABLE.map((row) => (
                <tr key={row.size}>
                  <td style={{ color: 'var(--ink)', fontWeight: 500, width: 'auto' }}>
                    {row.size}
                  </td>
                  <td>{row.weight}</td>
                  <td>{row.height}</td>
                  <td>{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-sm text-ink-soft">
          Tip Anette ♡: nuestras fibras nobles tienen un calce cómodo pensado para el movimiento del
          bebé. Si dudás entre dos talles, elegí el siguiente para aprovechar la prenda más tiempo.
        </p>
      </div>
    </InfoPageLayout>
  );
}

export function WithdrawalPage() {
  const [form, setForm] = useState({ orderNumber: '', name: '', email: '', reason: '' });
  const [error, setError] = useState('');
  const [ticketCode, setTicketCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const orderNumber = form.orderNumber.trim();
    const name = form.name.trim();
    const email = form.email.trim();

    if (!orderNumber || !name) {
      setError('Completá tu nombre y el número de pedido.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Ingresá un correo electrónico válido.');
      return;
    }

    setError('');
    const code = `ARR-${Date.now().toString().slice(-6)}`;
    setTicketCode(code);
  };

  return (
    <InfoPageLayout
      crumb="Botón de arrepentimiento"
      titleLead="Botón de"
      titleHighlight="arrepentimiento"
      subtitle="Conforme a la Resolución 424/2020 (Defensa del Consumidor), tenés 10 días corridos desde la recepción."
      garlandVariant="lila"
    >
      <div className="rounded-[24px] border border-dashed border-brown/40 bg-crema/70 p-7 sm:p-10">
        {ticketCode ? (
          <div className="space-y-3 text-center">
            <span className="eyebrow">Solicitud registrada</span>
            <h3 className="text-2xl font-light">Recibimos tu pedido de cancelación</h3>
            <p className="text-sm text-ink-soft">
              Tu código de gestión es <b className="text-ink">{ticketCode}</b>. Nos comunicaremos
              dentro de las próximas 24 horas hábiles a <b className="text-ink">{form.email}</b>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="eyebrow block mb-2" htmlFor="arr-order">
                Número de pedido *
              </label>
              <input
                id="arr-order"
                value={form.orderNumber}
                onChange={(e) => setForm((f) => ({ ...f, orderNumber: e.target.value }))}
                placeholder="Ej: AMP-1042"
                className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
              />
            </div>

            <div>
              <label className="eyebrow block mb-2" htmlFor="arr-name">
                Nombre y apellido *
              </label>
              <input
                id="arr-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Tu nombre completo"
                className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
              />
            </div>

            <div>
              <label className="eyebrow block mb-2" htmlFor="arr-email">
                Email de compra *
              </label>
              <input
                id="arr-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="tu@correo.com"
                className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
              />
            </div>

            <div>
              <label className="eyebrow block mb-2" htmlFor="arr-reason">
                Motivo (opcional)
              </label>
              <textarea
                id="arr-reason"
                rows={3}
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                placeholder="Podés contarnos brevemente el motivo si lo deseás"
                className="w-full rounded-2xl border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
              />
            </div>

            {error && <div className="form-msg err">{error}</div>}

            <button type="submit" className="btn btn-main w-full">
              Enviar solicitud de arrepentimiento
            </button>
          </form>
        )}
      </div>
    </InfoPageLayout>
  );
}
