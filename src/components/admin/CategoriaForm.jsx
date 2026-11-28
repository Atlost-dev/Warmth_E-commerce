
import { useState } from 'react';
import styles from './CategoriaForm.module.css';

export default function CategoriaForm({
    categoria = null,
    onCancelar,
    onGuardar,
    guardando = false
}) {

    const [formulario, setFormulario] = useState({
        nombre: categoria?.nombre ?? '',
        activo: categoria?.activo ?? true
    });

    const [error, setError] = useState('');

    // Actualizar campos
    function manejarCambio(e) {

        const { name, value, type, checked } = e.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));

        setError('');
    }

    // Validar y enviar
    async function manejarEnvio(e) {

        e.preventDefault();

        if (!formulario.nombre.trim()) {
            setError('Introduce el nombre de la categoría.');
            return;
        }

        if (!onGuardar) {
            setError('El guardado aún no está conectado con la API.');
            return;
        }

        try {

            await onGuardar({
                ...formulario,
                nombre: formulario.nombre.trim()
            });

        } catch {

            setError('No se pudo guardar la categoría.');

        }
    }

    return (
        <form
            className={styles.formulario}
            onSubmit={manejarEnvio}
        >

            <header className={styles.encabezado}>

                <span className={styles.etiqueta}>
                    GESTIÓN DE CATÁLOGO
                </span>

                <h2>
                    {categoria
                        ? 'Editar categoría'
                        : 'Nueva categoría'}
                </h2>

                <p>
                    Organiza los productos de tu tienda.
                </p>

            </header>

            {/* Nombre */}
            <label className={styles.campo}>

                Nombre de la categoría

                <input
                    type="text"
                    name="nombre"
                    placeholder="Escribe el nombre"
                    value={formulario.nombre}
                    onChange={manejarCambio}
                    required
                />

            </label>

            {/* Estado de la categoría */}
            <div className={styles.interruptores}>

                <label className={styles.opcion}>

                    <div>
                        <strong>Activa</strong>
                        <p>Disponible en el catálogo.</p>
                    </div>

                    <input
                        type="checkbox"
                        role="switch"
                        name="activo"
                        className={styles.switch}
                        checked={formulario.activo}
                        onChange={manejarCambio}
                    />

                </label>

            </div>

            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}

            {!onGuardar && (
                <p className={styles.aviso}>
                    Guardado pendiente de conexión con la API.
                </p>
            )}

            {/* Botones */}
            <div className={styles.acciones}>

                <button
                    type="button"
                    className={styles.secundario}
                    onClick={onCancelar}
                    disabled={guardando}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className={styles.principal}
                    disabled={guardando || !onGuardar}
                >
                    {guardando
                        ? 'Guardando...'
                        : 'Guardar categoría'}
                </button>

            </div>

        </form>
    );
}
