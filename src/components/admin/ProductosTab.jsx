import { useEffect, useRef, useState } from 'react';
import styles from './ProductosTab.module.css';
import Modal from '../common/Modal';
import ProductoForm from './ProductoForm';
import ConfirmacionModal from './ConfirmacionModal';
import { obtenerCategoriasAdmin } from '../../services/categoriasService';
import {
    actualizarProducto,
    ajustarStockProducto,
    crearProducto,
    desactivarProducto,
    obtenerProductosAdmin
} from '../../services/productosService';
import { formatearPrecio } from '../../utils/formato';

const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// Si la consulta del stock real tarda más, se da por fallida y el producto sigue sin confirmar
const TIEMPO_LIMITE_CONSULTA = 10000;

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
    const [productoEditando, setProductoEditando] = useState(null);

    const [productoADesactivar, setProductoADesactivar] = useState(null);
    const [desactivando, setDesactivando] = useState(false);
    const [errorDesactivacion, setErrorDesactivacion] = useState('');

    const [productoAjustando, setProductoAjustando] = useState(null);
    const [ajuste, setAjuste] = useState('');
    const [ajustando, setAjustando] = useState(false);
    const [errorAjuste, setErrorAjuste] = useState('');
    // Productos cuyo último ajuste quedó en duda y no se pudo recargar: no se ajustan sin consultar antes
    const [idsSinConfirmar, setIdsSinConfirmar] = useState(new Set());
    const [verificando, setVerificando] = useState(false);

    const [accionEnCursoId, setAccionEnCursoId] = useState(null);
    const [errorAccion, setErrorAccion] = useState('');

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

    // Reemplazar los campos de una fila de la lista local
    function actualizarFila(id, cambios) {
        setProductos(actuales => actuales.map(item => (
            item.id === id ? { ...item, ...cambios } : item
        )));
    }

    function abrirNuevo() {
        setErrorAccion('');
        setProductoEditando(null);
        setModalAbierto(true);
    }

    function abrirEditar(producto) {
        setErrorAccion('');
        setProductoEditando(producto);
        setModalAbierto(true);
    }

    function cerrarFormulario() {
        if (!guardadoEnCurso.current) {
            setModalAbierto(false);
            setProductoEditando(null);
        }
    }

    async function guardarProducto(datos) {
        if (guardadoEnCurso.current) return;

        guardadoEnCurso.current = true;
        setGuardando(true);

        try {
            if (productoEditando) {
                // El stock no viaja en el PUT: se cambia con "Ajustar stock"
                const campos = { ...datos };
                delete campos.stock;

                // El PUT responde 204 sin cuerpo: la fila se actualiza con lo enviado
                await actualizarProducto(productoEditando.id, campos);
                actualizarFila(productoEditando.id, campos);
            } else {
                const creado = await crearProducto(datos);
                setProductos(actuales => [...actuales, creado]);
            }

            setModalAbierto(false);
            setProductoEditando(null);
        } finally {
            guardadoEnCurso.current = false;
            setGuardando(false);
        }
    }

    function solicitarDesactivacion(producto) {
        setErrorAccion('');
        setErrorDesactivacion('');
        setProductoADesactivar(producto);
    }

    async function confirmarDesactivacion() {
        if (!productoADesactivar || desactivando) return;

        setDesactivando(true);
        setErrorDesactivacion('');

        try {
            await desactivarProducto(productoADesactivar.id);
            actualizarFila(productoADesactivar.id, { activo: false });
            setProductoADesactivar(null);
        } catch (err) {
            setErrorDesactivacion(
                err.response?.data?.mensaje
                || 'No se pudo desactivar el producto.'
            );
        } finally {
            setDesactivando(false);
        }
    }

    // Recargar el inventario para conocer el stock real; si falla, el producto queda sin confirmar
    async function consultarStockReal(id) {
        try {
            const inventario = await obtenerProductosAdmin({ timeout: TIEMPO_LIMITE_CONSULTA });
            const stockPorId = new Map(inventario.map(item => [item.id, item.stock]));
            const actual = inventario.find(item => item.id === id) ?? null;

            // Solo se copia el stock: una respuesta atrasada no debe pisar precio, estado o destacado
            setProductos(actuales => actuales.map(item => (
                stockPorId.has(item.id) ? { ...item, stock: stockPorId.get(item.id) } : item
            )));
            setIdsSinConfirmar(new Set());
            // Solo refrescar el modal si sigue abierto con este producto
            setProductoAjustando(abierto => {
                if (abierto?.id !== id) return abierto;
                return actual ? { ...abierto, stock: actual.stock } : null;
            });

            return actual;
        } catch (err) {
            setIdsSinConfirmar(actuales => new Set(actuales).add(id));
            throw err;
        }
    }

    function abrirAjusteStock(producto) {
        setErrorAccion('');
        setErrorAjuste('');
        setAjuste('');
        setProductoAjustando(producto);

        if (!idsSinConfirmar.has(producto.id)) return;

        setVerificando(true);
        consultarStockReal(producto.id)
            .catch(() => setErrorAjuste(
                'No se pudo consultar el stock actual. Inténtalo de nuevo más tarde o recarga la página.'
            ))
            .finally(() => setVerificando(false));
    }

    function cerrarAjusteStock() {
        if (!ajustando) setProductoAjustando(null);
    }

    async function confirmarAjusteStock() {
        if (!productoAjustando || ajustando) return;

        const cantidad = Number(ajuste);

        if (ajuste.trim() === '' || !Number.isInteger(cantidad) || cantidad === 0) {
            setErrorAjuste('Escribe un número entero distinto de cero, por ejemplo 5 o -2.');
            return;
        }

        setAjustando(true);
        setErrorAjuste('');

        try {
            const resultado = await ajustarStockProducto(productoAjustando.id, cantidad);
            actualizarFila(productoAjustando.id, { stock: resultado.stock });
            setProductoAjustando(null);
        } catch (err) {
            const status = err.response?.status;

            // 4xx: la API lo rechazó y no aplicó nada, se puede corregir y reintentar
            if (status && status < 500) {
                setErrorAjuste(err.response.data?.mensaje || 'No se pudo ajustar el stock.');
                return;
            }

            // Sin respuesta o 5xx: el ajuste pudo aplicarse, así que se consulta el stock real
            setAjuste('');

            try {
                const actual = await consultarStockReal(productoAjustando.id);

                setErrorAjuste(
                    `No se confirmó el ajuste. El stock actual es ${actual?.stock ?? 'desconocido'}: revísalo antes de volver a intentar.`
                );
            } catch {
                setErrorAjuste(
                    'No se confirmó el ajuste ni se pudo consultar el stock actual. Recarga la página antes de volver a intentar.'
                );
            }
        } finally {
            setAjustando(false);
        }
    }

    // Reactivar o cambiar destacado: el PUT necesita el producto completo
    async function actualizarDesdeFila(producto, cambios) {
        if (accionEnCursoId !== null) return;

        setAccionEnCursoId(producto.id);
        setErrorAccion('');

        try {
            await actualizarProducto(producto.id, { ...producto, ...cambios });
            actualizarFila(producto.id, cambios);
        } catch (err) {
            setErrorAccion(
                err.response?.data?.mensaje
                || 'No se pudo actualizar el producto.'
            );
        } finally {
            setAccionEnCursoId(null);
        }
    }

    const categoriasActivas = categorias.filter(item => item.activo);
    const nombrePorCategoria = new Map(categorias.map(item => [item.id, item.nombre]));
    // Mientras se verifica, el producto sigue en idsSinConfirmar, así que también queda bloqueado
    const stockConfirmado = productoAjustando !== null && !idsSinConfirmar.has(productoAjustando.id);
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
                    onClick={abrirNuevo}
                >
                    + Nuevo producto
                </button>

            </div>

            {errorAccion && (
                <p className={styles.errorBanner} role="alert">
                    {errorAccion}
                </p>
            )}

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
                                    <td>
                                        {producto.stock}
                                        {idsSinConfirmar.has(producto.id) && ' (sin confirmar)'}
                                    </td>
                                    <td>{producto.activo ? 'Activo' : 'Inactivo'}</td>
                                    <td>
                                        <input
                                            type="checkbox"
                                            role="switch"
                                            className={styles.switch}
                                            aria-label={`Destacar ${producto.nombre}`}
                                            checked={producto.destacado}
                                            disabled={accionEnCursoId !== null}
                                            onChange={() => actualizarDesdeFila(producto, { destacado: !producto.destacado })}
                                        />
                                    </td>
                                    <td>
                                        <div className={styles.accionesCelda}>
                                            <button
                                                type="button"
                                                className={styles.botonAccion}
                                                onClick={() => abrirEditar(producto)}
                                                disabled={accionEnCursoId === producto.id}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className={styles.botonAccion}
                                                onClick={() => abrirAjusteStock(producto)}
                                                disabled={accionEnCursoId === producto.id || verificando}
                                            >
                                                Ajustar stock
                                            </button>

                                            {producto.activo ? (
                                                <button
                                                    type="button"
                                                    className={styles.botonPeligro}
                                                    onClick={() => solicitarDesactivacion(producto)}
                                                    disabled={accionEnCursoId === producto.id}
                                                >
                                                    Desactivar
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className={styles.botonAccion}
                                                    onClick={() => actualizarDesdeFila(producto, { activo: true })}
                                                    disabled={accionEnCursoId !== null}
                                                >
                                                    {accionEnCursoId === producto.id
                                                        ? 'Reactivando...'
                                                        : 'Reactivar'}
                                                </button>
                                            )}
                                        </div>
                                    </td>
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
                etiqueta={productoEditando ? 'Editar producto' : 'Nuevo producto'}
            >
                {modalAbierto && (
                    <ProductoForm
                        key={productoEditando?.id ?? 'nuevo'}
                        producto={productoEditando}
                        categorias={categoriasActivas}
                        guardando={guardando}
                        onGuardar={guardarProducto}
                        onCancelar={cerrarFormulario}
                    />
                )}
            </Modal>

            {/* Confirmación para desactivar producto */}
            <ConfirmacionModal
                abierto={productoADesactivar !== null}
                titulo="Desactivar producto"
                mensaje={
                    productoADesactivar
                        ? `¿Seguro que deseas desactivar "${productoADesactivar.nombre}"? Dejará de mostrarse en el catálogo público y podrás reactivarlo después.`
                        : ''
                }
                textoConfirmar="Desactivar"
                procesando={desactivando}
                error={errorDesactivacion}
                onCancelar={() => {
                    if (!desactivando) {
                        setProductoADesactivar(null);
                        setErrorDesactivacion('');
                    }
                }}
                onConfirmar={confirmarDesactivacion}
            />

            {/* Ajuste relativo de stock */}
            <ConfirmacionModal
                abierto={productoAjustando !== null}
                titulo="Ajustar stock"
                mensaje={
                    productoAjustando && (
                        <>
                            {verificando
                                ? `Consultando el stock actual de "${productoAjustando.nombre}"…`
                                : `Stock actual de "${productoAjustando.nombre}": ${productoAjustando.stock}.`}
                            <label className={styles.campoAjuste}>
                                Ajuste (positivo suma, negativo resta)
                                <input
                                    type="number"
                                    step="1"
                                    value={ajuste}
                                    onChange={(e) => {
                                        setAjuste(e.target.value);
                                        setErrorAjuste('');
                                    }}
                                    placeholder="Ej. 5 o -2"
                                    disabled={ajustando || !stockConfirmado}
                                    aria-busy={verificando}
                                />
                            </label>
                        </>
                    )
                }
                textoConfirmar="Aplicar ajuste"
                procesando={ajustando}
                error={errorAjuste}
                onCancelar={cerrarAjusteStock}
                onConfirmar={stockConfirmado ? confirmarAjusteStock : undefined}
            />
        </div>
    );
}
