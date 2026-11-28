
import styles from './ResumenTab.module.css';

export default function ResumenTab() {

    return (
        <div className={styles.resumen}>

            <h2>Resumen general</h2>

            {/* Tarjetas de métricas */}
            <div className={styles.metricas}>

                <article className={styles.tarjeta}>
                    <span>Ventas totales</span>
                    <h3>$ —</h3>
                    <p>MXN</p>
                </article>

                <article className={styles.tarjeta}>
                    <span>Total de pedidos</span>
                    <h3>—</h3>
                    <p>Pedidos registrados</p>
                </article>

                <article className={styles.tarjeta}>
                    <span>Productos con stock bajo</span>
                    <h3>—</h3>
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
                    <table className={styles.tabla}>

                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Categoría</th>
                                <th>Stock</th>
                                <th>Precio</th>
                                <th>Estado</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td
                                    colSpan={5}
                                    className={styles.sinDatos}
                                >
                                    Pendiente de conexión con la API.
                                </td>
                            </tr>
                        </tbody>

                    </table>
                </div>

            </section>

        </div>
    );
}
