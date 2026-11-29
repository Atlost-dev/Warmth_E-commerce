import { createContext, useState } from 'react';
import { CLAVE_TOKEN, CLAVE_USUARIO } from '../services/api';
import { iniciarSesionApi, registrarUsuario } from '../services/authService';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

function leerUsuarioGuardado() {
    try {
        const guardado = localStorage.getItem(CLAVE_USUARIO);
        return guardado ? JSON.parse(guardado) : null;
    } catch {
        localStorage.removeItem(CLAVE_USUARIO);
        return null;
    }
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN));
    const [usuario, setUsuario] = useState(leerUsuarioGuardado);

    function guardarSesion(nuevoToken, nuevoUsuario) {
        if (nuevoToken) {
            localStorage.setItem(CLAVE_TOKEN, nuevoToken);
            setToken(nuevoToken);
        }
        if (nuevoUsuario) {
            localStorage.setItem(CLAVE_USUARIO, JSON.stringify(nuevoUsuario));
            setUsuario(nuevoUsuario);
        }
    }

    async function iniciarSesion(credenciales) {
        const data = await iniciarSesionApi(credenciales);
        if (!data?.token || !data?.usuario) {
            throw new Error('Respuesta de inicio de sesión inválida.');
        }
        guardarSesion(data.token, data.usuario);
        return data;
    }

    async function registrar(datos) {
        const data = await registrarUsuario(datos);
        if (data?.token && data?.usuario) {
            guardarSesion(data.token, data.usuario);
        }
        return data;
    }

    function actualizarUsuario(datosActualizados) {
        setUsuario((anterior) => {
            const nuevo = { ...anterior, ...datosActualizados };
            localStorage.setItem(CLAVE_USUARIO, JSON.stringify(nuevo));
            return nuevo;
        });
    }

    function cerrarSesion() {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_USUARIO);
        setToken(null);
        setUsuario(null);
    }

    const estaAutenticado = Boolean(token && usuario);
    const esAdmin = usuario?.rol?.toLowerCase() === 'administrador';

    const valor = {
        usuario,
        token,
        estaAutenticado,
        esAdmin,
        iniciarSesion,
        registrar,
        actualizarUsuario,
        cerrarSesion,
    };

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
}
