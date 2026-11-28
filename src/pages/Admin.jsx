
import { useState } from 'react';
import styles from './Admin.module.css';
import ResumenTab from '../components/admin/ResumenTab';
import ProductosTab from '../components/admin/ProductosTab';
import CategoriasTab from '../components/admin/CategoriasTab';
import PedidosTab from '../components/admin/PedidosTab';

export default function Admin() {

    const [pestanaActiva, setPestanaActiva] = useState('resumen');

    return (
        <main className={styles.adminContainer}>

            {/* Encabezado del panel */}
            <section className={styles.encabezado}>
                <span className={styles.etiqueta}>
                    PANEL DE ADMINISTRACIÓN
                </span>

                <h1>Administración</h1>

                <p>
                    Gestiona el catálogo, inventario y pedidos de Warmth.
                </p>
            </section>

            {/* Navegación entre pestañas */}
            <nav className={styles.pestanas} aria-label="Administración">

                <button
                    type="button"
                    className={pestanaActiva === 'resumen' ? styles.activa : ''}
                    onClick={() => setPestanaActiva('resumen')}
                    aria-pressed={pestanaActiva === 'resumen'}
                >
                    Resumen
                </button>

                <button
                    type="button"
                    className={pestanaActiva === 'productos' ? styles.activa : ''}
                    onClick={() => setPestanaActiva('productos')}
                    aria-pressed={pestanaActiva === 'productos'}
                >
                    Productos
                </button>

                <button
                    type="button"
                    className={pestanaActiva === 'categorias' ? styles.activa : ''}
                    onClick={() => setPestanaActiva('categorias')}
                    aria-pressed={pestanaActiva === 'categorias'}
                >
                    Categorías
                </button>

                <button
                    type="button"
                    className={pestanaActiva === 'pedidos' ? styles.activa : ''}
                    onClick={() => setPestanaActiva('pedidos')}
                    aria-pressed={pestanaActiva === 'pedidos'}
                >
                    Pedidos
                </button>

            </nav>

            {/* Contenido de la pestaña seleccionada */}
            <section className={styles.contenido}>

                {pestanaActiva === 'resumen' && (
                    <ResumenTab />
                )}

                {pestanaActiva === 'productos' && (
                    <ProductosTab />
                )}

                {pestanaActiva === 'categorias' && (
                    <CategoriasTab />
                )}

                {pestanaActiva === 'pedidos' && (
                    <PedidosTab />
                )}

            </section>

        </main>
    );
}
