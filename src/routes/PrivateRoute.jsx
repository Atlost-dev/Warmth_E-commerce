import {Navigate, useLocation} from 'react-router';
import { useAuth } from '../hooks/useAuth';

export default function PrivateRoute({ children }) {
    const {estaAutenticado} = useAuth();
    const location = useLocation();

    if (!estaAutenticado) {
        return <Navigate to ="/auth" replace state ={{ desde: 
            location.pathname}} />;
    }

    return children;
}