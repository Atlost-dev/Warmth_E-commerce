import Modal from '../common/Modal';
import styles from './ConfirmacionModal.module.css';

export default function ConfirmacionModal({
    abierto = false,
    titulo,
    mensaje,
    textoConfirmar = 'Confirmar',
    onCancelar,
    onConfirmar,
    procesando = false,
    error = '',
    etiqueta = 'GESTIÓN DE CATÁLOGO'
}) {

    return (
        <Modal
            abierto={abierto}
            onCerrar={() => {
                if (!procesando) {
                    onCancelar();
                }
            }}
            ancho="500px"
            etiqueta={titulo}
        >

            <div className={styles.confirmacion}>

                <span className={styles.etiqueta}>
                    {etiqueta}
                </span>

                <div className={styles.icono}>
                    !
                </div>

                <h2>{titulo}</h2>

                <p className={styles.mensaje}>
                    {mensaje}
                </p>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                <div className={styles.acciones}>

                    <button
                        type="button"
                        className={styles.secundario}
                        onClick={onCancelar}
                        disabled={procesando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className={styles.principal}
                        onClick={onConfirmar}
                        disabled={procesando || !onConfirmar}
                    >
                        {procesando
                            ? 'Procesando...'
                            : textoConfirmar}
                    </button>

                </div>

            </div>

        </Modal>
    );
}
