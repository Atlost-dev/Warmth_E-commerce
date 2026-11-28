
import { useEffect, useRef } from 'react';
import styles from './Modal.module.css';

export default function Modal({
    abierto,
    onCerrar,
    children,
    ancho = '1000px'
}) {
    const modalRef = useRef(null);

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
            aria-label="Ventana de formulario"
            onCancel={(e) => {
                e.preventDefault();
                onCerrar();
            }}
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onCerrar();
                }
            }}
        >
            <div className={styles.contenido}>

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
