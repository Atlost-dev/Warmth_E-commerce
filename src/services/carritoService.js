import api from './api';

//Obtener el carrito actual del cliente autenticado
export async function obtenerCarrito() {
    const respuesta = await api.get('/carrito');
    return respuesta.data;
}

//Agregar un producto al carrito
export async function agregarItemCarrito(productoId, cantidad = 1) {
    const respuesta = await api.post(`/carrito/items`, {productoId, cantidad});
    return respuesta.data;
}

//Modificar la cantidad de un item del carrito
export async function actualizarCantidadItem(itemId, cantidad) {
    const respuesta = await api.put(`/carrito/items/${itemId}`, {cantidad});
    return respuesta.data;
}

export async function eliminarItemCarrito(itemId) {
    const respuesta = await api.delete(`/carrito/items/${itemId}`);
    return respuesta.data;
}