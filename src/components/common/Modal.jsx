import { useEffect, useRef } from 'react';
import styles from './Modal.module.css';

export default function Modal({
    abierto,
    onCerrar,
    children,
    ancho = '1000px',
    etiqueta = 'Ventana de formulario',
    relleno = true
}) {
    const modalRef = useRef(null);
    // Evita cerrar al arrastrar una selección desde el contenido hasta el fondo
    const pulsadoEnFondo = useRef(false);

    useEffect(() => {
        const modal = modalRef.current;

        if (abierto && !modal.open) {
            modal.showModal();
        }

        if (!abierto && modal.open) {
            modal.close();
        }
    }, [abierto]);

    return (
        <dialog
            ref={modalRef}
            className={styles.modal}
            style={{ maxWidth: ancho }}
            aria-label={etiqueta}
            onCancel={(e) => {
                e.preventDefault();
                onCerrar();
            }}
            onMouseDown={(e) => {
                pulsadoEnFondo.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
                if (pulsadoEnFondo.current && e.target === e.currentTarget) {
                    onCerrar();
                }
            }}
        >
            <div className={`${styles.contenido} ${relleno ? '' : styles.sinRelleno}`}>

                <button
                    type="button"
                    className={styles.cerrar}
                    onClick={onCerrar}
                    aria-label="Cerrar ventana"
                >
                    ×
                </button>

                {children}

            </div>
        </dialog>
    );
}
