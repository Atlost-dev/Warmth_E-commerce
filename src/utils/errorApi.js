export function obtenerMensajeError(
  err,
  mensajePorDefecto = "Ocurrió un error inesperado.",
) {
  const data = err.response?.data;

  if (!data) return mensajePorDefecto;
  if (typeof data === "string") return data;
  if (data.mensaje) return data.mensaje;
  if (data.message) return data.message;

  if (data.errors && typeof data.errors === "object") {
    const primerCampo = Object.keys(data.errors)[0];
    if (primerCampo && Array.isArray(data.errors[primerCampo])) {
      return data.errors[primerCampo][0];
    }
  }

  return data.title || mensajePorDefecto;
}
