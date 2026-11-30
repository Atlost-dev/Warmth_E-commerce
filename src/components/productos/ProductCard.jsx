import { formatearPrecio } from '../../utils/formato';
import styles from './ProductCard.module.css';

export default function ProductCard({ producto, categoria, onClick }) {
    const agotado = producto.stock === 0;
    const pocos = !agotado && producto.stock <= 5;

    return (
        <button type="button" className={styles.tarjeta} onClick={onClick}>
            <div className={`${styles.imagen} ${agotado ? styles.agotado : ''}`}>
                <img src={producto.imagenUrl} alt={producto.nombre} loading="lazy" />
                {agotado && <span className={styles.etiqueta}>Agotado</span>}
            </div>

            <span className={styles.categoria}>{categoria}</span>
            <span className={styles.nombre}>{producto.nombre}</span>
            <span className={styles.precio}>
                {formatearPrecio(producto.precio)}
                {pocos && <span className={styles.quedan}> · Quedan {producto.stock}</span>}
            </span>
        </button>
    );
}
