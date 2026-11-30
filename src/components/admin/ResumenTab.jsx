import { useEffect, useState } from 'react';
import { obtenerResumen } from '../../services/adminService';
import { obtenerMensajeError } from '../../utils/errorApi';
import { formatearPrecio } from '../../utils/formato';
import styles from './ResumenTab.module.css';

export default function ResumenTab() {
    const [resumen, setResumen] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        let vigente = true;

        obtenerResumen()
            .then(datos => {
                if (vigente) setResumen(datos);
            })
            .catch(err => {
                if (vigente) {
                    setError(obtenerMensajeError(err, 'No se pudo cargar el resumen.'));
                }
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, [intento]);

    function reintentar() {
        setError('');
        setCargando(true);
        setIntento(actual => actual + 1);
    }

    const productos = resumen?.productosStockBajo;
    return (
        <div className={styles.resumen}>

            <h2>Resumen general</h2>

            {/* Tarjetas de métricas */}
            <div className={styles.metricas}>

                <article className={styles.tarjeta}>
                    <span>Ventas totales</span>
                    <h3>{resumen ? formatearPrecio(resumen.ventasTotales, true) : '—'}</h3>
                    <p>MXN</p>
                    <p>Incluye pedidos pendientes. Excluye cancelados.</p>
                </article>

                <article className={styles.tarjeta}>
                    <span>Total de pedidos</span>
                    <h3>{resumen?.totalPedidos ?? '—'}</h3>
                    <p>Pedidos registrados</p>
                </article>

                <article className={styles.tarjeta}>
                    <span>Productos con stock bajo</span>
                    <h3>{productos?.length ?? '—'}</h3>
                    <p>Con 5 unidades o menos</p>
                </article>

            </div>

            {/* Productos con stock bajo */}
            <section className={styles.inventario}>

                <div className={styles.encabezadoTabla}>
                    <h2>Productos con stock bajo</h2>

                    <span className={styles.etiqueta}>
                        INVENTARIO
                    </span>
                </div>

                <div className={styles.tablaContainer}>
                    <div className={styles.tablaScroll}>
                        <table className={styles.tabla}>
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Categoría</th>
                                    <th>Stock</th>
                                </tr>
                            </thead>
                            {productos?.length > 0 && (
                                <tbody>
                                    {productos.map(producto => (
                                        <tr key={producto.id}>
                                            <td>{producto.nombre}</td>
                                            <td>{producto.categoria || '—'}</td>
                                            <td>
                                                {producto.stock === 0
                                                    ? '0 · Agotado'
                                                    : producto.stock}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            )}
                        </table>
                    </div>
                    {cargando && (
                        <p className={styles.sinDatos} role="status">Cargando resumen…</p>
                    )}
                    {error && (
                        <div className={styles.sinDatos}>
                            <p role="alert">{error}</p>
                            <button
                                type="button"
                                className={styles.reintentar}
                                onClick={reintentar}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}
                    {productos?.length === 0 && (
                        <p className={styles.sinDatos} role="status">
                            Todo el inventario está en buen nivel.
                        </p>
                    )}
                </div>

            </section>

        </div>
    );
}
