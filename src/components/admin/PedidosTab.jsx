import { useEffect, useRef, useState } from 'react';
import styles from './PedidosTab.module.css';
import Modal from '../common/Modal';
import PedidoForm from './PedidoForm';
import ConfirmacionModal from './ConfirmacionModal';
import {
    actualizarEstadoPedido,
    obtenerPedidos
} from '../../services/adminService';
import { formatearPrecio } from '../../utils/formato';

const ESTADOS = [
    'Todos',
    'Pendiente',
    'Pagado',
    'Enviado',
    'Entregado',
    'Cancelado'
];

function formatearFecha(fechaUtc) {
    if (!fechaUtc) return '—';

    const valor = /(?:Z|[+-]\d{2}:\d{2})$/i.test(fechaUtc)
        ? fechaUtc
        : `${fechaUtc}Z`;
    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) return '—';

    return new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(fecha);
}

export default function PedidosTab() {

    const [estadoActivo, setEstadoActivo] = useState('Todos');
    const [recarga, setRecarga] = useState(0);
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const guardadoEnCurso = useRef(false);

    const [pedidoACancelar, setPedidoACancelar] = useState(null);
    const [cancelando, setCancelando] = useState(false);
    const [errorCancelacion, setErrorCancelacion] = useState('');

    useEffect(() => {
        let vigente = true;

        obtenerPedidos(estadoActivo)
            .then(datos => {
                if (!vigente) return;
                setPedidos(datos);
                setError('');
            })
            .catch(err => {
                if (!vigente) return;
                setError(
                    err.response?.data?.mensaje
                    || 'No se pudieron cargar los pedidos.'
                );
            })
            .finally(() => {
                if (!vigente) return;
                setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, [estadoActivo, recarga]);

    function cambiarFiltro(estado) {
        if (estado === estadoActivo) return;
        setCargando(true);
        setError('');
        setEstadoActivo(estado);
    }

    function reintentar() {
        setCargando(true);
        setError('');
        setRecarga(actual => actual + 1);
    }

    function aplicarPedidoActualizado(actualizado) {
        setPedidos(actuales => {
            if (estadoActivo !== 'Todos' && actualizado.estado !== estadoActivo) {
                return actuales.filter(item => item.id !== actualizado.id);
            }
            return actuales.map(item => (
                item.id === actualizado.id ? actualizado : item
            ));
        });
    }

    function cerrarFormulario() {
        if (!guardadoEnCurso.current) {
            setPedidoSeleccionado(null);
        }
    }

    async function manejarGuardarEstado(id, nuevoEstado) {
        if (guardadoEnCurso.current) return;

        guardadoEnCurso.current = true;
        setGuardando(true);

        try {
            const actualizado = await actualizarEstadoPedido(id, nuevoEstado);
            aplicarPedidoActualizado(actualizado);
            setPedidoSeleccionado(null);
        } finally {
            guardadoEnCurso.current = false;
            setGuardando(false);
        }
    }

    function solicitarCancelacion(pedido) {
        setPedidoSeleccionado(null);
        setErrorCancelacion('');
        setPedidoACancelar(pedido);
    }

    async function confirmarCancelacion() {
        if (!pedidoACancelar || cancelando) return;

        setCancelando(true);
        setErrorCancelacion('');

        try {
            const actualizado = await actualizarEstadoPedido(
                pedidoACancelar.id,
                'Cancelado'
            );
            aplicarPedidoActualizado(actualizado);
            setPedidoACancelar(null);
        } catch (err) {
            setErrorCancelacion(
                err.response?.data?.mensaje
                || 'No se pudo cancelar el pedido.'
            );
        } finally {
            setCancelando(false);
        }
    }

    return (
        <div className={styles.pedidos}>

            {/* Encabezado */}
            <div className={styles.encabezado}>

                <h2>Pedidos</h2>

                <p>
                    Consulta y administra los pedidos de tus clientes.
                </p>

            </div>

            {/* Filtros por estado */}
            <div
                className={styles.filtros}
                aria-label="Filtrar pedidos por estado"
            >

                {ESTADOS.map(estado => (

                    <button
                        key={estado}
                        type="button"
                        className={
                            estadoActivo === estado
                                ? styles.activo
                                : ''
                        }
                        onClick={() => cambiarFiltro(estado)}
                        aria-pressed={estadoActivo === estado}
                    >
                        {estado}
                    </button>

                ))}

            </div>

            {/* Encabezado de la tabla */}
            <div className={styles.encabezadoTabla}>

                <h3>Pedidos de clientes</h3>

                <span className={styles.etiqueta}>
                    {estadoActivo === 'Todos'
                        ? 'TODOS LOS PEDIDOS'
                        : estadoActivo.toUpperCase()}
                </span>

            </div>

            {/* Tabla de pedidos */}
            <div className={styles.tablaContainer}>

                <table className={styles.tabla}>

                    <thead>

                        <tr>
                            <th>Folio</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>

                    </thead>

                    <tbody>

                        {cargando && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className={styles.sinDatos}
                                    role="status"
                                >
                                    <p>Cargando pedidos…</p>
                                </td>
                            </tr>
                        )}

                        {!cargando && error && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className={styles.sinDatos}
                                    role="alert"
                                >
                                    <h3>No se pudieron cargar los pedidos</h3>
                                    <p>{error}</p>
                                    <button
                                        type="button"
                                        className={styles.botonReintentar}
                                        onClick={reintentar}
                                    >
                                        Reintentar
                                    </button>
                                </td>
                            </tr>
                        )}

                        {!cargando && !error && pedidos.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className={styles.sinDatos}
                                    role="status"
                                >
                                    <h3>Sin pedidos</h3>
                                    <p>
                                        {estadoActivo === 'Todos'
                                            ? 'Todavía no hay pedidos registrados.'
                                            : `No hay pedidos con estado ${estadoActivo}.`}
                                    </p>
                                </td>
                            </tr>
                        )}

                        {!cargando && !error && pedidos.map(pedido => (
                            <tr key={pedido.id}>
                                <td className={styles.folio}>{pedido.folio}</td>
                                <td>{pedido.cliente}</td>
                                <td>{formatearFecha(pedido.fechaCreacion)}</td>
                                <td>{formatearPrecio(pedido.total)}</td>
                                <td>{pedido.estado}</td>
                                <td>
                                    <button
                                        type="button"
                                        className={styles.botonAccion}
                                        onClick={() => setPedidoSeleccionado(pedido)}
                                    >
                                        Ver / Actualizar
                                    </button>
                                </td>
                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

            {/* Modal para ver y actualizar pedidos */}
            <Modal
                abierto={pedidoSeleccionado !== null}
                onCerrar={cerrarFormulario}
                ancho="620px"
                etiqueta="Actualizar pedido"
            >
                {pedidoSeleccionado && (
                    <PedidoForm
                        pedido={pedidoSeleccionado}
                        guardando={guardando}
                        onGuardar={manejarGuardarEstado}
                        onCancelar={cerrarFormulario}
                        onSolicitarCancelacion={solicitarCancelacion}
                    />
                )}
            </Modal>

            {/* Modal de confirmación para cancelar pedido */}
            <ConfirmacionModal
                abierto={pedidoACancelar !== null}
                etiqueta="GESTIÓN DE PEDIDOS"
                titulo="Cancelar pedido"
                mensaje={
                    pedidoACancelar
                        ? `¿Seguro que deseas cancelar el pedido ${pedidoACancelar.folio}? Esta acción no se puede deshacer y devolverá el stock de los productos.`
                        : ''
                }
                textoConfirmar="Sí, cancelar pedido"
                procesando={cancelando}
                error={errorCancelacion}
                onCancelar={() => {
                    if (!cancelando) {
                        setPedidoACancelar(null);
                        setErrorCancelacion('');
                    }
                }}
                onConfirmar={confirmarCancelacion}
            />

        </div>
    );
}
