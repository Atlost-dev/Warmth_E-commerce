import api from './api';

// Obtener las categorías del catálogo
export async function obtenerCategorias() {
    const respuesta = await api.get('/categorias');

    return respuesta.data;
}
