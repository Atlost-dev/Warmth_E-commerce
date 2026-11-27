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
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import styles from "./DireccionesTab.module.css";

export default function DireccionesTab() {
  const [direcciones, setDirecciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [direccionEditando, setDireccionEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState(null);

  const cargarDirecciones = async () => {
    try {
      setCargando(true);
      setError("");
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
    cargarDirecciones();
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

      setDirecciones((prev) =>
        prev.map((item) => ({
          ...item,
          predeterminada: item.id === direccion.id,
        })),
      );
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

  const handleEliminar = async (id) => {
    try {
      setProcesandoId(id);
      setError("");
      await eliminarDireccion(id);

      setDirecciones((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(obtenerMensajeError(err, "No se pudo eliminar la dirección."));
    } finally {
      setProcesandoId(null);
    }
  };

  if (cargando) {
    return <Loader mensaje="Cargando direcciones..." />;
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

      {error && <ErrorMessage mensaje={error} />}

      {direcciones.length === 0 ? (
        <EmptyState mensaje="Aún no tienes direcciones guardadas. Agrega una para agilizar tus compras." />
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
                    onClick={() => handleEliminar(dir.id)}
                    disabled={estaProcesando}
                  >
                    {estaProcesando ? "Eliminando..." : "Eliminar"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalAbierto && (
        <Modal
          onClose={() => {
            if (!guardando) {
              setModalAbierto(false);
              setDireccionEditando(null);
            }
          }}
        >
          <FormularioDireccion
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
    </div>
  );
}
