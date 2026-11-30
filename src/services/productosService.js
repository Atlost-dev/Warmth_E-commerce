import api from './api';

// Obtener los productos del catálogo
export async function obtenerProductos() {
    const respuesta = await api.get('/productos');

    return respuesta.data;
}

// Obtener el inventario completo del panel, incluidos los productos inactivos
export async function obtenerProductosAdmin(opciones = {}) {
    // opciones: configuración de axios, por ejemplo { timeout: 10000 }
    const respuesta = await api.get('/admin/productos', opciones);

    return respuesta.data;
}

// Registrar un producto desde el panel de administración
export async function crearProducto(datos) {
    const respuesta = await api.post('/productos', datos);

    return respuesta.data;
}

// Actualizar un producto (envía siempre activo y destacado; el stock se ajusta aparte)
export async function actualizarProducto(id, { nombre, descripcion, precio, imagenUrl, categoriaId, activo, destacado }) {
    await api.put(`/productos/${id}`, {
        nombre,
        descripcion,
        precio,
        imagenUrl,
        categoriaId,
        activo: Boolean(activo),
        destacado: Boolean(destacado)
    });
}

// Ajustar el stock de forma relativa: positivo suma, negativo resta
export async function ajustarStockProducto(id, ajuste) {
    const respuesta = await api.patch(`/productos/${id}/stock`, { ajuste });

    return respuesta.data;
}

// Desactivar un producto sin eliminarlo físicamente
export async function desactivarProducto(id) {
    await api.delete(`/productos/${id}`);
}
