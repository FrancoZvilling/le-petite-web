import { useState } from 'react';
import { ASSETS } from '../../data/assets';
import { InstagramIcon, SolidHeartIcon } from '../common/Doodles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SocialNewsletterSection({ onSubscribe }) {
  const [email, setEmail] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFeedback({ type: 'err', text: 'Revisá tu correo, parece incompleto.' });
      return;
    }
    if (!accepted) {
      setFeedback({ type: 'err', text: 'Necesitamos que aceptes la política de privacidad.' });
      return;
    }

    try {
      setSubmitting(true);
      if (onSubscribe) {
        await onSubscribe({ email: cleanEmail, source: 'home' });
      }
      setFeedback({ type: 'ok', text: '¡Listo! Ya sos parte de la familia Anette ♡' });
      setEmail('');
      setAccepted(false);
    } catch {
      setFeedback({ type: 'err', text: 'No pudimos guardar tu suscripción. Intentá de nuevo.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="social pattern blush">
      <div className="wrap social-grid">
        <div className="reveal">
          <div className="ig-head">
            <InstagramIcon />
            <span className="hand">seguinos en Instagram · @anettemapetite</span>
          </div>

          <div className="ig-grid">
            {ASSETS.instagram.map((src, idx) => (
              <a
                key={`${src}-${idx}`}
                href="https://instagram.com/anettemapetite"
                target="_blank"
                rel="noopener noreferrer"
                className="ig"
                aria-label="Ver publicación en Instagram"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: '50% 30%' }}
                />
                <span className="ig-heart">
                  <SolidHeartIcon />
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="news-frame reveal">
          <img
            className="critter c-news"
            src={ASSETS.critters.newsletter}
            alt=""
            aria-hidden="true"
          />
          <div className="news">
            <span className="eyebrow">Novedades y lanzamientos</span>
            <h3>Enterate primero de las nuevas colecciones</h3>
            <p>Dejanos tu correo. Prometemos pocos mails y muy lindos.</p>

            <form onSubmit={handleSubmit} noValidate>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                aria-label="Email"
              />
              <button className="btn btn-main" type="submit" disabled={submitting}>
                {submitting ? 'Enviando…' : 'Suscribirme'}
              </button>
            </form>

            <label className="check">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              Acepto recibir novedades y la política de privacidad.
            </label>

            <div className={`form-msg ${feedback.type}`}>{feedback.text}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
