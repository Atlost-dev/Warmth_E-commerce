import { Link } from 'react-router';
import styles from './NotFound.module.css';

export default function NotFound() {
    return (
        <main className={styles.pagina}>
            <div className={styles.contenido}>
                <p className={styles.etiqueta}>Error 404</p>

                <div className={styles.centro}>
                    {/* El lector de pantalla oye la frase; los dígitos y la W son decoración */}
                    <h1 className={styles.numero} aria-label="Error 404: página no encontrada">
                        <span aria-hidden="true">4</span>
                        <span className={styles.icono} aria-hidden="true">W</span>
                        <span aria-hidden="true">4</span>
                    </h1>

                    <p className={styles.mensaje}>
                        Esta página no existe o cambió de dirección. Los audífonos siguen en el catálogo.
                    </p>

                    <div className={styles.acciones}>
                        {/* <a> y no <Link>: igual que el Header, la recarga deja que el navegador baje solo a #catalogo */}
                        <a href="/#catalogo" className={styles.primario}>Ver catálogo</a>
                        <Link to="/" className={styles.secundario}>Volver al inicio</Link>
                    </div>
                </div>

                <div className={styles.franja}>
                    <p>Envío gratis desde $999 MXN</p>
                    <p>Audio Hi-Fi en México</p>
                </div>
            </div>
        </main>
    );
}
