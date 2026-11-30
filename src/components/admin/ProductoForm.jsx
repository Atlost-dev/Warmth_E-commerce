import { useState } from 'react';
import styles from './ProductoForm.module.css';

export default function ProductoForm({
    producto = null,
    categorias = [],
    onCancelar,
    onGuardar,
    guardando = false
}) {

    const [formulario, setFormulario] = useState({
        nombre: producto?.nombre ?? '',
        descripcion: producto?.descripcion ?? '',
        precio: producto?.precio ?? '',
        stock: producto?.stock ?? '',
        imagenUrl: producto?.imagenUrl ?? '',
        categoriaId: producto?.categoriaId ?? '',
        activo: producto?.activo ?? true,
        destacado: producto?.destacado ?? false
    });

    const [error, setError] = useState('');
    const [errorImagen, setErrorImagen] = useState(false);

    // Actualizar los campos del formulario
    function manejarCambio(e) {

        const { name, value, type, checked } = e.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'imagenUrl') {
            setErrorImagen(false);
        }

        setError('');
    }

    // Validar y enviar el formulario
    async function manejarEnvio(e) {

        e.preventDefault();

        if (guardando) return;

        const precio = Number(formulario.precio);
        const stock = Number(formulario.stock);

        if (
            !formulario.nombre.trim() ||
            !formulario.descripcion.trim() ||
            !formulario.imagenUrl.trim() ||
            !formulario.categoriaId
        ) {
            setError('Completa todos los campos obligatorios.');
            return;
        }

        if (
            formulario.precio === '' ||
            !Number.isFinite(precio) ||
            precio <= 0
        ) {
            setError('El precio debe ser mayor a cero.');
            return;
        }

        if (
            formulario.stock === '' ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            setError('El stock debe ser un entero mayor o igual a cero.');
            return;
        }

        try {
            const url = new URL(formulario.imagenUrl);

            if (!['http:', 'https:'].includes(url.protocol)) {
                throw new Error();
            }
        } catch {
            setError('Introduce una URL de imagen válida.');
            return;
        }

        if (!onGuardar) {
            setError('El guardado todavía no está conectado con la API.');
            return;
        }

        try {
            await onGuardar({
                ...formulario,
                nombre: formulario.nombre.trim(),
                descripcion: formulario.descripcion.trim(),
                imagenUrl: formulario.imagenUrl.trim(),
                precio,
                stock,
                categoriaId: Number(formulario.categoriaId)
            });
        } catch (err) {
            const respuesta = err.response?.data;
            const errores = Object.values(respuesta?.errors ?? {}).flat();

            setError(respuesta?.mensaje || errores[0] || 'No se pudo guardar el producto.');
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
                    {producto ? 'Editar producto' : 'Nuevo producto'}
                </h2>

                <p>
                    Completa la información del equipo Hi-Fi.
                </p>

            </header>

            <div className={styles.distribucion}>

                {/* Vista previa de la imagen */}
                <div className={styles.columnaImagen}>

                    <div className={styles.vistaPrevia}>

                        {formulario.imagenUrl && !errorImagen ? (
                            <img
                                src={formulario.imagenUrl}
                                alt="Vista previa del producto"
                                onError={() => setErrorImagen(true)}
                            />
                        ) : (
                            <span>
                                {errorImagen
                                    ? 'No se pudo cargar la imagen'
                                    : 'Vista previa de imagen'}
                            </span>
                        )}

                    </div>

                    <label className={styles.campo}>
                        URL de la imagen

                        <input
                            type="url"
                            name="imagenUrl"
                            value={formulario.imagenUrl}
                            onChange={manejarCambio}
                            placeholder="https://..."
                            maxLength={500}
                            aria-describedby="producto-imagen-ayuda"
                            required
                        />
                        <small id="producto-imagen-ayuda" className={styles.ayuda}>
                            Sube la imagen en Supabase Storage y pega aquí su URL pública.
                        </small>
                    </label>

                </div>

                {/* Información del producto */}
                <div className={styles.campos}>

                    <label className={styles.campo}>
                        Nombre del producto

                        <input
                            type="text"
                            name="nombre"
                            value={formulario.nombre}
                            onChange={manejarCambio}
                            maxLength={150}
                            required
                        />
                    </label>

                    <label className={styles.campo}>
                        Categoría

                        <select
                            name="categoriaId"
                            value={formulario.categoriaId}
                            onChange={manejarCambio}
                            required
                        >
                            <option value="">
                                Seleccionar categoría
                            </option>

                            {categorias.map(categoria => (
                                <option
                                    key={categoria.id}
                                    value={categoria.id}
                                >
                                    {categoria.nombre}
                                </option>
                            ))}
                        </select>

                    </label>

                    <div className={styles.fila}>

                        <label className={styles.campo}>
                            Precio (MXN)

                            <input
                                type="number"
                                name="precio"
                                value={formulario.precio}
                                onChange={manejarCambio}
                                min="0.01"
                                max="99999999.99"
                                step="0.01"
                                required
                            />
                        </label>

                        <label className={styles.campo}>
                            Stock

                            <input
                                type="number"
                                name="stock"
                                value={formulario.stock}
                                onChange={manejarCambio}
                                min="0"
                                step="1"
                                readOnly={Boolean(producto)}
                                aria-describedby={producto ? 'producto-stock-ayuda' : undefined}
                                required
                            />
                            {producto && (
                                <small id="producto-stock-ayuda" className={styles.ayuda}>
                                    Usa «Ajustar stock» en la tabla para cambiarlo.
                                </small>
                            )}
                        </label>

                    </div>

                    <label className={styles.campo}>
                        Descripción y especificaciones

                        <textarea
                            name="descripcion"
                            value={formulario.descripcion}
                            onChange={manejarCambio}
                            rows={5}
                            required
                        />
                    </label>

                    {/* Estados del producto */}
                    <div className={styles.interruptores}>

                        {producto && (
                            <label className={styles.opcion}>

                                <div>
                                    <strong>Activo</strong>
                                    <p>Visible en el catálogo.</p>
                                </div>

                                <input
                                    type="checkbox"
                                    role="switch"
                                    name="activo"
                                    checked={formulario.activo}
                                    onChange={manejarCambio}
                                    className={styles.switch}
                                />

                            </label>
                        )}

                        <label className={styles.opcion}>

                            <div>
                                <strong>Destacado</strong>
                                <p>Elegible para la portada.</p>
                            </div>

                            <input
                                type="checkbox"
                                role="switch"
                                name="destacado"
                                checked={formulario.destacado}
                                onChange={manejarCambio}
                                className={styles.switch}
                            />

                        </label>

                    </div>

                </div>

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

            {/* Botones inferiores */}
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
                    {guardando ? 'Guardando...' : 'Guardar producto'}
                </button>

            </div>

        </form>
    );
}
