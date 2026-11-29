import api from './api';

// Registrar un nuevo cliente
export async function registrarUsuario(datos) {
    const respuesta = await api.post('/auth/registro', datos);
    return respuesta.data;
}

// Iniciar sesión con correo y contraseña
export async function iniciarSesionApi(credenciales) {
    const respuesta = await api.post('/auth/login', credenciales);
    return respuesta.data;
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
