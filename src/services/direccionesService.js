import api from "./api";

export const obtenerDirecciones = async () => {
  const { data } = await api.get("/direcciones");
  return data;
};

export const crearDireccion = async (direccion) => {
  const { data } = await api.post("/direcciones", direccion);
  return data;
};

export const actualizarDireccion = async (id, direccion) => {
  const { data } = await api.put(`/direcciones/${id}`, direccion);
  return data;
};

export const eliminarDireccion = async (id) => {
  const { data } = await api.delete(`/direcciones/${id}`);
  return data;
};
