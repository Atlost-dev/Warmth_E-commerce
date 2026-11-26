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
