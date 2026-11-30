import { useEffect, useRef, useState } from 'react';
import styles from './ProductosTab.module.css';
import Modal from '../common/Modal';
import ProductoForm from './ProductoForm';
import { obtenerCategoriasAdmin } from '../../services/categoriasService';
import { crearProducto, obtenerProductosAdmin } from '../../services/productosService';
import { formatearPrecio } from '../../utils/formato';

const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const filtrosEstado = {
    todos: () => true,
    activos: producto => producto.activo,
    inactivos: producto => !producto.activo,
    stockBajo: producto => producto.stock > 0 && producto.stock <= 5,
    agotados: producto => producto.stock === 0
};

export default function ProductosTab() {

    const [busqueda, setBusqueda] = useState('');
    const [categoria, setCategoria] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('todos');
    const [modalAbierto, setModalAbierto] = useState(false);
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);
    const guardadoEnCurso = useRef(false);

    useEffect(() => {
        let vigente = true;

        Promise.allSettled([obtenerProductosAdmin(), obtenerCategoriasAdmin()])
            .then(([inventario, catalogo]) => {
                if (!vigente) return;

                if (inventario.status === 'fulfilled') {
                    setProductos(inventario.value);
                }
                if (catalogo.status === 'fulfilled') {
                    setCategorias(catalogo.value);
                }

                if (inventario.status === 'rejected' && catalogo.status === 'rejected') {
                    setError('No se pudo cargar el inventario ni las categorías.');
                } else if (inventario.status === 'rejected') {
                    setError('No se pudo cargar la lista completa de productos.');
                } else if (catalogo.status === 'rejected') {
                    setError('No se pudieron cargar las categorías.');
                }
                setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, []);

    function cerrarFormulario() {
        if (!guardadoEnCurso.current) setModalAbierto(false);
    }

    async function guardarProducto(datos) {
        if (guardadoEnCurso.current) return;

        guardadoEnCurso.current = true;
        setGuardando(true);

        try {
            const creado = await crearProducto(datos);
            setProductos(actuales => [...actuales, creado]);
            setModalAbierto(false);
        } finally {
            guardadoEnCurso.current = false;
            setGuardando(false);
        }
    }

    const categoriasActivas = categorias.filter(item => item.activo);
    const nombrePorCategoria = new Map(categorias.map(item => [item.id, item.nombre]));
    const termino = normalizar(busqueda.trim());
    const productosVisibles = productos.filter(producto =>
        normalizar(producto.nombre).includes(termino)
        && (categoria === '' || String(producto.categoriaId) === categoria)
        && filtrosEstado[filtroActivo](producto)
    );

    return (
        <div className={styles.productos}>

            {/* Encabezado */}
            <div className={styles.encabezado}>

                <div>
                    <h2>Productos</h2>
                    <p>
                        Administra los equipos de audio de tu catálogo.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.botonPrincipal}
                    disabled={cargando || categoriasActivas.length === 0}
                    onClick={() => setModalAbierto(true)}
                >
                    + Nuevo producto
                </button>

            </div>

            {!cargando && !error && categoriasActivas.length === 0 && (
                <p role="status">Agrega una categoría activa para poder crear productos.</p>
            )}

            {/* Buscador y categorías */}
            <div className={styles.herramientas}>

                <input
                    type="search"
                    className={styles.buscador}
                    placeholder="Buscar por nombre"
                    aria-label="Buscar productos por nombre"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />

                <select
                    className={styles.selector}
                    aria-label="Filtrar por categoría"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                >
                    <option value="">
                        Todas las categorías
                    </option>
                    {categorias.map(item => (
                        <option key={item.id} value={item.id}>{item.nombre}</option>
                    ))}
                </select>

            </div>

            {/* Filtros de productos */}
            <div className={styles.filtros}>

                <button
                    type="button"
                    className={
                        filtroActivo === 'todos' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('todos')}
                    aria-pressed={filtroActivo === 'todos'}
                >
                    Todos
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'activos' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('activos')}
                    aria-pressed={filtroActivo === 'activos'}
                >
                    Activos
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'inactivos' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('inactivos')}
                    aria-pressed={filtroActivo === 'inactivos'}
                >
                    Inactivos
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'stockBajo' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('stockBajo')}
                    aria-pressed={filtroActivo === 'stockBajo'}
                >
                    Stock bajo
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'agotados' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('agotados')}
                    aria-pressed={filtroActivo === 'agotados'}
                >
                    Agotados
                </button>

            </div>

            {/* Tabla de productos */}
            <div className={styles.tablaContainer}>

                <div className={styles.tablaScroll}>
                    <table className={styles.tabla}>
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Estado</th>
                                <th>Destacado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productosVisibles.map(producto => (
                                <tr key={producto.id}>
                                    <td>
                                        <div className={styles.productoCelda}>
                                            <img src={producto.imagenUrl} alt="" loading="lazy" />
                                            {producto.nombre}
                                        </div>
                                    </td>
                                    <td>{nombrePorCategoria.get(producto.categoriaId) ?? '—'}</td>
                                    <td>{formatearPrecio(producto.precio)}</td>
                                    <td>{producto.stock}</td>
                                    <td>{producto.activo ? 'Activo' : 'Inactivo'}</td>
                                    <td>{producto.destacado ? 'Sí' : 'No'}</td>
                                    <td>—</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {cargando && <p className={styles.sinDatos} role="status">Cargando productos…</p>}
                {error && <p className={styles.sinDatos} role="alert">{error}</p>}
                {!cargando && !error && productosVisibles.length === 0 && (
                    <div className={styles.sinDatos} role="status">
                        <h3>Catálogo de productos</h3>
                        <p>{productos.length === 0
                            ? 'Todavía no hay productos registrados.'
                            : 'No hay productos que coincidan con los filtros.'}</p>
                    </div>
                )}

            </div>
            <Modal
                abierto={modalAbierto}
                onCerrar={cerrarFormulario}
                etiqueta="Nuevo producto"
            >
                {modalAbierto && (
                    <ProductoForm
                        categorias={categoriasActivas}
                        guardando={guardando}
                        onGuardar={guardarProducto}
                        onCancelar={cerrarFormulario}
                    />
                )}
            </Modal>
        </div>
    );
}
