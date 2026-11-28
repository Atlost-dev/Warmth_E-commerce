import api from './api';

// Obtener los productos del catálogo
export async function obtenerProductos() {
    const respuesta = await api.get('/productos');

    return respuesta.data;
}
