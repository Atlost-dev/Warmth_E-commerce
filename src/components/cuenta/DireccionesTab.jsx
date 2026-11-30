import { useEffect, useState } from "react";
import {
  obtenerDirecciones,
  crearDireccion,
  actualizarDireccion,
  eliminarDireccion,
} from "../../services/direccionesService";
import { obtenerMensajeError } from "../../utils/errorApi";
import FormularioDireccion from "./FormularioDireccion";
import Modal from "../common/Modal";
import ConfirmacionModal from "../admin/ConfirmacionModal";
import styles from "./DireccionesTab.module.css";

export default function DireccionesTab() {
  const [direcciones, setDirecciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [direccionEditando, setDireccionEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState(null);
  const [direccionAEliminar, setDireccionAEliminar] = useState(null);

  const cargarDirecciones = async () => {
    try {
      const data = await obtenerDirecciones();
      setDirecciones(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        obtenerMensajeError(err, "No se pudieron cargar tus direcciones."),
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    // Diferida como en Carrito.jsx: el linter no permite setState síncrono dentro del efecto
    Promise.resolve().then(cargarDirecciones);
  }, []);

  const abrirNueva = () => {
    setError("");
    setDireccionEditando(null);
    setModalAbierto(true);
  };

  const abrirEdicion = (direccion) => {
    setError("");
    setDireccionEditando(direccion);
    setModalAbierto(true);
  };

  const handleGuardar = async (datosForm) => {
    try {
      setGuardando(true);
      setError("");

      if (direccionEditando) {
        await actualizarDireccion(direccionEditando.id, datosForm);
      } else {
        await crearDireccion(datosForm);
      }

      setModalAbierto(false);
      setDireccionEditando(null);
      await cargarDirecciones();
    } catch (err) {
      setError(obtenerMensajeError(err, "No se pudo guardar la dirección."));
    } finally {
      setGuardando(false);
    }
  };

  const handleMarcarPredeterminada = async (direccion) => {
    try {
      setProcesandoId(direccion.id);
      setError("");
      await actualizarDireccion(direccion.id, {
        ...direccion,
        predeterminada: true,
      });
      await cargarDirecciones();
    } catch (err) {
      setError(
        obtenerMensajeError(
          err,
          "No se pudo actualizar la dirección predeterminada.",
        ),
      );
    } finally {
      setProcesandoId(null);
    }
  };

  const handleEliminar = async () => {
    const id = direccionAEliminar.id;
    try {
      setProcesandoId(id);
      setError("");
      await eliminarDireccion(id);

      setDirecciones((prev) => prev.filter((item) => item.id !== id));
      setDireccionAEliminar(null);
    } catch (err) {
      setError(obtenerMensajeError(err, "No se pudo eliminar la dirección."));
    } finally {
      setProcesandoId(null);
    }
  };

  if (cargando) {
    return <p className={styles.descripcionSeccion}>Cargando direcciones...</p>;
  }

  return (
    <div className={styles.contenedorTab}>
      <div className={styles.barraSuperior}>
        <div>
          <h2 className={styles.subtituloSeccion}>Mis Direcciones</h2>
          <p className={styles.descripcionSeccion}>
            Gestiona los domicilios de entrega para tus equipos Hi-Fi.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNueva}
          className={styles.btnPrimario}
        >
          + Agregar dirección
        </button>
      </div>

      {error && !direccionAEliminar && (
        <p className={styles.errorTexto} role="alert">
          {error}
        </p>
      )}

      {direcciones.length === 0 ? (
        <p className={styles.descripcionSeccion}>
          Aún no tienes direcciones guardadas. Agrega una para agilizar tus
          compras.
        </p>
      ) : (
        <div className={styles.lista}>
          {direcciones.map((dir) => {
            const estaProcesando = procesandoId === dir.id;

            return (
              <article
                key={dir.id}
                className={`${styles.tarjeta} ${dir.predeterminada ? styles.tarjetaPredeterminada : ""}`}
              >
                <div className={styles.infoDireccion}>
                  {dir.predeterminada && (
                    <span className={styles.badge}>Predeterminada</span>
                  )}

                  <p className={styles.calle}>
                    {dir.calle} #{dir.numeroExterior}
                    {dir.numeroInterior ? ` Int. ${dir.numeroInterior}` : ""}
                  </p>

                  <p className={styles.detalle}>
                    Col. {dir.colonia}, C.P. {dir.codigoPostal} — {dir.ciudad},{" "}
                    {dir.estado}
                  </p>

                  {dir.referencias && (
                    <p className={styles.referencias}>
                      Referencias: {dir.referencias}
                    </p>
                  )}
                </div>

                <div className={styles.accionesTarjeta}>
                  {!dir.predeterminada && (
                    <button
                      type="button"
                      className={styles.btnTexto}
                      onClick={() => handleMarcarPredeterminada(dir)}
                      disabled={estaProcesando}
                    >
                      {estaProcesando
                        ? "Actualizando..."
                        : "Marcar predeterminada"}
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.btnSecundario}
                    onClick={() => abrirEdicion(dir)}
                    disabled={estaProcesando}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className={styles.btnEliminar}
                    onClick={() => {
                      setError("");
                      setDireccionAEliminar(dir);
                    }}
                    disabled={estaProcesando}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalAbierto && (
        <Modal
          abierto
          onCerrar={() => {
            if (!guardando) {
              setModalAbierto(false);
              setDireccionEditando(null);
            }
          }}
        >
          <FormularioDireccion
            key={direccionEditando?.id ?? "nueva"}
            direccionInicial={direccionEditando}
            onGuardar={handleGuardar}
            onCancelar={() => {
              setModalAbierto(false);
              setDireccionEditando(null);
            }}
            guardando={guardando}
          />
        </Modal>
      )}

      <ConfirmacionModal
        abierto={Boolean(direccionAEliminar)}
        etiqueta="MIS DIRECCIONES"
        titulo="¿Eliminar dirección?"
        mensaje={
          direccionAEliminar &&
          `${direccionAEliminar.calle} #${direccionAEliminar.numeroExterior}, ${direccionAEliminar.colonia}. Esta acción no se puede deshacer.`
        }
        textoConfirmar="Eliminar"
        onCancelar={() => setDireccionAEliminar(null)}
        onConfirmar={handleEliminar}
        procesando={procesandoId === direccionAEliminar?.id}
        error={direccionAEliminar ? error : ""}
      />
    </div>
  );
}
