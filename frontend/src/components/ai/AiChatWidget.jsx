import { ArrowUpRight, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../../data/assets';
import { sendAiChatMessage } from '../../services/aiService';
import { formatMoney } from '../../utils/format';

const QUICK_PROMPTS = [
  'Tengo un bebé de 3 meses y necesito baberos, ¿hay y en qué precio?',
  '¿Cómo funcionan los envíos y cuánto salen?',
  '¿Qué medios de pago y descuentos tienen?',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'model',
  text: '¡Hola! Soy el asistente de Anette ma petite ♡ Contame qué estás buscando (edad del bebé, prenda, baberos, juguetes, precios o envíos) y te ayudo al instante.',
  products: [],
};

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 200);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  const sendMessage = async (rawText) => {
    const clean = String(rawText || '').trim();
    if (!clean || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      products: [],
    };

    const nextHistory = [...messages.filter((m) => m.id !== 'welcome'), userMsg];
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const data = await sendAiChatMessage({
        message: clean,
        history: nextHistory.slice(0, -1),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply || '¿En qué más te puedo ayudar con tu compra? ♡',
          products: Array.isArray(data.recommendedProducts) ? data.recommendedProducts : [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'model',
          text:
            err?.message ||
            'Ahora mismo no pude conectarme con el asistente. Probá nuevamente en unos instantes ♡',
          products: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[75] flex flex-col items-end">
      {open && (
        <section
          aria-label="Asistente virtual Anette ma petite"
          className="mb-3 w-[min(370px,calc(100vw-24px))] h-[min(540px,calc(100vh-110px))] rounded-[26px] border border-line bg-bg shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 border-b border-line bg-crema px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-10 w-10 rounded-full bg-white border border-line grid place-items-center overflow-hidden shrink-0">
                <img
                  src={ASSETS.critters.essentials}
                  alt=""
                  aria-hidden="true"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink flex items-center gap-1.5">
                  Asistente Anette <Sparkles size={13} className="text-lila-deep" />
                </p>
                <p className="text-[11px] text-ink-soft truncate">
                  Precios, talles, stock y envíos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar asistente"
              className="h-8 w-8 rounded-full grid place-items-center hover:bg-lila-soft text-ink"
            >
              <X size={17} />
            </button>
          </header>

          {/* Mensajes */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-bg">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-lila text-white rounded-br-sm'
                        : 'bg-white border border-line text-ink rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Tarjetas clicables de productos verificados desde el catálogo */}
                  {!isUser && msg.products?.length > 0 && (
                    <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                      {msg.products.map((prod) => (
                        <Link
                          key={prod.id}
                          to={prod.url}
                          onClick={() => {
                            if (window.innerWidth < 768) setOpen(false);
                          }}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-crema/75 px-3.5 py-2.5 text-xs hover:border-lila transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-ink truncate">{prod.name}</p>
                            <p className="text-[11px] text-ink-soft">
                              {formatMoney(prod.price)}
                              {prod.transferPrice
                                ? ` · ${formatMoney(prod.transferPrice)} transf.`
                                : ''}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-0.5 text-lila-deep font-medium shrink-0">
                            Ver <ArrowUpRight size={13} />
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Sugerencias rápidas al inicio */}
            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-line bg-crema/70 px-3 py-1.5 text-left text-xs text-ink hover:border-lila hover:bg-lila-soft/60 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2 text-xs text-ink-soft">
                  Consultando catálogo…
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-line bg-crema/70 p-3 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              disabled={sending}
              placeholder="Preguntá por talles, precios, envíos…"
              aria-label="Escribir consulta al asistente"
              className="flex-1 rounded-full border border-line bg-white px-4 py-2 text-xs outline-none focus:border-lila min-w-0"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Enviar mensaje"
              className="h-9 w-9 rounded-full bg-lila text-white grid place-items-center hover:bg-lila-deep disabled:opacity-40 shrink-0 transition-colors"
            >
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      {/* Botón flotante */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Cerrar chat de atención' : 'Abrir asistente de atención al cliente'}
        aria-expanded={open}
        className="btn-main shadow-lg flex items-center gap-2.5 rounded-full px-4 py-3 text-xs uppercase tracking-[0.16em] text-white transition-transform hover:scale-[1.03]"
      >
        {open ? <X size={18} /> : <MessageCircle size={18} />}
        <span className="hidden sm:inline">{open ? 'Cerrar' : '¿Te ayudamos?'}</span>
      </button>
    </div>
  );
}
