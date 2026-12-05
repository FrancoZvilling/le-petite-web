import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useShop } from '../context/shopStore';

export function CheckoutResultPage() {
  const [params] = useSearchParams();
  const { clearCart } = useShop();

  const status = params.get('status') || params.get('collection_status') || 'pending';
  const orderNumber = params.get('order') || '';

  useEffect(() => {
    if (status === 'approved' || status === 'pending') {
      clearCart();
    }
  }, [status, clearCart]);

  const config =
    status === 'approved'
      ? {
          icon: CheckCircle2,
          tone: 'text-salvia-deep',
          eyebrow: '¡Pago acreditado!',
          title: 'Gracias por tu compra ♡',
          desc: 'Recibimos tu pago correctamente. Vamos a preparar tu pedido con muchísimo cariño y te avisaremos cuando esté listo para despachar.',
        }
      : status === 'failure' || status === 'rejected'
        ? {
            icon: XCircle,
            tone: 'text-terra',
            eyebrow: 'No se pudo completar el pago',
            title: 'Tu compra quedó pendiente',
            desc: 'El pago fue rechazado o cancelado. Tu carrito sigue guardado por si querés intentar con otro medio de pago o transferencia bancaria.',
          }
        : {
            icon: Clock,
            tone: 'text-lila-deep',
            eyebrow: 'Pago en revisión',
            title: 'Estamos esperando la confirmación',
            desc: 'Tu pago está siendo procesado por Mercado Pago. Apenas se acredite te confirmaremos el despacho.',
          };

  const Icon = config.icon;

  return (
    <main className="sec">
      <div className="wrap max-w-xl">
        <div className="rounded-[28px] border border-line bg-crema/80 p-8 sm:p-10 text-center space-y-4">
          <Icon size={46} className={`mx-auto ${config.tone}`} />
          <span className="eyebrow block">{config.eyebrow}</span>
          <h1 className="text-3xl font-light text-ink">{config.title}</h1>
          {orderNumber && (
            <p className="text-sm text-ink">
              Número de pedido: <b>{orderNumber}</b>
            </p>
          )}
          <p className="text-sm text-ink-soft">{config.desc}</p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            {(status === 'failure' || status === 'rejected') && (
              <Link to="/checkout" className="btn btn-main">
                Intentar nuevamente
              </Link>
            )}
            <Link to="/" className="btn btn-out">
              Volver a la tienda
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
