import api from './api';

// Registrar un nuevo cliente
export async function registrarUsuario(datos) {
    const respuesta = await api.post('/auth/registro', datos);
    return respuesta.data;
}

// Iniciar sesión con correo y contraseña
// La API responde { access_token, usuario }; el resto del front usa { token, usuario }
export async function iniciarSesionApi(credenciales) {
    const respuesta = await api.post('/auth/login', credenciales);
    const { access_token, ...resto } = respuesta.data;
    return { ...resto, token: access_token };
}

// Obtener los datos del usuario autenticado
export async function obtenerPerfil() {
    const respuesta = await api.get('/auth/perfil');
    return respuesta.data;
}

// Actualizar los datos personales del usuario autenticado
export async function actualizarPerfil(datos) {
    const respuesta = await api.put('/auth/perfil', datos);
    return respuesta.data;
}
