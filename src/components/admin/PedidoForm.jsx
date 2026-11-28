
import { useState } from 'react';
import styles from './PedidoForm.module.css';

export default function PedidoForm({
    pedido = null,
    onCancelar,
    onGuardar,
    guardando = false
}) {

    const [estado, setEstado] = useState(
        pedido?.estado ?? ''
    );

    const [error, setError] = useState('');

    const estados = [
        'Pendiente',
        'Pagado',
        'Enviado',
        'Entregado',
        'Cancelado'
    ];

    // Validar y actualizar el estado
    async function manejarEnvio(e) {

        e.preventDefault();

        if (!pedido) {
            setError('No hay un pedido seleccionado.');
            return;
        }

        if (!estados.includes(estado)) {
            setError('Selecciona un estado válido.');
            return;
        }

        if (estado === pedido.estado) {
            setError('Selecciona un estado diferente al actual.');
            return;
        }

        if (!onGuardar) {
            setError('La API todavía no está conectada.');
            return;
        }

        try {

            setError('');

            await onGuardar(pedido.id, estado);

        } catch {

            setError('No se pudo actualizar el pedido.');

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
                    Modifica el estado del pedido seleccionado.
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
                    <span>Total del pedido</span>

                    <strong>
                        {pedido?.total != null
                            ? new Intl.NumberFormat('es-MX', {
                                style: 'currency',
                                currency: 'MXN'
                            }).format(pedido.total)
                            : '$ —'}
                    </strong>
                </div>

                <div>
                    <span>Estado actual</span>
                    <strong>{pedido?.estado ?? '—'}</strong>
                </div>

            </div>

            {/* Selector de estado */}
            <label className={styles.campo}>

                Nuevo estado

                <select
                    value={estado}
                    onChange={(e) => {
                        setEstado(e.target.value);
                        setError('');
                    }}
                    disabled={guardando}
                    required
                >

                    <option value="">
                        Seleccionar estado
                    </option>

                    {estados.map(opcion => (

                        <option
                            key={opcion}
                            value={opcion}
                        >
                            {opcion}
                        </option>

                    ))}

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

                <button
                    type="button"
                    className={styles.secundario}
                    onClick={onCancelar}
                    disabled={guardando}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className={styles.principal}
                    disabled={
                        guardando ||
                        !pedido ||
                        !onGuardar ||
                        !estado ||
                        estado === pedido.estado
                    }
                >
                    {guardando
                        ? 'Actualizando...'
                        : 'Actualizar estado'}
                </button>

            </div>

        </form>
    );
}
