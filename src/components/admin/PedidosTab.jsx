
import { useState } from 'react';
import styles from './PedidosTab.module.css';
import Modal from '../common/Modal';
import PedidoForm from './PedidoForm';

export default function PedidosTab() {

    const [estadoActivo, setEstadoActivo] = useState('Todos');
    const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);


    const estados = [
        'Todos',
        'Pendiente',
        'Pagado',
        'Enviado',
        'Entregado',
        'Cancelado'
    ];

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

                {estados.map(estado => (

                    <button
                        key={estado}
                        type="button"
                        className={
                            estadoActivo === estado
                                ? styles.activo
                                : ''
                        }
                        onClick={() => setEstadoActivo(estado)}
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

                        <tr>
                            <td
                                colSpan={6}
                                className={styles.sinDatos}
                            >

                                <h3>Pedidos de clientes</h3>

                                <p>
                                    Pendiente de conexión con la API.
                                </p>

                            </td>
                        </tr>

                    </tbody>

                </table>
                        
            </div>
            {/* Modal para actualizar pedidos */}
            <Modal
                abierto={pedidoSeleccionado !== null}
                onCerrar={() => setPedidoSeleccionado(null)}
                ancho="600px"
            >
                {pedidoSeleccionado && (
                    <PedidoForm
                        pedido={pedidoSeleccionado}
                        onCancelar={() => setPedidoSeleccionado(null)}
                    />
                )}
            </Modal>
        </div>
    );
}
