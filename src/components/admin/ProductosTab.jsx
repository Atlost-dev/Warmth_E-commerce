import { useState } from 'react';
import styles from './ProductosTab.module.css';
import Modal from '../common/Modal';
import ProductoForm from './ProductoForm';

export default function ProductosTab() {

    const [busqueda, setBusqueda] = useState('');
    const [categoria, setCategoria] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('todos');
    const [modalAbierto, setModalAbierto] = useState(false);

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
                    onClick={() => setModalAbierto(true)}
                >
                    + Nuevo producto
                </button>

            </div>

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
                        <tr>
                            <td
                                colSpan={7}
                                className={styles.sinDatos}
                            >
                                <h3>Catálogo de productos</h3>

                                <p>
                                    Pendiente de conexión con la API.
                                </p>
                            </td>
                        </tr>
                    </tbody>

                </table>

            </div>
            <Modal
                abierto={modalAbierto}
                onCerrar={() => setModalAbierto(false)}
            >
                {modalAbierto && (
                    <ProductoForm
                        onCancelar={() => setModalAbierto(false)}
                    />
                )}
            </Modal>
        </div>
    );
}
