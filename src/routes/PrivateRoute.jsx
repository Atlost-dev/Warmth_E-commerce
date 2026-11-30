import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export default function PrivateRoute({ children, soloClientes = false }) {
    const { estaAutenticado, esAdmin } = useAuth();
    const location = useLocation();

    if (!estaAutenticado) {
        return <Navigate to="/auth" replace state={{ desde: location.pathname }} />;
    }

    if (soloClientes && esAdmin) {
        return <Navigate to="/admin" replace />;
    }

    return children;
}
