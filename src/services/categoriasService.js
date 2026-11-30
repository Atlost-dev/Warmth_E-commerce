import api from './api';

// Obtener las categorías activas del catálogo público
export async function obtenerCategorias() {
    const respuesta = await api.get('/categorias');

    return respuesta.data;
}

// Obtener todas las categorías (activas e inactivas) para el panel de administración
export async function obtenerCategoriasAdmin() {
    const respuesta = await api.get('/admin/categorias');

    return respuesta.data;
}

// Crear una nueva categoría
export async function crearCategoria({ nombre, descripcion = '' }) {
    const respuesta = await api.post('/categorias', {
        nombre,
        descripcion
    });

    return respuesta.data;
}

// Actualizar una categoría (envía siempre activo para evitar reactivaciones accidentales)
export async function actualizarCategoria(id, { nombre, descripcion = '', activo }) {
    await api.put(`/categorias/${id}`, {
        nombre,
        descripcion,
        activo: Boolean(activo)
    });
}

// Desactivar una categoría sin eliminarla físicamente
export async function desactivarCategoria(id) {
    await api.delete(`/categorias/${id}`);
}
