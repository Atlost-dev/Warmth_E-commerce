import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import Hero from '../components/home/Hero';
import ProductFilter from '../components/productos/ProductFilter';
import ProductCard from '../components/productos/ProductCard';
import ProductDetailModal from '../components/productos/ProductDetailModal';
import { obtenerProductos } from '../services/productosService';
import { obtenerCategorias } from '../services/categoriasService';
import { desplazarA } from '../utils/desplazar';
import styles from './Home.module.css';

// Compara sin mayúsculas ni acentos: "audifonos" encuentra "Audífonos"
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function Home() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);
    const [intento, setIntento] = useState(0);

    const [categoriaId, setCategoriaId] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [seleccionado, setSeleccionado] = useState(null);
    const { hash } = useLocation();

    useEffect(() => {
        if (!hash) window.scrollTo(0, 0);
    }, [hash]);

    useEffect(() => {
        if (cargando) return;
        if (hash === '#catalogo' || hash === '#sobre-nosotros') {
            desplazarA(hash.slice(1));
        }
    }, [hash, cargando]);

    useEffect(() => {
        let vigente = true;

        Promise.all([obtenerProductos(), obtenerCategorias()])
            .then(([listaProductos, listaCategorias]) => {
                if (!vigente) return;
                // El catálogo público solo muestra productos activos
                setProductos(listaProductos.filter((p) => p.activo !== false));
                setCategorias(listaCategorias.filter((c) => c.activo !== false));
                setError(false);
            })
            .catch(() => vigente && setError(true))
            .finally(() => vigente && setCargando(false));

        return () => {
            vigente = false;
        };
    }, [intento]);

    function reintentar() {
        setCargando(true);
        setError(false);
        setIntento(intento + 1);
    }

    const nombreCategoria = (id) => categorias.find((c) => c.id === id)?.nombre ?? '';
    const destacado = productos.find((p) => p.destacado && p.stock > 0);

    const texto = normalizar(busqueda.trim());
    const visibles = productos.filter((p) =>
        (categoriaId === null || p.categoriaId === categoriaId) &&
        normalizar(p.nombre).includes(texto)
    );

    let contenido;

    if (cargando) {
        contenido = (
            <div className={styles.grid} aria-busy="true" aria-label="Cargando productos">
                {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className={styles.esqueleto}>
                        <span className={styles.esqueletoImagen} />
                        <span className={styles.esqueletoLinea} />
                        <span className={styles.esqueletoLineaCorta} />
                    </div>
                ))}
            </div>
        );
    } else if (error) {
        contenido = (
            <div className={styles.mensaje} role="alert">
                <p>No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.</p>
                <button type="button" className={styles.boton} onClick={reintentar}>
                    Reintentar
                </button>
            </div>
        );
    } else if (visibles.length === 0) {
        contenido = (
            <div className={styles.mensaje}>
                <p>
                    {busqueda.trim()
                        ? `No encontramos productos con "${busqueda.trim()}".`
                        : 'No hay productos en esta categoría.'}
                </p>
            </div>
        );
    } else {
        contenido = (
            <div className={styles.grid}>
                {visibles.map((producto) => (
                    <ProductCard
                        key={producto.id}
                        producto={producto}
                        categoria={nombreCategoria(producto.categoriaId)}
                        onClick={() => setSeleccionado(producto)}
                    />
                ))}
            </div>
        );
    }

    return (
        <main>
            <Hero destacado={destacado} />

            <section id="catalogo" className={styles.catalogo}>
                <h2 className={styles.titulo}>
                    Catálogo{' '}
                    {!cargando && !error && (
                        <span>{visibles.length} {visibles.length === 1 ? 'producto' : 'productos'}</span>
                    )}
                </h2>

                <ProductFilter
                    categorias={categorias}
                    categoriaId={categoriaId}
                    onCategoria={setCategoriaId}
                    busqueda={busqueda}
                    onBusqueda={setBusqueda}
                />

                {contenido}
            </section>

            <section id="sobre-nosotros" className={styles.nosotros} aria-labelledby="sobre-nosotros-titulo">
                <h2 id="sobre-nosotros-titulo" className={styles.etiqueta}>Sobre nosotros</h2>
                <p className={styles.lema}>Deja que la calidez del sonido te envuelva.</p>
                <p className={styles.texto}>
                    Warmth es una tienda en línea de audio de alta fidelidad. Reunimos audífonos
                    in-ear y de diadema, DACs y reproductores dedicados para quienes quieren
                    escuchar su música como fue grabada, con envío a todo México.
                </p>
            </section>

            {seleccionado && (
                <ProductDetailModal
                    key={seleccionado.id}
                    producto={seleccionado}
                    categoria={nombreCategoria(seleccionado.categoriaId)}
                    onCerrar={() => setSeleccionado(null)}
                />
            )}
        </main>
    );
}
