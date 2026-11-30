import { useState } from "react";
import PerfilTab from "../components/cuenta/PerfilTab";
import DireccionesTab from "../components/cuenta/DireccionesTab";
import MisPedidosTab from "../components/cuenta/MisPedidosTab";
import styles from "./MiCuenta.module.css";

const PESTANAS = [
  { id: "perfil", etiqueta: "Perfil" },
  { id: "direcciones", etiqueta: "Direcciones" },
  { id: "pedidos", etiqueta: "Mis Pedidos" },
];

export default function MiCuenta() {
  const [pestanaActiva, setPestanaActiva] = useState("perfil");

  return (
    <main className={styles.pagina}>
      <div className={styles.contenedor}>
        <header className={styles.encabezado}>
          <span className={styles.etiquetaSuperior}>Panel de cliente</span>
          <h1 className={styles.titulo}>Mi Cuenta</h1>
          <p className={styles.subtitulo}>
            Administra tus datos personales, domicilios de entrega e historial
            de compras en Warmth.
          </p>
        </header>

        <nav
          className={styles.barraPestanas}
          role="tablist"
          aria-label="Secciones de mi cuenta"
        >
          {PESTANAS.map((tab) => {
            const estaActiva = pestanaActiva === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={estaActiva}
                className={`${styles.botonPestana} ${estaActiva ? styles.pestanaActiva : ""}`}
                onClick={() => setPestanaActiva(tab.id)}
              >
                {tab.etiqueta}
              </button>
            );
          })}
        </nav>

        <section className={styles.panelContenido} role="tabpanel">
          {pestanaActiva === "perfil" && <PerfilTab />}
          {pestanaActiva === "direcciones" && <DireccionesTab />}
          {pestanaActiva === "pedidos" && <MisPedidosTab />}
        </section>
      </div>
    </main>
  );
}
