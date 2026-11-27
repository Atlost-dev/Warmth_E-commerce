import { useEffect, useState } from "react";
import styles from "./FormularioDireccion.module.css";

const ESTADO_INICIAL = {
  calle: "",
  numeroExterior: "",
  numeroInterior: "",
  colonia: "",
  ciudad: "",
  estado: "",
  codigoPostal: "",
  referencias: "",
  predeterminada: false,
};

export default function FormularioDireccion({
  direccionInicial,
  onGuardar,
  onCancelar,
  guardando = false,
}) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [errorLocal, setErrorLocal] = useState("");

  useEffect(() => {
    if (direccionInicial) {
      setForm({
        calle: direccionInicial.calle || "",
        numeroExterior: direccionInicial.numeroExterior || "",
        numeroInterior: direccionInicial.numeroInterior || "",
        colonia: direccionInicial.colonia || "",
        ciudad: direccionInicial.ciudad || "",
        estado: direccionInicial.estado || "",
        codigoPostal: direccionInicial.codigoPostal || "",
        referencias: direccionInicial.referencias || "",
        predeterminada: Boolean(direccionInicial.predeterminada),
      });
    } else {
      setForm(ESTADO_INICIAL);
    }
    setErrorLocal("");
  }, [direccionInicial]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errorLocal) setErrorLocal("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const camposObligatorios = [
      { key: "calle", label: "Calle" },
      { key: "numeroExterior", label: "Número exterior" },
      { key: "colonia", label: "Colonia" },
      { key: "ciudad", label: "Ciudad" },
      { key: "estado", label: "Estado" },
      { key: "codigoPostal", label: "Código postal" },
    ];

    const faltante = camposObligatorios.find(
      (campo) => !String(form[campo.key]).trim(),
    );

    if (faltante) {
      setErrorLocal(`El campo "${faltante.label}" es obligatorio.`);
      return;
    }

    const cpLimpio = form.codigoPostal.trim();
    if (!/^\d{5}$/.test(cpLimpio)) {
      setErrorLocal("El código postal debe contener exactamente 5 dígitos.");
      return;
    }

    setErrorLocal("");

    onGuardar({
      calle: form.calle.trim(),
      numeroExterior: form.numeroExterior.trim(),
      numeroInterior: form.numeroInterior.trim(),
      colonia: form.colonia.trim(),
      ciudad: form.ciudad.trim(),
      estado: form.estado.trim(),
      codigoPostal: cpLimpio,
      referencias: form.referencias.trim(),
      predeterminada: form.predeterminada,
    });
  };

  return (
    <form className={styles.formulario} onSubmit={handleSubmit} noValidate>
      <header className={styles.encabezado}>
        <h3 className={styles.titulo}>
          {direccionInicial ? "Editar dirección" : "Nueva dirección"}
        </h3>
        <p className={styles.subtitulo}>
          Los campos marcados con <span className={styles.requerido}>*</span>{" "}
          son obligatorios.
        </p>
      </header>

      {errorLocal && (
        <p className={styles.errorAlerta} role="alert">
          {errorLocal}
        </p>
      )}

      <div className={styles.gridCampos}>
        <div className={`${styles.campo} ${styles.campoCompleto}`}>
          <label htmlFor="calle">
            Calle <span className={styles.requerido}>*</span>
          </label>
          <input
            id="calle"
            name="calle"
            type="text"
            placeholder="Ej. Av. Paseo del Moral"
            value={form.calle}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="numeroExterior">
            Número exterior <span className={styles.requerido}>*</span>
          </label>
          <input
            id="numeroExterior"
            name="numeroExterior"
            type="text"
            placeholder="Ej. 412"
            value={form.numeroExterior}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="numeroInterior">Número interior</label>
          <input
            id="numeroInterior"
            name="numeroInterior"
            type="text"
            placeholder="Opcional (Depto, local, etc.)"
            value={form.numeroInterior}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="colonia">
            Colonia <span className={styles.requerido}>*</span>
          </label>
          <input
            id="colonia"
            name="colonia"
            type="text"
            placeholder="Ej. Jardines del Moral"
            value={form.colonia}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="codigoPostal">
            Código postal <span className={styles.requerido}>*</span>
          </label>
          <input
            id="codigoPostal"
            name="codigoPostal"
            type="text"
            inputMode="numeric"
            maxLength={5}
            placeholder="Ej. 37160"
            value={form.codigoPostal}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="ciudad">
            Ciudad <span className={styles.requerido}>*</span>
          </label>
          <input
            id="ciudad"
            name="ciudad"
            type="text"
            placeholder="Ej. León"
            value={form.ciudad}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="estado">
            Estado <span className={styles.requerido}>*</span>
          </label>
          <input
            id="estado"
            name="estado"
            type="text"
            placeholder="Ej. Guanajuato"
            value={form.estado}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>

        <div className={`${styles.campo} ${styles.campoCompleto}`}>
          <label htmlFor="referencias">Referencias de entrega</label>
          <textarea
            id="referencias"
            name="referencias"
            rows={2}
            placeholder="Entre qué calles se encuentra, color de fachada o indicaciones para el repartidor"
            value={form.referencias}
            onChange={handleChange}
            disabled={guardando}
          />
        </div>
      </div>

      <label className={styles.checkboxGrupo}>
        <input
          type="checkbox"
          name="predeterminada"
          checked={form.predeterminada}
          onChange={handleChange}
          disabled={guardando}
        />
        <span>Establecer como mi dirección predeterminada</span>
      </label>

      <div className={styles.acciones}>
        <button
          type="button"
          className={styles.btnCancelar}
          onClick={onCancelar}
          disabled={guardando}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className={styles.btnGuardar}
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Guardar dirección"}
        </button>
      </div>
    </form>
  );
}
