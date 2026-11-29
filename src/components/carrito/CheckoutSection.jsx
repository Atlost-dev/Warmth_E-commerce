import { Link } from 'react-router';
import { formatearPrecio } from '../../utils/formato';
import styles from './CheckoutSection.module.css';

const METODOS_PAGO = [
    { valor: 'Tarjeta', etiqueta: 'Tarjeta', icono: 'tarjeta' },
    { valor: 'Transferencia', etiqueta: 'Transferencia', icono: 'transferencia' },
    { valor: 'Pago contra entrega', etiqueta: 'Contra entrega', icono: 'entrega' },
];

export default function CheckoutSection({
    direcciones,
    cargandoDirecciones,
    errorDirecciones,
    onReintentarDirecciones,
    direccionId,
    onSeleccionarDireccion,
    metodoPago,
    onSeleccionarMetodo,
    total,
    confirmando,
    errorPedido,
    onConfirmar,
}) {
    const puedeConfirmar =
        !cargandoDirecciones &&
        direcciones.length > 0 &&
        Boolean(direccionId) &&
        Boolean(metodoPago) &&
        !confirmando;

    return (
        <div className={styles.checkout}>
            <div className={styles.bloque}>
                <div className={styles.encabezado}>
                    <span className={styles.etiqueta}>Dirección de envío</span>
                    <Link to="/mi-cuenta" className={styles.administrar}>
                        Administrar
                    </Link>
                </div>

                {cargandoDirecciones ? (
                    <p className={styles.estadoTexto}>Cargando direcciones...</p>
                ) : errorDirecciones ? (
                    <div className={styles.cajaEstado}>
                        <p className={styles.estadoTexto}>{errorDirecciones}</p>
                        <button
                            type="button"
                            className={styles.botonSecundario}
                            onClick={onReintentarDirecciones}
                        >
                            Reintentar
                        </button>
                    </div>
                ) : direcciones.length === 0 ? (
                    <div className={styles.sinDirecciones}>
                        <p>Aún no tienes direcciones guardadas.</p>
                        <Link to="/mi-cuenta" className={styles.botonAgregar}>
                            Agregar en Mi cuenta
                        </Link>
                    </div>
                ) : (
                    <div className={styles.listaDirecciones} role="radiogroup" aria-label="Dirección de envío">
                        {direcciones.map((dir) => {
                            const seleccionada = String(dir.id) === String(direccionId);
                            const titulo = dir.alias || `${dir.calle} ${dir.numeroExterior || ''}`.trim();
                            const linea1 = [
                                `${dir.calle || ''} ${dir.numeroExterior || ''}`.trim(),
                                dir.colonia,
                            ]
                                .filter(Boolean)
                                .join(', ');
                            const linea2 = [dir.ciudad, dir.estado, dir.codigoPostal]
                                .filter(Boolean)
                                .join(', ');

                            return (
                                <label
                                    key={dir.id}
                                    className={`${styles.tarjetaDireccion} ${
                                        seleccionada ? styles.tarjetaActiva : ''
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="direccionEnvio"
                                        value={dir.id}
                                        checked={seleccionada}
                                        onChange={() => onSeleccionarDireccion(dir.id)}
                                        className={styles.radioOculto}
                                    />
                                    <span className={styles.indicadorRadio} aria-hidden="true" />
                                    <span className={styles.datosDireccion}>
                                        <span className={styles.filaTitulo}>
                                            <strong>{titulo}</strong>
                                            {dir.predeterminada && (
                                                <span className={styles.badge}>Predeterminada</span>
                                            )}
                                        </span>
                                        {linea1 && <span className={styles.linea}>{linea1}</span>}
                                        {linea2 && <span className={styles.linea}>{linea2}</span>}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className={styles.bloque}>
                <span className={styles.etiqueta}>Método de pago</span>
                <div className={styles.metodos} role="radiogroup" aria-label="Método de pago">
                    {METODOS_PAGO.map((metodo) => {
                        const activo = metodoPago === metodo.valor;
                        return (
                            <button
                                key={metodo.valor}
                                type="button"
                                role="radio"
                                aria-checked={activo}
                                className={`${styles.metodo} ${activo ? styles.metodoActivo : ''}`}
                                onClick={() => onSeleccionarMetodo(metodo.valor)}
                            >
                                <IconoMetodo tipo={metodo.icono} />
                                <span>{metodo.etiqueta}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {errorPedido && (
                <p className={styles.alerta} role="alert">
                    {errorPedido}
                </p>
            )}

            <button
                type="button"
                className={styles.botonConfirmar}
                disabled={!puedeConfirmar}
                onClick={onConfirmar}
            >
                {confirmando
                    ? 'Confirmando pedido...'
                    : `Confirmar pedido · ${formatearPrecio(total)}`}
            </button>

            <p className={styles.nota}>Pago simulado: no se realiza ningún cargo.</p>
        </div>
    );
}

function IconoMetodo({ tipo }) {
    if (tipo === 'tarjeta') {
        return (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                <path d="M3 10h18" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
        );
    }

    if (tipo === 'transferencia') {
        return (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                    d="M7 7h11m0 0-3-3m3 3-3 3M17 17H6m0 0 3-3m-3 3 3 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
                d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m0 0 8-4.5M12 12 4 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}