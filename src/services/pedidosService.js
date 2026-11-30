import api from './api';

// Crear un pedido a partir del carrito actual
export async function crearPedido(datos) {
    const respuesta = await api.post('/pedidos', datos);
    return respuesta.data;
}

// Obtener el historial de pedidos del cliente
export async function obtenerPedidos() {
    const respuesta = await api.get('/pedidos');
    return respuesta.data;
}

// Obtener el detalle de un pedido específico
export async function obtenerPedidoPorId(id) {
    const respuesta = await api.get(`/pedidos/${id}`);
    return respuesta.data;
}

// Cancelar un pedido en estado Pendiente
export async function cancelarPedido(id) {
    const respuesta = await api.put(`/pedidos/${id}/cancelar`);
    return respuesta.data;
}
