import api from './api';

// Obtener las categorías del catálogo
export async function obtenerCategorias() {
    const respuesta = await api.get('/categorias');

    return respuesta.data;
}

// Obtener también las inactivas cuando la API del panel esté disponible
export async function obtenerCategoriasAdmin() {
    try {
        const respuesta = await api.get('/admin/categorias');

        return respuesta.data;
    } catch (error) {
        if (error.response?.status === 404) return obtenerCategorias();

        throw error;
    }
}
