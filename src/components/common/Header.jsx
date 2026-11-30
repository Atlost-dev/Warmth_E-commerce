import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { desplazarA } from '../../utils/desplazar';
import styles from './Header.module.css';

export default function Header() {
    const [menuAbierto, setMenuAbierto] = useState(false);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { estaAutenticado, esAdmin, cerrarSesion } = useAuth();
    const cerrarMenu = () => setMenuAbierto(false);

    // En la portada se desplaza con animación (id null = arriba); desde otra página navega normal
    function irASeccion(e, id) {
        cerrarMenu();
        if (pathname !== '/') return;

        e.preventDefault();
        desplazarA(id);
    }

    function manejarCerrarSesion() {
        cerrarSesion();
        cerrarMenu();
        navigate('/');
    }

    const { cantidadTotal: cantidadCarrito } = useCart();

    return (
        <header className={styles.header}>
            <div className={styles.barra}>
                <Link
                    to="/"
                    className={styles.logo}
                    aria-label="Warmth, ir al inicio"
                    onClick={(e) => irASeccion(e, null)}
                >
                    Warmth
                </Link>

                <nav
                    id="menu-principal"
                    className={`${styles.menu} ${menuAbierto ? styles.menuAbierto : ''}`}
                    aria-label="Principal"
                >
                    <a href="/#catalogo" className={styles.seccion} onClick={(e) => irASeccion(e, 'catalogo')}>
                        Catálogo
                    </a>
                    <a href="/#sobre-nosotros" className={styles.seccion} onClick={(e) => irASeccion(e, 'sobre-nosotros')}>
                        Sobre nosotros
                    </a>

                    {estaAutenticado ? (
                        <>
                            <Link to="/mi-cuenta" className={styles.enlace} onClick={cerrarMenu}>
                                Mi cuenta
                            </Link>
                            {esAdmin && (
                                <Link to="/admin" className={styles.seccion} onClick={cerrarMenu}>
                                    Admin
                                </Link>
                            )}
                        </>
                    ) : (
                        <Link to="/auth" className={styles.enlace} onClick={cerrarMenu}>
                            Iniciar sesión
                        </Link>
                    )}
                </nav>

                <div className={styles.acciones}>
                    {estaAutenticado ? (
                        <button
                            type="button"
                            className={styles.cerrarSesion}
                            onClick={manejarCerrarSesion}
                        >
                            Cerrar sesión
                        </button>
                    ) : (
                        <Link to="/auth?modo=registro" className={styles.registrarse} onClick={cerrarMenu}>
                            Registrarse
                        </Link>
                    )}

                    {!esAdmin && (
                        <Link
                            to="/carrito"
                            className={styles.carrito}
                            aria-label={`Carrito, ${cantidadCarrito} productos`}
                            onClick={cerrarMenu}
                        >
                            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                                <path
                                    d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <circle cx="9.5" cy="19" r="1.4" fill="currentColor" />
                                <circle cx="17" cy="19" r="1.4" fill="currentColor" />
                            </svg>
                            <span className={styles.contador}>{cantidadCarrito}</span>
                        </Link>
                    )}

                    <button
                        type="button"
                        className={styles.hamburguesa}
                        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={menuAbierto}
                        aria-controls="menu-principal"
                        onClick={() => setMenuAbierto(!menuAbierto)}
                    >
                        <span />
                        <span />
                    </button>
                </div>
            </div>
        </header>
    );
}
