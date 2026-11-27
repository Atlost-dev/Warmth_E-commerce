import { useEffect, useState } from "react";
import {
  obtenerMisPedidos,
  obtenerDetallePedido,
  cancelarPedido,
} from "../../services/pedidosService";
import { formatearPrecio } from "../../utils/formato";
import { obtenerMensajeError } from "../../utils/errorApi";
import Modal from "../common/Modal";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import styles from "./MisPedidosTab.module.css";

export default function MisPedidosTab() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [pedidoDetalle, setPedidoDetalle] = useState(null);
  const [cargandoDetalleId, setCargandoDetalleId] = useState(null);
  const [cancelandoId, setCancelandoId] = useState(null);

  useEffect(() => {
    const cargarPedidos = async () => {
      try {
        setCargando(true);
        setError("");
        const data = await obtenerMisPedidos();
        setPedidos(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          obtenerMensajeError(
            err,
            "No se pudo cargar tu historial de pedidos.",
          ),
        );
      } finally {
        setCargando(false);
      }
    };

    cargarPedidos();
  }, []);

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return "Fecha no disponible";
    return new Date(fechaIso).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const obtenerClaseEstado = (estado) => {
    switch (estado) {
      case "Pendiente":
        return styles.estadoPendiente;
      case "Pagado":
      case "Enviado":
        return styles.estadoProceso;
      case "Entregado":
        return styles.estadoEntregado;
      case "Cancelado":
        return styles.estadoCancelado;
      default:
        return "";
    }
  };

  const handleVerDetalle = async (id) => {
    try {
      setCargandoDetalleId(id);
      setError("");
      const detalle = await obtenerDetallePedido(id);
      setPedidoDetalle(detalle);
    } catch (err) {
      setError(
        obtenerMensajeError(err, "No se pudo obtener el detalle del pedido."),
      );
    } finally {
      setCargandoDetalleId(null);
    }
  };

  const handleCancelar = async (id) => {
    try {
      setCancelandoId(id);
      setError("");
      await cancelarPedido(id);

      setPedidos((prev) =>
        prev.map((pedido) =>
          pedido.id === id ? { ...pedido, estado: "Cancelado" } : pedido,
        ),
      );

      if (pedidoDetalle?.id === id) {
        setPedidoDetalle((prev) => ({ ...prev, estado: "Cancelado" }));
      }
    } catch (err) {
      setError(obtenerMensajeError(err, "No se pudo cancelar el pedido."));
    } finally {
      setCancelandoId(null);
    }
  };

  if (cargando) {
    return <Loader mensaje="Cargando tu historial de pedidos..." />;
  }

  const itemsDetalle = pedidoDetalle?.items || pedidoDetalle?.detalles || [];

  return (
    <div className={styles.contenedorTab}>
      <div className={styles.encabezadoSeccion}>
        <h2 className={styles.subtituloSeccion}>Mis Pedidos</h2>
        <p className={styles.descripcionSeccion}>
          Consulta el estado de tus compras, revisa el desglose de precios o
          cancela pedidos pendientes.
        </p>
      </div>

      {error && <ErrorMessage mensaje={error} />}

      {pedidos.length === 0 && !error ? (
        <EmptyState mensaje="Aún no has realizado ningún pedido en Warmth." />
      ) : (
        <div className={styles.lista}>
          {pedidos.map((pedido) => {
            const estaCargandoDetalle = cargandoDetalleId === pedido.id;
            const estaCancelando = cancelandoId === pedido.id;
            const esPendiente = pedido.estado === "Pendiente";

            return (
              <article key={pedido.id} className={styles.tarjetaPedido}>
                <div className={styles.infoPrincipal}>
                  <div className={styles.filaSuperior}>
                    <span className={styles.folio}>
                      Pedido #{pedido.folio || pedido.id}
                    </span>
                    <span
                      className={`${styles.badgeEstado} ${obtenerClaseEstado(pedido.estado)}`}
                    >
                      {pedido.estado}
                    </span>
                  </div>

                  <p className={styles.fecha}>
                    Realizado el{" "}
                    {formatearFecha(pedido.fechaCreacion || pedido.fecha)}
                  </p>

                  {pedido.metodoPago && (
                    <p className={styles.metodoPago}>
                      Método de pago: {pedido.metodoPago}
                    </p>
                  )}
                </div>

                <div className={styles.bloqueDerecho}>
                  <div className={styles.bloqueTotal}>
                    <span className={styles.etiquetaTotal}>Total</span>
                    <strong className={styles.montoTotal}>
                      {formatearPrecio(pedido.total)}
                    </strong>
                  </div>

                  <div className={styles.acciones}>
                    <button
                      type="button"
                      className={styles.btnSecundario}
                      onClick={() => handleVerDetalle(pedido.id)}
                      disabled={estaCargandoDetalle || estaCancelando}
                    >
                      {estaCargandoDetalle ? "Cargando..." : "Ver detalle"}
                    </button>

                    {esPendiente && (
                      <button
                        type="button"
                        className={styles.btnCancelar}
                        onClick={() => handleCancelar(pedido.id)}
                        disabled={estaCancelando || estaCargandoDetalle}
                      >
                        {estaCancelando ? "Cancelando..." : "Cancelar pedido"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pedidoDetalle && (
        <Modal onClose={() => setPedidoDetalle(null)}>
          <div className={styles.modalContenido}>
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.folioModal}>
                  Pedido #{pedidoDetalle.folio || pedidoDetalle.id}
                </span>
                <h3 className={styles.tituloModal}>Detalle de compra</h3>
              </div>
              <span
                className={`${styles.badgeEstado} ${obtenerClaseEstado(pedidoDetalle.estado)}`}
              >
                {pedidoDetalle.estado}
              </span>
            </header>

            <div className={styles.metaModal}>
              <p>
                <strong>Fecha:</strong>{" "}
                {formatearFecha(
                  pedidoDetalle.fechaCreacion || pedidoDetalle.fecha,
                )}
              </p>
              {pedidoDetalle.metodoPago && (
                <p>
                  <strong>Pago:</strong> {pedidoDetalle.metodoPago}
                </p>
              )}
              {pedidoDetalle.direccionEnvio && (
                <p>
                  <strong>Envío a:</strong> {pedidoDetalle.direccionEnvio}
                </p>
              )}
            </div>

            <div className={styles.seccionItems}>
              <h4 className={styles.tituloLista}>Equipos incluidos</h4>
              <ul className={styles.listaItems}>
                {itemsDetalle.map((item, index) => {
                  const nombreProducto =
                    item.productoNombre ||
                    item.nombreProducto ||
                    item.nombre ||
                    "Producto Hi-Fi";
                  const subtotalLinea =
                    (item.precioUnitario || 0) * (item.cantidad || 1);

                  return (
                    <li key={item.id || index} className={styles.itemFila}>
                      <div className={styles.itemInfo}>
                        <span className={styles.itemNombre}>
                          {nombreProducto}
                        </span>
                        <span className={styles.itemPrecioUnitario}>
                          {item.cantidad} x{" "}
                          {formatearPrecio(item.precioUnitario)} c/u
                        </span>
                      </div>
                      <span className={styles.itemSubtotal}>
                        {formatearPrecio(subtotalLinea)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={styles.resumenCostos}>
              {typeof pedidoDetalle.subtotal === "number" && (
                <div className={styles.filaCosto}>
                  <span>Subtotal</span>
                  <span>{formatearPrecio(pedidoDetalle.subtotal)}</span>
                </div>
              )}

              {typeof pedidoDetalle.costoEnvio === "number" && (
                <div className={styles.filaCosto}>
                  <span>Envío</span>
                  <span>
                    {pedidoDetalle.costoEnvio === 0
                      ? "Gratis ($0.00)"
                      : formatearPrecio(pedidoDetalle.costoEnvio)}
                  </span>
                </div>
              )}

              <div className={`${styles.filaCosto} ${styles.filaTotalFinal}`}>
                <span>Total pagado</span>
                <strong>{formatearPrecio(pedidoDetalle.total)}</strong>
              </div>
            </div>

            {pedidoDetalle.estado === "Pendiente" && (
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.btnCancelar}
                  onClick={() => handleCancelar(pedidoDetalle.id)}
                  disabled={cancelandoId === pedidoDetalle.id}
                >
                  {cancelandoId === pedidoDetalle.id
                    ? "Cancelando..."
                    : "Cancelar este pedido"}
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
