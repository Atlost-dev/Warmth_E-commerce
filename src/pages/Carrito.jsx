import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import CartItem from '../components/carrito/CartItem';
import CartSummary from '../components/carrito/CartSummary';
import CheckoutSection from '../components/carrito/CheckoutSection';
import { useCart } from '../hooks/useCart';
import { obtenerDirecciones } from '../services/direccionesService';
import { crearPedido } from '../services/pedidosService';
import { formatearPrecio } from '../utils/formato';
import styles from './Carrito.module.css';

function elegirDireccionInicial(lista) {
    if (!Array.isArray(lista) || lista.length === 0) return '';
    const predeterminada = lista.find((dir) => dir.predeterminada);
    return predeterminada ? predeterminada.id : lista[0].id;
}

export default function Carrito() {
    const {
        items,
        cantidadTotal,
        subtotal,
        costoEnvio,
        total,
        cargando,
        error,
        cargarCarrito,
        actualizarCantidad,
        eliminarItem,
        limpiarCarritoLocal,
    } = useCart();

    const [direcciones, setDirecciones] = useState([]);
    const [cargandoDirecciones, setCargandoDirecciones] = useState(true);
    const [errorDirecciones, setErrorDirecciones] = useState('');
    const [direccionId, setDireccionId] = useState('');
    const [metodoPago, setMetodoPago] = useState('Tarjeta');

    const [itemProcesandoId, setItemProcesandoId] = useState(null);
    const [errorAccion, setErrorAccion] = useState('');
    const [confirmando, setConfirmando] = useState(false);
    const [errorPedido, setErrorPedido] = useState('');
    const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

    const cargarDirecciones = useCallback(async () => {
        setCargandoDirecciones(true);
        setErrorDirecciones('');
        try {
            const data = await obtenerDirecciones();
            const lista = Array.isArray(data) ? data : data?.direcciones || [];
            setDirecciones(lista);
            setDireccionId((actual) => {
                if (actual && lista.some((dir) => String(dir.id) === String(actual))) {
                    return actual;
                }
                return elegirDireccionInicial(lista);
            });
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No pudimos cargar tus direcciones.';
            setErrorDirecciones(msg);
        } finally {
            setCargandoDirecciones(false);
        }
    }, []);

    useEffect(() => {
        let cancelado = false;

        async function iniciar() {
            setCargandoDirecciones(true);
            setErrorDirecciones('');
            try {
                const data = await obtenerDirecciones();
                if (cancelado) return;
                const lista = Array.isArray(data) ? data : data?.direcciones || [];
                setDirecciones(lista);
                setDireccionId(elegirDireccionInicial(lista));
            } catch (err) {
                if (cancelado) return;
                const msg =
                    err.response?.data?.mensaje ||
                    err.response?.data?.message ||
                    'No pudimos cargar tus direcciones.';
                setErrorDirecciones(msg);
            } finally {
                if (!cancelado) {
                    setCargandoDirecciones(false);
                }
            }
        }

        iniciar();

        return () => {
            cancelado = true;
        };
    }, []);

    async function manejarCambiarCantidad(itemId, nuevaCantidad) {
        setErrorAccion('');
        setItemProcesandoId(itemId);
        try {
            await actualizarCantidad(itemId, nuevaCantidad);
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No se pudo actualizar la cantidad. Revisa el stock disponible.';
            setErrorAccion(msg);
        } finally {
            setItemProcesandoId(null);
        }
    }

    async function manejarEliminar(itemId) {
        setErrorAccion('');
        setItemProcesandoId(itemId);
        try {
            await eliminarItem(itemId);
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No se pudo eliminar el producto del carrito.';
            setErrorAccion(msg);
        } finally {
            setItemProcesandoId(null);
        }
    }

    async function manejarConfirmarPedido() {
        if (!direccionId || !metodoPago) return;

        setErrorPedido('');
        setConfirmando(true);
        try {
            const direccionSeleccionada = direcciones.find(
                (dir) => String(dir.id) === String(direccionId)
            );
            const respuesta = await crearPedido({
                direccionId: Number(direccionId),
                metodoPago,
            });

            const folio =
                respuesta?.folio ||
                respuesta?.pedido?.folio ||
                (respuesta?.id ? `W-${String(respuesta.id).padStart(6, '0')}` : 'Confirmado');
            const totalFinal = Number(respuesta?.total ?? respuesta?.pedido?.total ?? total);

            setPedidoConfirmado({
                folio,
                total: totalFinal,
                metodoPago,
                direccion: direccionSeleccionada,
            });
            limpiarCarritoLocal();
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No se pudo confirmar tu pedido. Intenta de nuevo.';
            setErrorPedido(msg);
        } finally {
            setConfirmando(false);
        }
    }

    const mostrarContador = !cargando && !error && !pedidoConfirmado && cantidadTotal > 0;
    const etiquetaProductos = cantidadTotal === 1 ? 'producto' : 'productos';

    return (
        <main className={styles.pagina}>
            <header className={styles.encabezado}>
                <h1 className={styles.titulo}>
                    Tu carrito
                    {mostrarContador && (
                        <span className={styles.contador}>
                            {cantidadTotal} {etiquetaProductos}
                        </span>
                    )}
                </h1>
                <Link to="/#catalogo" className={styles.volver}>
                    ‹ Seguir comprando
                </Link>
            </header>

            {pedidoConfirmado ? (
                <section className={styles.estadoCentrado} aria-live="polite">
                    <span className={styles.iconoConfirmado} aria-hidden="true">
                        ✓
                    </span>
                    <span className={styles.folio}>Folio {pedidoConfirmado.folio}</span>
                    <h2>Pedido confirmado</h2>
                    <p>
                        {formatearPrecio(pedidoConfirmado.total)} con{' '}
                        {pedidoConfirmado.metodoPago.toLowerCase()}.
                        {pedidoConfirmado.direccion?.colonia &&
                            ` Lo enviaremos a ${
                                pedidoConfirmado.direccion.alias || pedidoConfirmado.direccion.calle
                            }, en ${pedidoConfirmado.direccion.colonia}.`}
                    </p>
                    <div className={styles.accionesConfirmado}>
                        <Link to="/mi-cuenta" className={styles.botonPrincipal}>
                            Ver mis pedidos
                        </Link>
                        <Link to="/#catalogo" className={styles.botonSecundario}>
                            Seguir comprando
                        </Link>
                    </div>
                </section>
            ) : cargando ? (
                <section className={styles.distribucion} aria-label="Cargando carrito">
                    <div className={styles.listaEsqueleto}>
                        {[1, 2, 3].map((n) => (
                            <div key={n} className={styles.filaEsqueleto}>
                                <div className={styles.fotoEsqueleto} />
                                <div className={styles.lineasEsqueleto}>
                                    <span className={styles.lineaCorta} />
                                    <span className={styles.lineaLarga} />
                                    <span className={styles.lineaMedia} />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className={styles.panelEsqueleto} />
                </section>
            ) : error ? (
                <section className={styles.estadoCentrado} role="alert">
                    <span className={styles.iconoEstado} aria-hidden="true">
                        !
                    </span>
                    <h2>No pudimos cargar tu carrito</h2>
                    <p>
                        Revisa tu conexión e inténtalo otra vez. Tus productos siguen guardados.
                    </p>
                    <button
                        type="button"
                        className={styles.botonPrincipal}
                        onClick={cargarCarrito}
                    >
                        Reintentar
                    </button>
                </section>
            ) : items.length === 0 ? (
                <section className={styles.estadoCentrado}>
                    <span className={styles.iconoEstado} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="22" height="22">
                            <path
                                d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle cx="9.5" cy="19" r="1.4" fill="currentColor" />
                            <circle cx="17" cy="19" r="1.4" fill="currentColor" />
                        </svg>
                    </span>
                    <h2>Tu carrito está vacío</h2>
                    <p>
                        Explora audífonos, DACs y reproductores. Lo que agregues se guarda aunque
                        cierres sesión.
                    </p>
                    <Link to="/#catalogo" className={styles.botonPrincipal}>
                        Ver catálogo
                    </Link>
                </section>
            ) : (
                <section className={styles.distribucion}>
                    <div className={styles.columnaProductos}>
                        {errorAccion && (
                            <p className={styles.alertaAccion} role="alert">
                                {errorAccion}
                            </p>
                        )}
                        {items.map((item) => (
                            <CartItem
                                key={item.id}
                                item={item}
                                procesando={itemProcesandoId === item.id}
                                onCambiarCantidad={manejarCambiarCantidad}
                                onEliminar={manejarEliminar}
                            />
                        ))}
                    </div>

                    <div className={styles.columnaResumen}>
                        <CartSummary
                            cantidadTotal={cantidadTotal}
                            subtotal={subtotal}
                            costoEnvio={costoEnvio}
                            total={total}
                        >
                            <CheckoutSection
                                direcciones={direcciones}
                                cargandoDirecciones={cargandoDirecciones}
                                errorDirecciones={errorDirecciones}
                                onReintentarDirecciones={cargarDirecciones}
                                direccionId={direccionId}
                                onSeleccionarDireccion={setDireccionId}
                                metodoPago={metodoPago}
                                onSeleccionarMetodo={setMetodoPago}
                                total={total}
                                confirmando={confirmando}
                                errorPedido={errorPedido}
                                onConfirmar={manejarConfirmarPedido}
                            />
                        </CartSummary>
                    </div>
                </section>
            )}
        </main>
    );
}