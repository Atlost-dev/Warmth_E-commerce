import styles from './VolumeKnob.module.css';

export default function VolumeKnob({ onClick }) {
    return (
        <button type="button" className={styles.boton} onClick={onClick}>
            <span className={styles.perilla} aria-hidden="true">
                <span className={styles.marcas} />
                <span className={styles.dial}>
                    <span className={styles.aguja} />
                </span>
            </span>
            Ver catálogo
        </button>
    );
}
