import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ASSETS } from '../../data/assets';
import { CloseIcon } from './Doodles';

const STORAGE_KEY = 'anette_pop_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WELCOME_COUPON = 'BIENVENIDA5';

export function NewsletterPopup({ onSubscribe }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const emailInputRef = useRef(null);
  const navigate = useNavigate();

  const rememberSeen = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  };

  const closePopup = useCallback(() => {
    setOpen(false);
    rememberSeen();
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }

    if (seen) return undefined;
    const openTimer = window.setTimeout(() => {
      setOpen(true);
    }, 2200);
    return () => window.clearTimeout(openTimer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => emailInputRef.current?.focus(), 500);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closePopup();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closePopup]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('Revisá tu correo, parece incompleto.');
      return;
    }
    if (!accepted) {
      setErrorMsg('Necesitamos que aceptes la política de privacidad.');
      return;
    }

    setErrorMsg('');
    rememberSeen();
    try {
      if (onSubscribe) {
        await onSubscribe({ email: cleanEmail, source: 'popup' });
      }
      setSubscribedEmail(cleanEmail);
    } catch {
      setErrorMsg('No pudimos guardar tu correo. Intentá nuevamente.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(WELCOME_COUPON);
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  const handleStartShopping = () => {
    closePopup();
    navigate('/#esenciales');
    window.setTimeout(() => {
      document.getElementById('esenciales')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <>
      <div className={`pop-scrim ${open ? 'on' : ''}`} onClick={closePopup} aria-hidden={!open} />

      <div
        className={`pop ${open ? 'on' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popTitle"
        aria-hidden={!open}
      >
        <button type="button" className="pop-x" aria-label="Cerrar" onClick={closePopup}>
          <CloseIcon />
        </button>

        <div className="pop-art">
          <div className="pop-arch">
            <img src={ASSETS.critters.popup} alt="" aria-hidden="true" />
          </div>
        </div>

        <div className="pop-body">
          {subscribedEmail ? (
            <>
              <span className="eyebrow">¡Ya sos parte!</span>
              <h3 id="popTitle">
                Tu <b>5% OFF</b>
                <br />
                te está esperando
              </h3>
              <p>
                Usá este código al finalizar tu primera compra. También te lo enviamos a{' '}
                {subscribedEmail}.
              </p>
              <div className="pop-code">
                <b>{WELCOME_COUPON}</b>
                <button type="button" onClick={handleCopy}>
                  {copied ? '¡Copiado!' : 'Copiar'}
                </button>
              </div>
              <button
                type="button"
                className="btn btn-main"
                style={{ width: '100%', marginTop: 14 }}
                onClick={handleStartShopping}
              >
                Empezar a comprar
              </button>
            </>
          ) : (
            <>
              <span className="eyebrow">Bienvenida a Anette</span>
              <h3 id="popTitle">
                <b>5% OFF</b>
                <br />
                en tu primera compra
              </h3>
              <p>
                Suscribite al newsletter y recibí tu código. Además, te contamos primero de las
                nuevas colecciones.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  aria-label="Email"
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                  />
                  Acepto recibir novedades y la política de privacidad.
                </label>
                <div className={`form-msg ${errorMsg ? 'err' : ''}`}>{errorMsg}</div>
                <button className="btn btn-main" type="submit">
                  Quiero mi 5% off
                </button>
              </form>

              <button type="button" className="pop-no" onClick={closePopup}>
                No, gracias
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
