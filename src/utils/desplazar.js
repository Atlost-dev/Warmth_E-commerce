// Curva de aceleración suave al inicio y al final
const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Animación en curso: solo puede haber una a la vez
let actual = null;

function detener() {
    if (!actual) return;
    cancelAnimationFrame(actual.frame);
    window.removeEventListener('wheel', detener);
    window.removeEventListener('touchstart', detener);
    actual.terminar();
    actual = null;
}

// Se desplaza con animación hasta la sección con ese id (o al inicio con id null),
// dejando libre el alto del header.
// Si ya va hacia ahí, ignora el clic; si va a otro lado, cambia de destino sin trabarse.
export function desplazarA(id, duracion = 800) {
    const seccion = id && document.getElementById(id);
    if (id && !seccion) return Promise.resolve();

    if (actual && actual.id === id) return actual.promesa;
    detener();

    const alturaHeader = document.querySelector('header')?.offsetHeight ?? 0;
    const destino = seccion
        ? Math.min(
            seccion.getBoundingClientRect().top + window.scrollY - alturaHeader,
            document.documentElement.scrollHeight - window.innerHeight
        )
        : 0;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo(0, destino);
        return Promise.resolve();
    }

    const inicio = window.scrollY;
    const t0 = performance.now();
    let terminar;
    const promesa = new Promise((resolver) => (terminar = resolver));
    actual = { id, promesa, terminar, frame: 0 };

    // Si el usuario mueve la rueda o toca la pantalla, se le devuelve el control
    window.addEventListener('wheel', detener, { passive: true });
    window.addEventListener('touchstart', detener, { passive: true });

    function paso(ahora) {
        const t = Math.min((ahora - t0) / duracion, 1);
        window.scrollTo(0, inicio + (destino - inicio) * suavizar(t));

        if (t < 1) {
            actual.frame = requestAnimationFrame(paso);
        } else {
            detener();
        }
    }

    actual.frame = requestAnimationFrame(paso);
    return promesa;
}
