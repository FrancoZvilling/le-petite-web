import { Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authStore';
import { ASSETS } from '../../data/assets';

function mapAuthError(error) {
  if (error?.code === 'auth/not-admin') {
    return 'Esta cuenta no cuenta con permisos de administrador.';
  }
  if (error?.code === 'auth/too-many-requests') {
    return 'Demasiados intentos fallidos. Esperá unos minutos antes de reintentar.';
  }
  // Mensaje genérico para no filtrar si el correo existe o no
  return 'Credenciales inválidas. Revisá tu correo y contraseña.';
}

export default function AdminLoginPage() {
  const { user, isAdmin, loading, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!loading && user && isAdmin) {
    const dest = location.state?.from?.pathname || '/admin';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Completá tu correo y contraseña.');
      return;
    }

    try {
      setSubmitting(true);
      await login(email, password);
      const dest = location.state?.from?.pathname || '/admin';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg px-5 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-crema/85 p-8 sm:p-10 shadow-sm">
        <div className="text-center mb-7">
          <img
            src={ASSETS.brand.logo}
            alt="Anette ma petite"
            className="mx-auto h-16 w-auto mb-4"
          />
          <span className="eyebrow inline-flex items-center gap-1.5">
            <Lock size={12} /> Panel de administración
          </span>
          <h1 className="mt-2 text-2xl font-light text-ink">Iniciar sesión</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="admin-email" className="eyebrow block mb-2">
              Correo electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@anettemapetite.com"
              className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="eyebrow block mb-2">
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-lila"
            />
          </div>

          {error && <p className="text-sm text-terra pt-1">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-main w-full mt-2"
          >
            {submitting ? 'Verificando…' : 'Ingresar al panel'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink">
            Volver a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}
