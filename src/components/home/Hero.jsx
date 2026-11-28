import { useState } from 'react';
import VolumeKnob from './VolumeKnob';
import { formatearPrecio } from '../../utils/formato';
import styles from './Hero.module.css';

const DURACION_SCROLL = 1100;

// Curva de aceleración suave al inicio y al final
const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function Hero({ destacado }) {
    const [saliendo, setSaliendo] = useState(false);

    function irAlCatalogo() {
        const catalogo = document.getElementById('catalogo');
        if (!catalogo) return;

        const alturaHeader = document.querySelector('header')?.offsetHeight ?? 0;
        const destino = catalogo.getBoundingClientRect().top + window.scrollY - alturaHeader;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.scrollTo(0, destino);
            return;
        }

        const inicio = window.scrollY;
        const t0 = performance.now();
        setSaliendo(true);

        function paso(ahora) {
            const t = Math.min((ahora - t0) / DURACION_SCROLL, 1);
            window.scrollTo(0, inicio + (destino - inicio) * suavizar(t));

            if (t < 1) {
                requestAnimationFrame(paso);
            } else {
                setSaliendo(false);
            }
        }

        requestAnimationFrame(paso);
    }

    return (
        <section className={styles.hero}>
            <div className={`${styles.contenido} ${saliendo ? styles.saliendo : ''}`}>

                <div className={styles.superior}>
                    <p>Envío gratis desde $999 MXN</p>

                    {destacado && (
                        <p className={styles.destacado}>
                            <span className={styles.etiquetaDestacado}>Destacado</span>
                            <span>{destacado.nombre}</span>
                            <span>{formatearPrecio(destacado.precio)}</span>
                        </p>
                    )}
                </div>

                <div className={styles.titulo}>
                    <h1>Warmth</h1>
                    <p>
                        Audífonos, DACs y reproductores<br />
                        Hi-Fi para escuchar cada detalle.
                    </p>
                </div>

                <div className={styles.pie}>
                    <VolumeKnob onClick={irAlCatalogo} />
                </div>

            </div>
        </section>
    );
}
