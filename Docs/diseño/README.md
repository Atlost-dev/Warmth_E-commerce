# Guía visual de diseño

Capturas de las maquetas HTML hechas antes de pasar a React. Escritorio a 1440 px y móvil a 390 px de ancho.

## Portada (Home)

### 01 · Portada en escritorio
![Portada en escritorio](capturas/01-portada-escritorio.jpg)

Header con carrito y contador, Hero tipográfico con la palabra "Warmth", VolumeKnob ("Ver catálogo") y debajo el catálogo: filtros por categoría, buscador y tarjetas de producto con estado de stock ("Quedan N", "Agotado").

### 02 · Portada en móvil
![Portada en móvil](capturas/02-portada-movil.jpg)

El header se reduce a un menú, las especificaciones del hero pasan a dos columnas y los filtros se deslizan de lado. Las tarjetas quedan en dos columnas.

## Modal de producto

### 03 · Modal con stock
![Modal de producto](capturas/03-modal-producto.jpg)

Se abre al hacer clic en una tarjeta (equivale a `ProductDetailModal` + `Modal`). Muestra categoría, nombre, precio, stock, especificaciones, selector de cantidad (no deja pedir más que el stock), botón "Agregar al carrito" y aviso de envío gratis.

### 04 · Modal de producto agotado
![Modal agotado](capturas/04-modal-agotado.jpg)

Con stock en 0: etiqueta "Agotado", cantidad y botón desactivados, y mensaje de que no está disponible.

### 05 · Modal en móvil
![Modal en móvil](capturas/05-modal-movil.jpg)

La imagen pasa arriba y la información abajo, en una sola columna.

## Autenticación

### 06 · Iniciar sesión
![Iniciar sesión](capturas/06-auth-login-escritorio.jpg)

Panel de marca a la izquierda y formulario a la derecha. Pestañas para cambiar entre "Iniciar sesión" y "Crear cuenta" (la URL cambia con `?modo=registro`).

### 07 · Crear cuenta
![Crear cuenta](capturas/07-auth-registro-escritorio.jpg)

Nombre, apellidos, correo, teléfono, contraseña y confirmación. La lista de reglas de contraseña se marca mientras se escribe.

### 08 · Iniciar sesión en móvil
![Iniciar sesión en móvil](capturas/08-auth-movil.jpg)

El panel de marca se reduce a una franja arriba (logo y lema) y el formulario ocupa el resto de la pantalla.

## Carrito

Página protegida (`PrivateRoute`). Los estados se prueban en la maqueta con `carrito.html?cargando`, `?error`, `?vacio`, `?envio` y `?sin-direcciones`.

### 09 · Carrito en escritorio
![Carrito en escritorio](capturas/09-carrito-escritorio.jpg)

Lista de productos con cantidad, subtotal por línea y botón para quitar. A la derecha, el resumen del pedido: barra de progreso hacia el envío gratis, subtotal, envío y total, dirección de envío (la predeterminada ya viene seleccionada), método de pago y "Confirmar pedido" con el total. El pago es simulado.

### 10 · Carrito en móvil
![Carrito en móvil](capturas/10-carrito-movil.jpg)

Una sola columna: primero los productos y debajo el resumen. Los métodos de pago se apilan.

### 11 · Sin direcciones guardadas
![Carrito sin direcciones](capturas/11-carrito-sin-direcciones.jpg)

Si el usuario no tiene direcciones, se le manda a agregarlas en Mi cuenta y el botón de confirmar queda desactivado.

### 12 · Por debajo del envío gratis
![Carrito con costo de envío](capturas/12-carrito-envio.jpg)

Con menos de $999, la barra muestra cuánto falta para el envío gratis y se cobran $99 de envío.

### 13 · Pedido confirmado
![Pedido confirmado](capturas/13-carrito-pedido-confirmado.jpg)

Después de confirmar: folio del pedido, total, método de pago y a dónde se envía, con accesos a "Ver mis pedidos" y "Seguir comprando". El carrito se vacía (contador en 0).

### 14 · Carrito vacío
![Carrito vacío](capturas/14-carrito-vacio.jpg)

Estado vacío con botón para ir al catálogo.

### 15 · Error al cargar
![Error al cargar el carrito](capturas/15-carrito-error.jpg)

Mensaje de error con botón "Reintentar".

## Mi cuenta

Página protegida (`PrivateRoute`) con tres pestañas: `mi-cuenta.html?tab=perfil|direcciones|pedidos`. Estados de prueba: `?cargando`, `?error` y `?vacio`.

### 16 · Perfil
![Perfil](capturas/16-mi-cuenta-perfil.jpg)

Tarjeta lateral con el usuario y las secciones. El perfil permite editar nombre, apellidos y teléfono. El correo no se puede cambiar. Los botones se activan solo cuando hay cambios.

### 17 · Direcciones
![Direcciones](capturas/17-mi-cuenta-direcciones.jpg)

Tarjetas de dirección con su etiqueta de predeterminada y las acciones Editar, Hacer predeterminada y Eliminar, más una tarjeta para agregar otra.

### 18 · Nueva dirección
![Modal de nueva dirección](capturas/18-mi-cuenta-nueva-direccion.jpg)

Modal con el formulario de dirección. Los campos opcionales se marcan como "(opcional)" y hay una casilla para usarla como predeterminada.

### 19 · Mis pedidos
![Mis pedidos](capturas/19-mi-cuenta-pedidos.jpg)

Lista de pedidos con folio, fecha, miniaturas, total y una barra de 4 pasos (Pendiente, Pagado, Enviado, Entregado). Los cancelados se ven rayados. Solo los pendientes se pueden cancelar.

### 20 · Detalle de pedido
![Detalle de pedido](capturas/20-mi-cuenta-detalle-pedido.jpg)

Modal con el progreso del pedido, los productos, el desglose del total, la dirección de envío y el método de pago. Si está pendiente, incluye "Cancelar pedido".

### 21 · Confirmar cancelación
![Confirmar cancelación](capturas/21-mi-cuenta-cancelar-pedido.jpg)

Modal pequeño que pide confirmar antes de cancelar, porque no se puede deshacer.

### 22 · Sin pedidos
![Sin pedidos](capturas/22-mi-cuenta-sin-pedidos.jpg)

Estado vacío de la pestaña de pedidos con botón al catálogo.

### 23 · Mi cuenta en móvil
![Mi cuenta en móvil](capturas/23-mi-cuenta-movil.jpg)

La navegación lateral se vuelve un selector de pestañas horizontal dentro de la tarjeta del usuario, y el formulario pasa a una columna.

## Administración (acceso)

Vista de `/admin` cuando no hay sesión (`AdminLogin`). Usa el mismo endpoint `POST /auth/login` que los clientes, y la respuesta trae el rol.

### 24 · Inicio de sesión de administrador
![Acceso de administración](capturas/24-admin-login.jpg)

Estilo de consola oscura, distinto al de la tienda, con un indicador de estado ("En espera") y enlaces para volver a la tienda o iniciar sesión como cliente.

### 25 · Sesión expirada
![Sesión expirada](capturas/25-admin-sesion-expirada.jpg)

Aviso que aparece cuando el interceptor 401 de Axios regresa al usuario aquí (`admin.html?expirada`).

### 26 · Administración en móvil
![Acceso de administración en móvil](capturas/26-admin-movil.jpg)

La tarjeta ocupa todo el ancho y los enlaces del pie se apilan.

## Página no encontrada (404)

### 27 · 404 en escritorio
![404 en escritorio](capturas/27-404-escritorio.jpg)

Un "404" grande con el ícono "W" en lugar del 0, un mensaje corto y botones para ir al catálogo o al inicio.

### 28 · 404 en móvil
![404 en móvil](capturas/28-404-movil.jpg)

El número se reduce y los botones ocupan todo el ancho.

## Estados de carga

Mientras llega la respuesta de la API, las páginas muestran bloques grises con la forma del contenido que viene (esqueletos), en lugar de un spinner. En la maqueta se activan con `?cargando`.

### 29 · Carrito cargando
![Carrito cargando](capturas/29-carrito-cargando.jpg)

Tres renglones con la forma de un producto (imagen y líneas de texto) y un bloque en el lugar del resumen del pedido.

### 30 · Perfil cargando
![Perfil cargando](capturas/30-mi-cuenta-cargando.jpg)

El título y la tarjeta lateral se ven desde el inicio. Solo el formulario se reemplaza por un bloque.

### 31 · Mis pedidos cargando
![Mis pedidos cargando](capturas/31-mi-cuenta-pedidos-cargando.jpg)

Tres renglones con la altura de un pedido mientras llega la lista.

## Panel de administración

Este panel ya está hecho en React (rama `feature/admin-panel`, `pages/Admin.jsx`), no en las maquetas HTML. Las capturas se tomaron de esa rama con `pnpm dev`. Todavía no está conectado a la API, así que las métricas aparecen con "—" y las tablas muestran "Pendiente de conexión con la API". Tampoco tiene aún el Header ni el Footer. El modal para cambiar el estado de un pedido (`PedidoForm`) y el de confirmación (`ConfirmacionModal`) ya existen, pero se abren desde una fila de la tabla, así que no se podrán ver hasta que haya datos.

### 32 · Resumen
![Resumen del panel](capturas/32-admin-resumen.jpg)

Pestañas Resumen, Productos, Categorías y Pedidos. El resumen muestra tres tarjetas (ventas totales, total de pedidos y productos con stock bajo) y la tabla de productos con 5 unidades o menos.

### 33 · Productos
![Productos](capturas/33-admin-productos.jpg)

Buscador, filtro por categoría, filtros rápidos (Todos, Activos, Inactivos, Stock bajo y Agotados) y la tabla con precio, stock, estado, destacado y acciones. El botón "+ Nuevo producto" abre el formulario.

### 34 · Nuevo producto
![Modal de nuevo producto](capturas/34-admin-nuevo-producto.jpg)

Modal con vista previa de la imagen a partir de su URL, nombre, categoría, precio, stock y descripción. Tiene un interruptor **Activo** (visible en el catálogo) y otro **Destacado** (puede salir en la portada).

### 35 · Categorías
![Categorías](capturas/35-admin-categorias.jpg)

Buscador, filtros (Todas, Activas e Inactivas) y la tabla de categorías.

### 36 · Nueva categoría
![Modal de nueva categoría](capturas/36-admin-nueva-categoria.jpg)

Modal con el nombre y el interruptor **Activa**. El botón de guardar queda desactivado mientras no haya conexión con la API.

### 37 · Pedidos
![Pedidos](capturas/37-admin-pedidos.jpg)

Filtros por estado (Todos, Pendiente, Pagado, Enviado, Entregado y Cancelado) y la tabla con folio, cliente, fecha, total, estado y acciones.

### 38 · Resumen en móvil
![Resumen en móvil](capturas/38-admin-resumen-movil.jpg)

Las tarjetas se apilan y las pestañas se deslizan de lado.

### 39 · Productos en móvil
![Productos en móvil](capturas/39-admin-productos-movil.jpg)

El botón de nuevo producto ocupa todo el ancho, y la tabla se desplaza de lado dentro de su contenedor.
