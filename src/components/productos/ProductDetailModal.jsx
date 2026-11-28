import { useState } from 'react';
import { useNavigate } from 'react-router';
import Modal from '../common/Modal';
import { CLAVE_TOKEN } from '../../services/api';
import { formatearPrecio } from '../../utils/formato';
import styles from './ProductDetailModal.module.css';

export default function ProductDetailModal({ producto, categoria, onCerrar }) {
    const navigate = useNavigate();
    const disponible = producto.activo !== false && producto.stock > 0;
    const [cantidad, setCantidad] = useState(disponible ? 1 : 0);
    const [aviso, setAviso] = useState('');

    function agregar() {
        if (!localStorage.getItem(CLAVE_TOKEN)) {
            navigate('/auth');
            return;
        }

        // shortcut: sin CartContext todavía; conectar a POST /carrito/items cuando exista
        setAviso('El carrito estará disponible muy pronto.');
    }

    return (
        <Modal abierto onCerrar={onCerrar} etiqueta={producto.nombre} relleno={false}>
            <div className={styles.detalle}>
                <div className={`${styles.imagen} ${disponible ? '' : styles.agotado}`}>
                    <img src={producto.imagenUrl} alt={producto.nombre} />
                    {!disponible && <span className={styles.etiqueta}>Agotado</span>}
                </div>

                <div className={styles.info}>
                    <span className={styles.categoria}>{categoria}</span>
                    <h2 className={styles.nombre}>{producto.nombre}</h2>
                    <p className={styles.precio}>
                        {formatearPrecio(producto.precio)} <span>MXN</span>
                    </p>
                    <p className={`${styles.stock} ${disponible ? '' : styles.sinStock}`}>
                        {disponible
                            ? producto.stock <= 5
                                ? `Quedan ${producto.stock} en stock`
                                : 'Disponible'
                            : 'Agotado'}
                    </p>

                    <hr className={styles.divisor} />

                    <h3 className={styles.subtitulo}>Especificaciones</h3>
                    <p className={styles.descripcion}>{producto.descripcion}</p>

                    <div className={styles.compra}>
                        <div className={styles.cantidad}>
                            <button
                                type="button"
                                aria-label="Quitar uno"
                                disabled={!disponible || cantidad <= 1}
                                onClick={() => setCantidad((c) => Math.max(c - 1, 1))}
                            >
                                −
                            </button>
                            <output aria-label="Cantidad">{cantidad}</output>
                            <button
                                type="button"
                                aria-label="Agregar uno"
                                disabled={!disponible || cantidad >= producto.stock}
                                onClick={() => setCantidad((c) => Math.min(c + 1, producto.stock))}
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            className={styles.agregar}
                            disabled={!disponible}
                            onClick={agregar}
                        >
                            Agregar al carrito
                        </button>
                    </div>

                    <p className={styles.nota} role="status">
                        {aviso || (disponible
                            ? <><strong>Envío gratis</strong> en compras desde $999.</>
                            : 'Este producto no está disponible por ahora.')}
                    </p>
                </div>
            </div>
        </Modal>
    );
}
