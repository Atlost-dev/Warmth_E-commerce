import { useState } from 'react';
import VolumeKnob from './VolumeKnob';
import { formatearPrecio } from '../../utils/formato';
import { desplazarA } from '../../utils/desplazar';
import styles from './Hero.module.css';

export default function Hero({ destacado }) {
    const [saliendo, setSaliendo] = useState(false);

    // Mientras baja, los clics extra en la perilla se ignoran
    function irAlCatalogo() {
        if (saliendo) return;

        setSaliendo(true);
        desplazarA('catalogo', 1100).then(() => setSaliendo(false));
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
