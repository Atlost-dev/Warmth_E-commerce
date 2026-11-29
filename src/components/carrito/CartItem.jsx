import { formatearPrecio } from '../../utils/formato';
import styles from './CartItem.module.css';

export default function CartItem({ item, procesando, onCambiarCantidad, onEliminar }) {
    const producto = item.producto || item;
    const nombre = producto.nombre || 'Producto';
    const categoria =
        producto.categoria?.nombre || producto.categoriaNombre || producto.categoria || '';
    const precioUnitario = Number(producto.precio ?? item.precioUnitario ?? 0);
    const stock = Number(producto.stock ?? 0);
    const cantidad = Number(item.cantidad ?? 1);
    const subtotalLinea = precioUnitario * cantidad;

    const puedeRestar = !procesando && cantidad > 1;
    const puedeSumar = !procesando && stock > 0 && cantidad < stock;

    return (
        <article className={`${styles.item} ${procesando ? styles.procesando : ''}`}>
            <div className={styles.imagen}>
                {producto.imagenUrl ? (
                    <img src={producto.imagenUrl} alt={nombre} />
                ) : (
                    <span className={styles.sinImagen} aria-hidden="true">
                        W
                    </span>
                )}
            </div>

            <div className={styles.info}>
                {categoria && <span className={styles.categoria}>{categoria}</span>}
                <h2 className={styles.nombre}>{nombre}</h2>
                <p className={styles.precioUnitario}>{formatearPrecio(precioUnitario)} c/u</p>
                {stock === 0 ? (
                    <p className={styles.agotado}>Agotado</p>
                ) : (
                    stock <= 5 && <p className={styles.stockBajo}>Quedan {stock}</p>
                )}
            </div>

            <div className={styles.cantidad}>
                <button
                    type="button"
                    aria-label={`Quitar uno de ${nombre}`}
                    disabled={!puedeRestar}
                    onClick={() => onCambiarCantidad(item.id, cantidad - 1)}
                >
                    −
                </button>
                <output aria-label={`Cantidad de ${nombre}`}>{cantidad}</output>
                <button
                    type="button"
                    aria-label={`Agregar uno de ${nombre}`}
                    disabled={!puedeSumar}
                    onClick={() => onCambiarCantidad(item.id, cantidad + 1)}
                >
                    +
                </button>
            </div>

            <p className={styles.subtotal}>{formatearPrecio(subtotalLinea)}</p>

            <button
                type="button"
                className={styles.eliminar}
                aria-label={`Eliminar ${nombre} del carrito`}
                disabled={procesando}
                onClick={() => onEliminar(item.id)}
            >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path
                        d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>
        </article>
    );
}