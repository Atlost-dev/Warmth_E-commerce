# Carrito (`/carrito`) — avance del frontend

Registro de lo que se implementó en la rama `feat/carrito` para el carrito persistente y el checkout, siguiendo la [Guía de desarrollo](Guia_de_desarrollo_frontend_tienda_audio_hi_fi.md) y las capturas `09` a `15` y `29` de [`diseño/`](diseño/README.md).

## Lo que se hizo

| Archivo | Qué hace |
| :--- | :--- |
| `utils/envio.js` | Reglas de envío: `$99` cuando el subtotal es menor a `$999`, gratis a partir de `$999` (`calcularEnvio` y `calcularFaltanteEnvioGratis`). |
| `services/carritoService.js` | Endpoints `GET /carrito`, `POST /carrito/items`, `PUT /carrito/items/{id}` y `DELETE /carrito/items/{id}` con `api.js`. |
| `services/direccionesService.js` | Endpoints `GET`, `POST`, `PUT` y `DELETE /direcciones` para consultar y gestionar direcciones de envío. |
| `services/pedidosService.js` | Endpoints `POST /pedidos`, `GET /pedidos`, `GET /pedidos/{id}` y `PUT /pedidos/{id}/cancelar`. |
| `context/CartContext.jsx` y `hooks/useCart.js` | Estado global sincronizado con la API al iniciar sesión; calcula `cantidadTotal`, `subtotal`, `costoEnvio` y `total`, y se limpia al cerrar sesión. |
| `components/carrito/CartItem.jsx` | Fila de producto con imagen en escala de grises, categoría en `Geist Mono`, aviso _"Quedan N"_ (`stock <= 5`), selector de cantidad respetando el stock y botón eliminar. |
| `components/carrito/CartSummary.jsx` | Tarjeta oscura de resumen con barra segmentada de envío gratis (`$0` a `$999`), subtotal, envío y total. |
| `components/carrito/CheckoutSection.jsx` | Selección de dirección guardada (con estado vacío y enlace a `/mi-cuenta`), selector de método de pago simulado (_Tarjeta_, _Transferencia_, _Pago contra entrega_) y confirmación de pedido. |
| `pages/Carrito.jsx` | Integra los 5 estados: carga con esqueletos, error con "Reintentar", carrito vacío, carrito + checkout y confirmación de pedido con folio. |
| `main.jsx`, `App.jsx`, `Header.jsx`, `ProductDetailModal.jsx` | Envuelve la app con `CartProvider`, protege `/carrito` con `PrivateRoute`, conecta el contador del `Header` y el botón _"Agregar al carrito"_ del modal de detalle. |

## Decisiones y comportamiento

- **Persistencia inmediata:** cada cambio de cantidad o eliminación llama directo a la API sin botón de "Guardar", tal como se documentó en `Docs/Home.md`.
- **Control de stock:** el botón `+` se deshabilita cuando la cantidad alcanza el `stock` disponible y los controles se bloquean mientras una petición está en curso.
- **Paleta de Warmth:** todas las alertas, badges y la barra de envío gratis usan únicamente los tokens del tema (`--p-bg`, `--p-surface`, `--p-ink`, `--p-muted`, `--p-accent`, `--p-inv-accent`).

## Pendiente

- Confirmar con el backend la estructura exacta de respuesta de `GET /carrito` (`items` / `detalles` y objeto `producto` anidado) y de `POST /pedidos` (`folio`, `total`).
- Probar el flujo completo de extremo a extremo cuando el backend esté publicado.
