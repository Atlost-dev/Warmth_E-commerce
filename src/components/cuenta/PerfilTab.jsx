import { useEffect, useState } from "react";
import { obtenerPerfil, actualizarPerfil } from "../../services/authService";
import { obtenerMensajeError } from "../../utils/errorApi";
import styles from "./PerfilTab.module.css";

export default function PerfilTab() {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    email: "",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [errorCarga, setErrorCarga] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        const data = await obtenerPerfil();
        setForm({
          nombre: data.nombre || "",
          apellidos: data.apellidos || "",
          telefono: data.telefono || "",
          email: data.email || "",
        });
      } catch (err) {
        setErrorCarga(
          obtenerMensajeError(
            err,
            "No se pudo cargar tu información de perfil.",
          ),
        );
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
    if (mensajeExito) setMensajeExito("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nombreLimpio = form.nombre.trim();
    const apellidosLimpios = form.apellidos.trim();
    const telefonoLimpio = form.telefono.trim().replace(/\s+/g, "");

    if (!nombreLimpio || !apellidosLimpios || !telefonoLimpio) {
      setError("Nombre, apellidos y teléfono son campos obligatorios.");
      return;
    }

    if (!/^\d{10}$/.test(telefonoLimpio)) {
      setError("Ingresa un número de teléfono válido de 10 dígitos.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensajeExito("");

      await actualizarPerfil({
        nombre: nombreLimpio,
        apellidos: apellidosLimpios,
        telefono: telefonoLimpio,
      });

      setForm((prev) => ({
        ...prev,
        nombre: nombreLimpio,
        apellidos: apellidosLimpios,
        telefono: telefonoLimpio,
      }));
      setMensajeExito("Tus datos personales se actualizaron correctamente.");
    } catch (err) {
      setError(
        obtenerMensajeError(
          err,
          "No se pudieron guardar los cambios del perfil.",
        ),
      );
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return <p>Cargando información de perfil...</p>;
  }

  if (errorCarga) {
    return (
      <p className={styles.error} role="alert">
        {errorCarga}
      </p>
    );
  }

  return (
    <form className={styles.formulario} onSubmit={handleSubmit} noValidate>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {mensajeExito && (
        <p className={styles.exito} role="status">
          {mensajeExito}
        </p>
      )}

      <div className={styles.campo}>
        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          disabled
          className={styles.inputDisabled}
        />
      </div>

      <div className={styles.fila}>
        <div className={styles.campo}>
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={handleChange}
            disabled={guardando}
            required
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="apellidos">Apellidos</label>
          <input
            id="apellidos"
            name="apellidos"
            type="text"
            value={form.apellidos}
            onChange={handleChange}
            disabled={guardando}
            required
          />
        </div>
      </div>

      <div className={styles.campo}>
        <label htmlFor="telefono">Teléfono</label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.telefono}
          onChange={handleChange}
          disabled={guardando}
          required
        />
      </div>

      <button type="submit" className={styles.btnGuardar} disabled={guardando}>
        {guardando ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}
