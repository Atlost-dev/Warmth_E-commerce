import api from './api';

// Obtener los productos del catálogo
export async function obtenerProductos() {
    const respuesta = await api.get('/productos');

    return respuesta.data;
}

// Obtener el inventario completo del panel, incluidos los productos inactivos
export async function obtenerProductosAdmin() {
    const respuesta = await api.get('/admin/productos');

    return respuesta.data;
}

// Registrar un producto desde el panel de administración
export async function crearProducto(datos) {
    const respuesta = await api.post('/productos', datos);

    return respuesta.data;
}
