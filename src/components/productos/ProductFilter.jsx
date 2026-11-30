import { useEffect, useRef, useState } from 'react';
import styles from './ProductFilter.module.css';

export default function ProductFilter({ categorias, categoriaId, onCategoria, busqueda, onBusqueda }) {
    const filaRef = useRef(null);
    const [hayMas, setHayMas] = useState(false);

    // Muestra la flecha solo si la fila tiene contenido oculto a la derecha
    useEffect(() => {
        const fila = filaRef.current;
        const revisar = () => setHayMas(fila.scrollLeft + fila.clientWidth < fila.scrollWidth - 1);

        revisar();
        fila.addEventListener('scroll', revisar);
        window.addEventListener('resize', revisar);

        return () => {
            fila.removeEventListener('scroll', revisar);
            window.removeEventListener('resize', revisar);
        };
    }, [categorias]);

    const opciones = [{ id: null, nombre: 'Todos' }, ...categorias];

    return (
        <div className={styles.filtros}>
            <div className={styles.contenedorFila}>
                <div ref={filaRef} className={styles.fila} role="group" aria-label="Categorías">
                    {opciones.map((categoria) => (
                        <button
                            key={categoria.id ?? 'todos'}
                            type="button"
                            className={`${styles.chip} ${categoriaId === categoria.id ? styles.activo : ''}`}
                            aria-pressed={categoriaId === categoria.id}
                            onClick={() => onCategoria(categoria.id)}
                        >
                            {categoria.nombre}
                        </button>
                    ))}
                </div>

                {hayMas && (
                    <button
                        type="button"
                        className={styles.flecha}
                        aria-label="Ver más categorías"
                        onClick={() => filaRef.current.scrollBy({ left: 160, behavior: 'smooth' })}
                    >
                        ›
                    </button>
                )}
            </div>

            <label className={styles.buscador}>
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                    <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <input
                    type="search"
                    placeholder="Buscar por nombre"
                    aria-label="Buscar por nombre"
                    value={busqueda}
                    onChange={(e) => onBusqueda(e.target.value)}
                />
            </label>
        </div>
    );
}
