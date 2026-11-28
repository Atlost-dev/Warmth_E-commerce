# Home (`/`) — avance del frontend

Registro de lo que se implementó en la rama `feature/home` para la portada y el catálogo, y de los cambios respecto a la [Guía de desarrollo](Guia_de_desarrollo_frontend_tienda_audio_hi_fi.md) y a las capturas de [`diseño/`](diseño/README.md).

## Lo que se hizo

| Archivo | Qué hace |
| :--- | :--- |
| `pages/Home.jsx` | Pide productos y categorías a la API en paralelo, filtra en el navegador por categoría y nombre (sin distinguir mayúsculas ni acentos), elige el producto destacado y muestra los tres estados: esqueletos al cargar, error con "Reintentar" y mensaje cuando no hay resultados. |
| `components/home/Hero.jsx` | Portada tipográfica a pantalla completa: envío gratis, línea _Destacado · Nombre · Precio_, la palabra **Warmth**, el subtítulo y la perilla. |
| `components/home/VolumeKnob.jsx` | Botón "Ver catálogo" con forma de perilla. Gira al pasar el mouse; al presionarlo baja al catálogo en ~1.1 s mientras la portada se desvanece. Con "reducir movimiento" el salto es directo. |
| `components/productos/ProductFilter.jsx` | Botones "Todos" + categorías activas y buscador. En celular la fila se desliza y muestra la flecha café **›** mientras haya más categorías. |
| `components/productos/ProductCard.jsx` | Imagen en grises, categoría, nombre, precio, _"Quedan N"_ (stock ≤ 5) y etiqueta _"Agotado"_ (stock 0). |
| `components/productos/ProductDetailModal.jsx` | Modal de detalle con imagen, especificaciones (`descripcion`), selector de cantidad que no pasa del stock y "Agregar al carrito". |
| `components/common/Header.jsx` | Barra negra fija con _Catálogo_, _Sobre nosotros_, _Iniciar sesión_, _Registrarse_ y carrito con contador. En celular los enlaces pasan a un menú. |
| `components/common/Footer.jsx` | Raya superior, _© 2026 Warmth · Audio Hi-Fi_ y créditos de las fotografías. |
| `services/productosService.js`, `services/categoriasService.js` | `GET /productos` y `GET /categorias` con la instancia de `api.js`. |
| `utils/formato.js` | `formatearPrecio()`: precio en MXN (`$7,499`). |
| `components/common/Modal.jsx` | Nueva propiedad opcional `relleno` (por defecto `true`). Con `false` la imagen del modal de producto llega al borde. No cambia nada en el panel de administración. |

## Cambios respecto a la guía original

- **Se quitó la tira de especificaciones de la portada** (_Impedancia_, _Transductores_, _Resolución_ y _Salidas_). Era texto fijo que no salía de la API y no describía a ningún producto en concreto. La perilla "Ver catálogo" queda sola al pie del Hero. Las especificaciones de cada producto se siguen mostrando en su modal de detalle.
- **Nuevo enlace _Sobre nosotros_ en el Header**, al lado de _Catálogo_. Lleva a la sección "Sobre nosotros" de la portada (`/#sobre-nosotros`).
- **Sección "Sobre nosotros"** (no aparece en las capturas): bloque breve antes del pie con el lema y una descripción de la tienda.
- **Filtros en el navegador:** se hace una sola petición a `GET /productos` y se filtra en React, en vez de usar `?categoriaId=&buscar=`. Así la misma lista da el producto destacado sin una segunda llamada. Si el catálogo crece, conviene pasar a los parámetros de la API.
- **Espaciado del Header:** _Iniciar sesión_ y _Registrarse_ quedan juntos a la derecha, junto al carrito.

## Correcciones

### Desplazamiento trabado con varios clics

- **Problema:** al presionar varias veces la perilla "Ver catálogo", la página se quedaba trabada unos instantes antes de bajar. Cada clic iniciaba su propia animación y todas movían la página al mismo tiempo desde puntos distintos. Además, los enlaces _Catálogo_ y _Sobre nosotros_ del Header saltaban de golpe, sin animación.
- **Solución:** una sola función de desplazamiento, `desplazarA()` en [`src/utils/desplazar.js`](../src/utils/desplazar.js), que comparten la perilla y el Header. Solo permite una animación a la vez:
  - Si ya va hacia esa sección, ignora el clic.
  - Si se pide otra sección a medio camino, cambia de destino desde donde está, sin brincos.
  - Si el usuario mueve la rueda del mouse o toca la pantalla, la animación se detiene y le devuelve el control.
  - Con "reducir movimiento" el salto es directo.
- **Dónde se usa:**
  - [`Hero.jsx`](../src/components/home/Hero.jsx): la perilla ignora los clics mientras baja (1.1 s).
  - [`Header.jsx`](../src/components/common/Header.jsx): en la portada, _Catálogo_ y _Sobre nosotros_ bajan con animación (0.8 s); desde otra página navegan normal a `/#catalogo` o `/#sobre-nosotros`.

### Logo _Warmth_ como acceso al inicio

- En la portada, el logo sube con animación hasta arriba usando la misma `desplazarA()` (con `id` `null`), así que tampoco se traba con varios clics.
- Desde otra página (`/carrito`, `/mi-cuenta`, `/admin`) navega a `/`, y [`Home.jsx`](../src/pages/Home.jsx) empieza arriba de la página. Sin esto, React Router conservaba la posición de desplazamiento de la página anterior. Con `/#seccion` el navegador baja solo a la sección.
- Es un enlace (`<Link>`), no un `<button>`, porque cambia de página. Tiene la etiqueta accesible "Warmth, ir al inicio".

**¿Qué pasa si alguien presiona el logo mientras está en el carrito?** Los productos **no se pierden**: según la guía, el carrito vive en la API (`POST`, `PUT` y `DELETE /carrito/items`) y se conserva incluso al cerrar sesión. Salir de `/carrito` no borra nada del servidor. Quien implemente `Carrito.jsx` debe cuidar esto:

- Cada cambio de cantidad o eliminación se envía a la API en el momento, sin botón de "Guardar". Así no queda nada pendiente al salir de la página.
- Lo que sí se pierde es lo que solo existe en la pantalla: la dirección y el método de pago elegidos en el checkout. Al volver se recalculan (la dirección predeterminada viene seleccionada), así que no hace falta preguntar "¿seguro que quieres salir?".
- Si el usuario sale justo después de "Confirmar pedido", la petición sigue en curso y el pedido se crea igual en el servidor. El refresco del contador debe hacerse en `CartContext`, no solo en la página, para que el Header no muestre un número viejo.

## Pendiente

- El contador del carrito está fijo en `0` y "Agregar al carrito" no llama a la API: sin sesión lleva a `/auth`, con sesión muestra un aviso. Se conectan cuando existan `CartContext` y `POST /carrito/items` (marcados con `shortcut:` en el código).
- Con sesión iniciada, el Header aún no cambia a _Mi cuenta_ / _Admin_ / _Cerrar sesión_ (depende de `AuthContext`).
- Confirmar con el backend los nombres `activo`, `destacado`, `categoriaId` e `imagenUrl` en las respuestas.
