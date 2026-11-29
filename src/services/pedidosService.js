import api from "./api";

export const obtenerMisPedidos = async () => {
  const { data } = await api.get("/pedidos");
  return data;
};

export const obtenerDetallePedido = async (id) => {
  const { data } = await api.get(`/pedidos/${id}`);
  return data;
};

export const cancelarPedido = async (id) => {
  const { data } = await api.put(`/pedidos/${id}/cancelar`);
  return data;
};
