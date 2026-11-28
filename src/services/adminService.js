
import api from './api';

// Obtener las métricas del administrador
export async function obtenerResumen() {
    const respuesta = await api.get('/admin/resumen');

    return respuesta.data;
}

// Obtener los pedidos de los clientes
export async function obtenerPedidos(estado = '') {
    const respuesta = await api.get('/admin/pedidos', {
        params: estado && estado !== 'Todos'
            ? { estado }
            : {}
    });

    return respuesta.data;
}

// Actualizar el estado de un pedido
export async function actualizarEstadoPedido(id, estado) {
    const respuesta = await api.put(
        `/admin/pedidos/${id}/estado`,
        { estado }
    );

    return respuesta.data;
}
