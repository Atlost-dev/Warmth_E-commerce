import { useEffect, useRef, useState } from 'react';
import Modal from '../common/Modal';
import CategoriaForm from './CategoriaForm';
import ConfirmacionModal from './ConfirmacionModal';
import {
    actualizarCategoria,
    crearCategoria,
    desactivarCategoria,
    obtenerCategoriasAdmin
} from '../../services/categoriasService';
import styles from './CategoriasTab.module.css';

const normalizar = texto => texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const filtrosEstado = {
    todas: () => true,
    activas: categoria => categoria.activo,
    inactivas: categoria => !categoria.activo
};

export default function CategoriasTab() {

    const [busqueda, setBusqueda] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('todas');
    const [recarga, setRecarga] = useState(0);

    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [errorAccion, setErrorAccion] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [categoriaEditando, setCategoriaEditando] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const guardadoEnCurso = useRef(false);
    const versionLista = useRef(0);

    const [categoriaADesactivar, setCategoriaADesactivar] = useState(null);
    const [desactivando, setDesactivando] = useState(false);
    const [errorDesactivacion, setErrorDesactivacion] = useState('');

    const [reactivandoId, setReactivandoId] = useState(null);

    useEffect(() => {
        let vigente = true;
        const versionCarga = versionLista.current;

        obtenerCategoriasAdmin()
            .then(datos => {
                if (!vigente || versionCarga !== versionLista.current) return;
                setCategorias(datos);
                setError('');
            })
            .catch(err => {
                if (!vigente || versionCarga !== versionLista.current) return;
                setError(
                    err.response?.data?.mensaje
                    || 'No se pudieron cargar las categorías.'
                );
            })
            .finally(() => {
                if (!vigente || versionCarga !== versionLista.current) return;
                setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, [recarga]);

    function reintentar() {
        versionLista.current += 1;
        setCargando(true);
        setError('');
        setRecarga(actual => actual + 1);
    }

    function abrirNuevaCategoria() {
        setErrorAccion('');
        setCategoriaEditando(null);
        setModalAbierto(true);
    }

    function abrirEditarCategoria(categoria) {
        setErrorAccion('');
        setCategoriaEditando(categoria);
        setModalAbierto(true);
    }

    function cerrarFormulario() {
        if (!guardadoEnCurso.current) {
            setModalAbierto(false);
            setCategoriaEditando(null);
        }
    }

    async function manejarGuardarCategoria(datos) {
        if (guardadoEnCurso.current) return;

        guardadoEnCurso.current = true;
        setGuardando(true);

        try {
            if (categoriaEditando) {
                const payload = {
                    nombre: datos.nombre,
                    descripcion: datos.descripcion,
                    activo: datos.activo
                };
                await actualizarCategoria(categoriaEditando.id, payload);
                setCategorias(actuales => actuales.map(item => (
                    item.id === categoriaEditando.id
                        ? { ...item, ...payload }
                        : item
                )));
            } else {
                const creada = await crearCategoria({
                    nombre: datos.nombre,
                    descripcion: datos.descripcion
                });
                versionLista.current += 1;
                setCategorias(actuales => [...actuales, creada]);
            }

            setModalAbierto(false);
            setCategoriaEditando(null);
        } finally {
            guardadoEnCurso.current = false;
            setGuardando(false);
        }
    }

    function solicitarDesactivacion(categoria) {
        setErrorAccion('');
        setErrorDesactivacion('');
        setCategoriaADesactivar(categoria);
    }

    async function confirmarDesactivacion() {
        if (!categoriaADesactivar || desactivando) return;

        setDesactivando(true);
        setErrorDesactivacion('');

        try {
            await desactivarCategoria(categoriaADesactivar.id);
            setCategorias(actuales => actuales.map(item => (
                item.id === categoriaADesactivar.id
                    ? { ...item, activo: false }
                    : item
            )));
            setCategoriaADesactivar(null);
        } catch (err) {
            setErrorDesactivacion(
                err.response?.data?.mensaje
                || 'No se pudo desactivar la categoría.'
            );
        } finally {
            setDesactivando(false);
        }
    }

    async function manejarReactivar(categoria) {
        if (reactivandoId !== null) return;

        setReactivandoId(categoria.id);
        setErrorAccion('');

        try {
            await actualizarCategoria(categoria.id, {
                nombre: categoria.nombre,
                descripcion: categoria.descripcion ?? '',
                activo: true
            });
            setCategorias(actuales => actuales.map(item => (
                item.id === categoria.id
                    ? { ...item, activo: true }
                    : item
            )));
        } catch (err) {
            setErrorAccion(
                err.response?.data?.mensaje
                || 'No se pudo reactivar la categoría.'
            );
        } finally {
            setReactivandoId(null);
        }
    }

    const termino = normalizar(busqueda.trim());
    const categoriasVisibles = categorias.filter(categoria => (
        normalizar(categoria.nombre).includes(termino)
        && filtrosEstado[filtroActivo](categoria)
    ));

    return (
        <div className={styles.categorias}>

            {/* Encabezado */}
            <div className={styles.encabezado}>

                <div>
                    <h2>Categorías</h2>

                    <p>
                        Organiza las categorías del catálogo de Warmth.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.botonPrincipal}
                    disabled={cargando || Boolean(error)}
                    onClick={abrirNuevaCategoria}
                >
                    + Nueva categoría
                </button>

            </div>

            {errorAccion && (
                <p className={styles.errorBanner} role="alert">
                    {errorAccion}
                </p>
            )}

            {/* Buscador */}
            <input
                type="search"
                className={styles.buscador}
                placeholder="Buscar categoría"
                aria-label="Buscar categoría"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            {/* Filtros */}
            <div className={styles.filtros}>

                <button
                    type="button"
                    className={
                        filtroActivo === 'todas' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('todas')}
                    aria-pressed={filtroActivo === 'todas'}
                >
                    Todas
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'activas' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('activas')}
                    aria-pressed={filtroActivo === 'activas'}
                >
                    Activas
                </button>

                <button
                    type="button"
                    className={
                        filtroActivo === 'inactivas' ? styles.activo : ''
                    }
                    onClick={() => setFiltroActivo('inactivas')}
                    aria-pressed={filtroActivo === 'inactivas'}
                >
                    Inactivas
                </button>

            </div>

            {/* Tabla de categorías */}
            <div className={styles.tablaContainer}>

                <table className={styles.tabla}>

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        {cargando && (
                            <tr>
                                <td
                                    colSpan={4}
                                    className={styles.sinDatos}
                                    role="status"
                                >
                                    <p>Cargando categorías…</p>
                                </td>
                            </tr>
                        )}

                        {!cargando && error && (
                            <tr>
                                <td
                                    colSpan={4}
                                    className={styles.sinDatos}
                                    role="alert"
                                >
                                    <h3>No se pudieron cargar las categorías</h3>
                                    <p>{error}</p>
                                    <button
                                        type="button"
                                        className={styles.botonReintentar}
                                        onClick={reintentar}
                                    >
                                        Reintentar
                                    </button>
                                </td>
                            </tr>
                        )}

                        {!cargando && !error && categoriasVisibles.length === 0 && (
                            <tr>
                                <td
                                    colSpan={4}
                                    className={styles.sinDatos}
                                    role="status"
                                >
                                    <h3>Categorías del catálogo</h3>
                                    <p>
                                        {categorias.length === 0
                                            ? 'Todavía no hay categorías registradas.'
                                            : 'No hay categorías que coincidan con los filtros.'}
                                    </p>
                                </td>
                            </tr>
                        )}

                        {!cargando && !error && categoriasVisibles.map(categoria => (
                            <tr key={categoria.id}>
                                <td className={styles.idCelda}>{categoria.id}</td>
                                <td>{categoria.nombre}</td>
                                <td>{categoria.activo ? 'Activa' : 'Inactiva'}</td>
                                <td>
                                    <div className={styles.accionesCelda}>
                                        <button
                                            type="button"
                                            className={styles.botonAccion}
                                            onClick={() => abrirEditarCategoria(categoria)}
                                            disabled={reactivandoId === categoria.id}
                                        >
                                            Editar
                                        </button>

                                        {categoria.activo ? (
                                            <button
                                                type="button"
                                                className={styles.botonPeligro}
                                                onClick={() => solicitarDesactivacion(categoria)}
                                            >
                                                Desactivar
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className={styles.botonAccion}
                                                onClick={() => manejarReactivar(categoria)}
                                                disabled={reactivandoId !== null}
                                            >
                                                {reactivandoId === categoria.id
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

            {/* Modal para crear o editar categorías */}
            <Modal
                abierto={modalAbierto}
                onCerrar={cerrarFormulario}
                ancho="600px"
                etiqueta={categoriaEditando ? 'Editar categoría' : 'Nueva categoría'}
            >
                {modalAbierto && (
                    <CategoriaForm
                        key={categoriaEditando?.id ?? 'nueva'}
                        categoria={categoriaEditando}
                        guardando={guardando}
                        onGuardar={manejarGuardarCategoria}
                        onCancelar={cerrarFormulario}
                    />
                )}
            </Modal>

            {/* Modal de confirmación para desactivar categoría */}
            <ConfirmacionModal
                abierto={categoriaADesactivar !== null}
                etiqueta="GESTIÓN DE CATÁLOGO"
                titulo="Desactivar categoría"
                mensaje={
                    categoriaADesactivar
                        ? `¿Seguro que deseas desactivar la categoría "${categoriaADesactivar.nombre}"? Dejará de mostrarse en el catálogo público y podrás reactivarla después.`
                        : ''
                }
                textoConfirmar="Desactivar"
                procesando={desactivando}
                error={errorDesactivacion}
                onCancelar={() => {
                    if (!desactivando) {
                        setCategoriaADesactivar(null);
                        setErrorDesactivacion('');
                    }
                }}
                onConfirmar={confirmarDesactivacion}
            />

        </div>
    );
}
