import { Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

export default function AdminRoute({children}) {
    const {estaAutenticado, esAdmin} = useAuth();
    const location = useLocation();

    if(!estaAutenticado) {
        return <Navigate to ="/auth" replace state={{desde: 
            location.pathname}} />;
    }

    if (!esAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}