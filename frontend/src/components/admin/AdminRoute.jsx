import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authStore';

export function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg text-ink">
        <div className="text-center space-y-2">
          <span className="eyebrow">Anette ma petite</span>
          <p className="text-sm text-ink-soft">Verificando credenciales…</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
