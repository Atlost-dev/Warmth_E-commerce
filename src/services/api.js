import axios from 'axios';

// Claves de localStorage que comparte AuthContext
export const CLAVE_TOKEN = 'token';
export const CLAVE_USUARIO = 'usuario';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

// Adjuntar el JWT a cada petición si hay sesión
api.interceptors.request.use((config) => {
    const token = localStorage.getItem(CLAVE_TOKEN);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Token expirado o inválido: limpiar la sesión y mandar a /auth
api.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
        // Solo si se envió token: un 401 en el login (credenciales malas) lo maneja la vista
        const conToken = error.config?.headers?.Authorization;

        if (error.response?.status === 401 && conToken) {
            localStorage.removeItem(CLAVE_TOKEN);
            localStorage.removeItem(CLAVE_USUARIO);

            if (window.location.pathname !== '/auth') {
                window.location.assign('/auth');
            }
        }

        return Promise.reject(error);
    }
);

export default api;
