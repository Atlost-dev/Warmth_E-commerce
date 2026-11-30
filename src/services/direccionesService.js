import api from './api';

// Obtener las direcciones guardadas del cliente autenticado
export async function obtenerDirecciones() {
    const respuesta = await api.get('/direcciones');
    return respuesta.data;
}

// Registrar una nueva dirección de envío
export async function crearDireccion(datos) {
    const respuesta = await api.post('/direcciones', datos);
    return respuesta.data;
}

// Actualizar una dirección existente
export async function actualizarDireccion(id, datos) {
    const respuesta = await api.put(`/direcciones/${id}`, datos);
    return respuesta.data;
}

// Eliminar una dirección
export async function eliminarDireccion(id) {
    const respuesta = await api.delete(`/direcciones/${id}`);
    return respuesta.data;
}
