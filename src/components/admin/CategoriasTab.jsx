
import { useState } from 'react';
import Modal from '../common/Modal';
import CategoriaForm from './CategoriaForm';
import styles from './CategoriasTab.module.css';

export default function CategoriasTab() {

    const [busqueda, setBusqueda] = useState('');
    const [filtroActivo, setFiltroActivo] = useState('todas');
    const [modalAbierto, setModalAbierto] = useState(false);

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
                    onClick={() => setModalAbierto(true)}
                >
                    + Nueva categoría
                </button>

            </div>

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

                        <tr>
                            <td
                                colSpan={4}
                                className={styles.sinDatos}
                            >
                                <h3>Categorías del catálogo</h3>

                                <p>
                                    Pendiente de conexión con la API.
                                </p>
                            </td>
                        </tr>

                    </tbody>

                </table>

            </div>

            {/* Modal para crear categorías */}
            <Modal
                abierto={modalAbierto}
                onCerrar={() => setModalAbierto(false)}
                ancho="600px"
            >
                {modalAbierto && (
                    <CategoriaForm
                        onCancelar={() => setModalAbierto(false)}
                    />
                )}
            </Modal>

        </div>
    );
}
