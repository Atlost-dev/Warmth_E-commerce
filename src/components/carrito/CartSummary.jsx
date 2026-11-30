import { calcularFaltanteEnvioGratis, UMBRAL_ENVIO_GRATIS } from '../../utils/envio';
import { formatearPrecio } from '../../utils/formato';
import styles from './CartSummary.module.css';

const TOTAL_SEGMENTOS = 20;

export default function CartSummary({
    cantidadTotal,
    subtotal,
    costoEnvio,
    total,
    children,
}) {
    const faltante = calcularFaltanteEnvioGratis(subtotal);
    const envioGratis = costoEnvio === 0 && subtotal > 0;
    const progreso = Math.min(subtotal / UMBRAL_ENVIO_GRATIS, 1);
    const segmentosActivos = Math.round(progreso * TOTAL_SEGMENTOS);
    const etiquetaProductos = cantidadTotal === 1 ? 'producto' : 'productos';

    return (
        <aside className={styles.panel} aria-label="Resumen del pedido">
            <h2 className={styles.titulo}>Resumen del pedido</h2>

            <div className={styles.envioBloque}>
                <span className={styles.etiqueta}>Envío gratis</span>

                <div
                    className={styles.barra}
                    role="progressbar"
                    aria-label="Progreso para envío gratis"
                    aria-valuemin={0}
                    aria-valuemax={UMBRAL_ENVIO_GRATIS}
                    aria-valuenow={Math.min(subtotal, UMBRAL_ENVIO_GRATIS)}
                >
                    {Array.from({ length: TOTAL_SEGMENTOS }, (_, indice) => (
                        <span
                            key={indice}
                            className={`${styles.segmento} ${
                                indice < segmentosActivos ? styles.segmentoActivo : ''
                            }`}
                        />
                    ))}
                </div>

                <div className={styles.escala}>
                    <span>$0</span>
                    <span>{formatearPrecio(UMBRAL_ENVIO_GRATIS)}</span>
                </div>

                <p className={styles.mensajeEnvio}>
                    {envioGratis ? (
                        <>
                            <span className={styles.acento}>Envío gratis</span> en este pedido.
                        </>
                    ) : (
                        <>
                            Te faltan{' '}
                            <span className={styles.acento}>{formatearPrecio(faltante)}</span> para
                            el envío gratis.
                        </>
                    )}
                </p>
            </div>

            <dl className={styles.desglose}>
                <div className={styles.fila}>
                    <dt>
                        Subtotal ({cantidadTotal} {etiquetaProductos})
                    </dt>
                    <dd>{formatearPrecio(subtotal)}</dd>
                </div>
                <div className={styles.fila}>
                    <dt>Envío</dt>
                    <dd className={envioGratis ? styles.acento : ''}>
                        {envioGratis ? 'Gratis' : formatearPrecio(costoEnvio)}
                    </dd>
                </div>
            </dl>

            <div className={styles.filaTotal}>
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
            </div>

            {children && <div className={styles.extra}>{children}</div>}
        </aside>
    );
}