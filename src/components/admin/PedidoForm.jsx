import { useState } from 'react';
import styles from './PedidoForm.module.css';
import { formatearPrecio } from '../../utils/formato';

const siguientesEstados = new Map([
    ['Pendiente', 'Pagado'],
    ['Pagado', 'Enviado'],
    ['Enviado', 'Entregado']
]);

export default function PedidoForm({
    pedido = null,
    onCancelar,
    onGuardar,
    onSolicitarCancelacion,
    guardando = false
}) {

    const [estado, setEstado] = useState('');
    const [error, setError] = useState('');

    const siguienteEstado = siguientesEstados.get(pedido?.estado);
    const estadoValido = Boolean(siguienteEstado) && estado === siguienteEstado;
    const puedeCancelar =
        pedido?.estado === 'Pendiente' || pedido?.estado === 'Pagado';

    // Validar y actualizar el estado
    async function manejarEnvio(e) {

        e.preventDefault();

        if (!pedido) {
            setError('No hay un pedido seleccionado.');
            return;
        }

        if (!estadoValido) {
            setError('Selecciona el siguiente estado del pedido.');
            return;
        }

        if (!onGuardar) {
            setError('La API todavía no está conectada.');
            return;
        }

        try {

            setError('');

            await onGuardar(pedido.id, estado);

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || 'No se pudo actualizar el pedido.'
            );

        }
    }

    return (
        <form
            className={styles.formulario}
            onSubmit={manejarEnvio}
        >

            {/* Encabezado */}
            <header className={styles.encabezado}>

                <span className={styles.etiqueta}>
                    GESTIÓN DE PEDIDOS
                </span>

                <h2>Actualizar pedido</h2>

                <p>
                    Consulta el detalle y modifica el estado del pedido seleccionado.
                </p>

            </header>

            {/* Información del pedido */}
            <div className={styles.informacion}>

                <div>
                    <span>Folio del pedido</span>
                    <strong>{pedido?.folio ?? '—'}</strong>
                </div>

                <div>
                    <span>Cliente</span>
                    <strong>{pedido?.cliente ?? '—'}</strong>
                </div>

                <div>
                    <span>Estado actual</span>
                    <strong>{pedido?.estado ?? '—'}</strong>
                </div>

                <div>
                    <span>Método de pago</span>
                    <strong>{pedido?.metodoPago ?? '—'}</strong>
                </div>

                <div className={styles.anchoCompleto}>
                    <span>Dirección de envío</span>
                    <strong>{pedido?.direccionEnvio ?? '—'}</strong>
                </div>

            </div>

            {/* Productos del pedido */}
            {pedido?.items?.length > 0 && (
                <section className={styles.detalleProductos}>

                    <span className={styles.subtitulo}>
                        PRODUCTOS ({pedido.items.length})
                    </span>

                    <ul className={styles.listaProductos}>
                        {pedido.items.map((item, indice) => (
                            <li
                                key={`${item.nombre}-${indice}`}
                                className={styles.productoItem}
                            >
                                {item.imagenUrl && (
                                    <img
                                        src={item.imagenUrl}
                                        alt=""
                                        loading="lazy"
                                    />
                                )}
                                <div className={styles.productoInfo}>
                                    <strong>{item.nombre}</strong>
                                    <span>
                                        {item.cantidad} × {formatearPrecio(item.precioUnitario)}
                                    </span>
                                </div>
                                <strong className={styles.productoSubtotal}>
                                    {formatearPrecio(item.subtotal)}
                                </strong>
                            </li>
                        ))}
                    </ul>

                    <div className={styles.totales}>
                        <div>
                            <span>Subtotal</span>
                            <span>
                                {pedido.subtotal != null
                                    ? formatearPrecio(pedido.subtotal)
                                    : '—'}
                            </span>
                        </div>
                        <div>
                            <span>Envío</span>
                            <span>
                                {pedido.costoEnvio === 0
                                    ? 'Gratis'
                                    : pedido.costoEnvio != null
                                        ? formatearPrecio(pedido.costoEnvio)
                                        : '—'}
                            </span>
                        </div>
                        <div className={styles.totalFinal}>
                            <strong>Total</strong>
                            <strong>
                                {pedido.total != null
                                    ? formatearPrecio(pedido.total)
                                    : '$ —'}
                            </strong>
                        </div>
                    </div>

                </section>
            )}

            {/* Selector de estado */}
            <label className={styles.campo}>

                Nuevo estado

                <select
                    value={estado}
                    onChange={(e) => {
                        setEstado(e.target.value);
                        setError('');
                    }}
                    disabled={guardando || !siguienteEstado}
                    required
                >

                    <option value="">
                        {siguienteEstado
                            ? 'Seleccionar estado'
                            : 'Sin siguiente estado disponible'}
                    </option>

                    {siguienteEstado && (
                        <option value={siguienteEstado}>{siguienteEstado}</option>
                    )}

                </select>

            </label>

            <p className={styles.aviso}>
                El cambio se reflejará en el historial
                de pedidos del cliente cuando se guarde.
            </p>

            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}

            {!onGuardar && (
                <p className={styles.aviso}>
                    Guardado pendiente de conexión con la API.
                </p>
            )}

            {/* Botones */}
            <div className={styles.acciones}>

                {puedeCancelar && onSolicitarCancelacion && (
                    <button
                        type="button"
                        className={styles.peligro}
                        onClick={() => onSolicitarCancelacion(pedido)}
                        disabled={guardando}
                    >
                        Cancelar pedido
                    </button>
                )}

                <div className={styles.accionesDerecha}>

                    <button
                        type="button"
                        className={styles.secundario}
                        onClick={onCancelar}
                        disabled={guardando}
                    >
                        Cerrar
                    </button>

                    <button
                        type="submit"
                        className={styles.principal}
                        disabled={
                            guardando ||
                            !pedido ||
                            !onGuardar ||
                            !estadoValido
                        }
                    >
                        {guardando
                            ? 'Actualizando...'
                            : 'Actualizar estado'}
                    </button>

                </div>

            </div>

        </form>
    );
}
