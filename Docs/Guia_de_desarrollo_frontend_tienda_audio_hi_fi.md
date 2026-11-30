# Guía de Desarrollo Frontend — Warmth, E-commerce de Audio Hi-Fi

Esta guía define los lineamientos técnicos, la arquitectura minimalista de **6 rutas**, la identidad visual, las funcionalidades y los criterios de evaluación para el desarrollo del **Frontend** de **Warmth**, nuestra tienda en línea especializada en **Audio Hi-Fi**. El proyecto corresponde a la materia de _Desarrollo de Aplicaciones Web_ y se integrará de punta a punta con la API REST en .NET de _Desarrollo de Servicios Web_.

> **Regla de oro del proyecto:** Queda estrictamente prohibido utilizar datos estáticos o simulados (como arreglos en archivos `products.js`) en producción. Toda la información que se muestre o modifique en pantalla debe provenir y guardarse en la base de datos a través de la API publicada.
> Los cambios creados en una rama deben de quedar documentados en su archivo markdown respectivo dentro de la carpeta /Docs.

---

## 1. Stack Tecnológico y Herramientas

- **Librería y Empaquetador:** React con **Vite**.
- **Cliente HTTP:** **Axios** (configurado con una instancia centralizada e interceptores para el manejo de tokens JWT).
- **Enrutamiento:** **React Router** (configurado con 6 rutas mínimas: vistas públicas, rutas protegidas por sesión/rol y página 404).
- **Estado Global:** **Context API** (para compartir la sesión del usuario autenticado y el estado/contador del carrito en toda la aplicación sin _prop drilling_).
- **Estilos y Diseño:** Interfaz consistente y **100% responsiva** (pensada y probada tanto en dispositivos móviles como en escritorio), siguiendo la identidad visual de la sección 3.
- **Control de Versiones:** **GitHub** (repositorio colaborativo con historial de _commits_ de los 4 integrantes del equipo).
- **Despliegue (Hosting):** **Vercel**, conectado directamente al repositorio de GitHub y consumiendo la API en producción.

---

## 2. Temática y Categorías del Catálogo (Audio Hi-Fi)

La tienda estará especializada en equipo de audio de alta fidelidad. El catálogo base y los filtros de la aplicación girarán en torno a **4 categorías principales**, las cuales deberán existir en la base de datos y gestionarse desde el panel de administrador:

| Categoría                  | Enfoque del catálogo                                                                                                  | Ejemplos de productos para pruebas                                                    |
| :------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| **Audífonos In-Ear**       | Monitores intrauditivos (IEMs) con cables desmontables, drivers dinámicos, _Balanced Armature_ o híbridos.            | Moondrop Aria 2, Truthear Hexa, Sennheiser IE 200, KZ ZS10 Pro.                       |
| **Audífonos Tipo Diadema** | Audífonos _Over-Ear_ y _On-Ear_ (abiertos o cerrados), dinámicos o _Planar Magnetic_ para escucha crítica.            | Sennheiser HD 600, Audio-Technica ATH-M50x, HiFiMAN Sundara, Beyerdynamic DT 770 Pro. |
| **DACs**                   | Convertidores Digital a Analógico (de escritorio o _dongles_ portátiles USB-C) para mejorar la fidelidad de la señal. | Topping E30 II, FiiO KA13, iFi Zen DAC V2, SMSL SU-1.                                 |
| **DAPs**                   | Reproductores de Audio Digital dedicados de alta resolución con almacenamiento expandible y salidas balanceadas.      | FiiO M11S, Hiby R4, Sony Walkman NW-A306, Shanling M3 Ultra.                          |

_Nota sobre el contenido:_ Aunque las entidades base exigen campos generales (`nombre`, `descripcion`, `precio`, `stock`, `imagenUrl`), en el campo `descripcion` de cada producto aprovecharemos para detallar sus especificaciones Hi-Fi (impedancia en Ohms, tipo de transductor, chip DAC o conectores 3.5mm/4.4mm) y mostrarlas de forma clara dentro del modal de detalle.

### Tabla `Productos` (modelo de datos)

Atributos que debe tener la tabla en la base de datos y su propiedad en el JSON que intercambian la API y React. Los nombres del JSON deben coincidir exactamente con el contrato del backend (sección 5).

| Columna (BD)    | Propiedad JSON  | Tipo sugerido (SQL Server)           | Reglas                                           | Uso en el frontend                                                                            |
| :-------------- | :-------------- | :----------------------------------- | :----------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `Id`            | `id`            | `INT IDENTITY`                       | Llave primaria.                                  | Clave de cada `ProductCard`, `GET /productos/{id}` del modal de detalle.                      |
| `Nombre`        | `nombre`        | `NVARCHAR(150)`                      | Obligatorio.                                     | Título de la tarjeta y búsqueda por nombre (`?buscar=`).                                      |
| `Descripcion`   | `descripcion`   | `NVARCHAR(MAX)`                      | Obligatorio. Incluye las especificaciones Hi-Fi. | Modal de detalle.                                                                             |
| `Precio`        | `precio`        | `DECIMAL(10,2)`                      | Obligatorio, `> 0`.                              | Tarjeta, modal, carrito; se muestra en MXN.                                                   |
| `Stock`         | `stock`         | `INT`                                | Obligatorio, `>= 0`.                             | Etiqueta _"Agotado"_ con `0`, _"Quedan N"_ con 5 o menos, límite del botón `+` en el carrito. |
| `ImagenUrl`     | `imagenUrl`     | `NVARCHAR(500)`                      | Obligatorio. URL pública de la imagen.           | Foto de la tarjeta y del modal (se muestra en escala de grises).                              |
| `CategoriaId`   | `categoriaId`   | `INT`                                | Obligatorio. Llave foránea a `Categorias(Id)`.   | Filtro por categoría (`?categoriaId=`) y nombre de la categoría en la tarjeta.                |
| `Activo`        | `activo`        | `BIT`, por defecto `1`               | El admin desactiva en lugar de borrar.           | El catálogo público muestra solo productos activos.                                           |
| `Destacado`     | `destacado`     | `BIT`, por defecto `0`               | Lo activa el admin desde la pestaña Productos.   | Producto destacado de la portada (el primero destacado, activo y con stock).                  |
| `FechaCreacion` | `fechaCreacion` | `DATETIME2`, por defecto `GETDATE()` | Lo asigna la base de datos.                      | Opcional: ordenar por novedades o elegir un destacado de respaldo.                            |

_Nota:_ el detalle de un pedido guarda su propio `precioUnitario` congelado al momento de la compra; cambiar `Precio` en `Productos` no debe alterar pedidos anteriores.

---

## 3. Identidad Visual — Warmth

El prototipo de la página principal (carpeta `Prueba Taste`: `index.html`, `app.js`, `data.js`) es la referencia visual. Se hizo en HTML estático con datos de ejemplo solo para definir el diseño: en el proyecto en React, todo dato debe venir de la API (regla de oro).

### Nombre y tono

- **Nombre de la tienda:** _Warmth_. Se usa como logotipo de texto (_wordmark_), sin ícono.
- **Lema:** Deja que la calidez del sonido te envuelva.
- **Estilo:** minimalista, en escala de grises, con un solo color de acento. Sin carrusel y sin fotografías grandes en la portada: como las imágenes saldrán de internet y su calidad variará, la portada es **tipográfica**: la palabra _Warmth_ en grande, sin fotos ni gráficas.

### Paleta (variables CSS)

| Token            | Valor     | Uso                                                                                                          |
| :--------------- | :-------- | :----------------------------------------------------------------------------------------------------------- |
| `--p-bg`         | `#f4f4f4` | Fondo del catálogo y de las páginas claras.                                                                  |
| `--p-surface`    | `#e6e6e6` | Fondo de los paneles de imagen de las tarjetas.                                                              |
| `--p-ink`        | `#111111` | Texto principal; fondo de la barra superior y de la portada.                                                 |
| `--p-muted`      | `#5f5f5f` | Texto secundario (categoría de la tarjeta, contador de productos).                                           |
| `--p-accent`     | `#7a4a2b` | **Café madera** sobre fondo claro: categoría seleccionada, _"Quedan N"_.                                     |
| `--p-inv-accent` | `#c9935f` | **Madera clara** sobre fondo negro: botón _Registrarse_, contador del carrito, etiqueta _Destacado_, perilla. |

El café es solo un acento: textos, precios, fondos y fotografías se mantienen en grises (las fotos de producto se muestran con `filter: grayscale(1)`). Ambos tonos de café tienen un contraste aproximado de 7:1 con su fondo.

### Tipografía

- **Mona Sans** (Google Fonts) para títulos y texto; la palabra _Warmth_ de la portada usa su ancho expandido (`font-stretch: 125%`).
- **Geist Mono** para etiquetas técnicas: especificaciones, _Destacado_ y _"Agotado"_.

### Movimiento

- Botones, tarjetas y filtros responden al pasar el mouse (elevación de 2px, zoom ligero de la foto, cambio de color) y al presionar.
- Todas las animaciones se desactivan si el sistema tiene activado **"reducir movimiento"** (`prefers-reduced-motion`).

---

## 4. Arquitectura y Estructura de Carpetas

El proyecto parte de la plantilla oficial de **Vite (React + JavaScript)** y la amplía con las carpetas que necesita la aplicación. El código se mantendrá modular y reutilizable, evitando archivos gigantes. Al agrupar secciones mediante pestañas internas y usar un componente **`Modal`** reutilizable, reducimos la cantidad de páginas sin sacrificar orden ni funcionalidad.

```text
Warmth_E-commerce/
├── Docs/                     # Documentos del proyecto (esta guía, reporte, diagramas); no forma parte de la app
│ ├── Guia_de_desarrollo_frontend_tienda_audio_hi_fi.md
│ ├── Home.md               ← avance de la ruta / y cambios respecto a esta guía
│ └── diseño/
│     ├── README.md                  ← descripción: cada captura con su explicación
│     └── capturas/
│         ├── 01-portada-escritorio.jpg
│         ├── 02-portada-lectura.jpg
│         └── ...
├── public/                   # Archivos que se sirven tal cual por URL
│   └── favicon.svg           # Ícono de la pestaña (lo pide index.html)
├── src/
│   ├── assets/               # Logo e íconos que se importan desde el código
│   ├── components/           # Componentes reutilizables; cada uno con su .module.css al lado
│   │   ├── common/           # Header (con carrito y contador), Footer, Modal, Loader, ErrorMessage, EmptyState
│   │   │   ├── Modal.jsx     # Modal reutilizable con dialog nativo
│   │   │   └── Modal.module.css
│   │   ├── home/             # Hero (portada tipográfica), VolumeKnob (botón "Ver catálogo")
│   │   ├── productos/        # ProductFilter (filtros + buscador), ProductCard, ProductDetailModal
│   │   ├── carrito/          # CartItem, CartSummary, CheckoutSection
│   │   ├── cuenta/           # PerfilTab, DireccionesTab, FormularioDireccion, MisPedidosTab
│   │   └── admin/            # Componentes exclusivos del panel administrativo
│   │       ├── ResumenTab.jsx
│   │       ├── ResumenTab.module.css
│   │       ├── ProductosTab.jsx
│   │       ├── ProductosTab.module.css
│   │       ├── ProductoForm.jsx
│   │       ├── ProductoForm.module.css
│   │       ├── CategoriasTab.jsx
│   │       ├── CategoriasTab.module.css
│   │       ├── CategoriaForm.jsx
│   │       ├── CategoriaForm.module.css
│   │       ├── PedidosTab.jsx
│   │       ├── PedidosTab.module.css
│   │       ├── PedidoForm.jsx
│   │       ├── PedidoForm.module.css
│   │       ├── ConfirmacionModal.jsx
│   │       └── ConfirmacionModal.module.css
│   ├── context/              # Estado global con Context API (solo el contexto y su Provider)
│   │   ├── AuthContext.jsx   # Usuario, token JWT, login, logout y rol
│   │   └── CartContext.jsx   # Carrito sincronizado con la API y contador global
│   ├── hooks/                # Hooks para leer los contextos
│   │   ├── useAuth.js
│   │   └── useCart.js
│   ├── pages/                # Las 6 páginas asociadas a React Router
│   │   ├── Home.jsx          # Ruta: /
│   │   ├── Auth.jsx          # Ruta: /auth
│   │   ├── Carrito.jsx       # Ruta: /carrito
│   │   ├── MiCuenta.jsx      # Ruta: /mi-cuenta
│   │   ├── Admin.jsx         # Ruta: /admin
│   │   ├── Admin.module.css  # Estilos del contenedor y pestañas
│   │   └── NotFound.jsx      # Ruta: * (404)
│   ├── routes/               # Guardianes de ruta
│   │   ├── PrivateRoute.jsx  # Protege rutas que requieren sesión iniciada (Cliente/Admin)
│   │   └── AdminRoute.jsx    # Protege la ruta exclusiva del rol Administrador
│   ├── services/             # Todas las peticiones HTTP centralizadas con Axios
│   │   ├── api.js            # Instancia base de Axios + interceptores
│   │   ├── authService.js
│   │   ├── productosService.js
│   │   ├── categoriasService.js
│   │   ├── carritoService.js
│   │   ├── direccionesService.js
│   │   ├── pedidosService.js
│   │   └── adminService.js
│   ├── utils/                # Reglas y formatos que se repiten en varias pantallas
│   │   ├── envio.js          # Costo de envío: $99 si el subtotal es menor a $999, gratis desde $999
│   │   └── formato.js        # Formato de precio en MXN
│   ├── App.jsx               # Header + <Routes> con las 6 rutas + Footer
│   ├── index.css             # Tokens de Warmth (paleta y fuentes, sección 3) y estilos globales
│   └── main.jsx              # Punto de entrada: BrowserRouter + AuthProvider + CartProvider + <App />
├── .env                      # VITE_API_URL (no se sube a GitHub)
├── .env.example              # Plantilla de .env (sí se sube)
├── .gitignore                # Excluye node_modules, dist y .env
├── eslint.config.js          # Reglas de ESLint de la plantilla (React Hooks y React Refresh)
├── index.html                # HTML base de Vite: lang="es", título "Warmth" y fuentes de Google
├── package.json              # Dependencias, scripts y "packageManager": "pnpm@12.23.0"
├── pnpm-lock.yaml            # Versiones exactas instaladas (se sube a GitHub)
├── README.md
├── vercel.json               # Redirección de rutas para React Router (sección 8)
└── vite.config.js
```

### Convenciones

* **`public/` contra `src/assets/`:** en `public/` va lo que se pide por URL directa (el favicon); en `src/assets/` lo que se importa desde un componente (`import logo from '../assets/logo.svg'`).
* **Estilos:** `src/index.css` contiene los tokens y estilos globales. Cada componente usa un **CSS Module** a su lado (`ProductCard.jsx` + `ProductCard.module.css`), que Vite soporta sin configuración y evita choques de nombres de clase entre los integrantes.
* **Contextos y hooks separados:** el ESLint de la plantilla (`eslint-plugin-react-refresh`) avisa cuando un archivo `.jsx` exporta un componente junto con algo que no lo es. Por eso `AuthContext.jsx` exporta solo el contexto y el `AuthProvider`, y `useAuth` vive en `hooks/useAuth.js` (igual con el carrito).
* **`main.jsx` y `App.jsx`:** `main.jsx` monta la aplicación y la envuelve con los proveedores (`BrowserRouter` → `AuthProvider` → `CartProvider`); `App.jsx` solo define el diseño general y las rutas.
* **Nombres y extensiones:** componentes y páginas en PascalCase con `.jsx`; servicios, hooks y utilidades en camelCase con `.js`.
* **Gestor de paquetes:** **pnpm**. Todos los integrantes usan `pnpm install`, `pnpm add`, `pnpm dev`; nunca `npm install`, para no generar un `package-lock.json` que choque con `pnpm-lock.yaml`.

---

## 5. Configuración de Axios y Consumo de la API

### Variables de Entorno (`.env`)

La URL base de la API **nunca** debe escribirse directamente dentro de los componentes ni de los servicios. Debe definirse en un archivo `.env` en la raíz del proyecto (documentando un `.env.example`):

```env
VITE_API_URL=https://tu-api-hifi.ejemplo.com/api
```

En **Vercel**, esta misma variable `VITE_API_URL` deberá configurarse en _Project Settings → Environment Variables_ apuntando a la API publicada en producción.

### Instancia Centralizada e Interceptores (`src/services/api.js`)

Utilizaremos `axios.create()` para centralizar la URL base y configurar un **interceptor de peticiones (_request interceptor_)** que adjunte automáticamente el token JWT almacenado en `localStorage` en el encabezado `Authorization: Bearer <token>` cada vez que se consuma un endpoint protegido.

Además, un **interceptor de respuestas (_response interceptor_)** ayudará a detectar si el servidor responde con `401 Unauthorized` (token expirado o inválido) para limpiar la sesión y redirigir al usuario a `/auth` de forma limpia.

### Mapa de Servicios y Endpoints a Consumir

Todas las peticiones deben usar `async/await` y manejar errores adecuadamente. Los nombres de las propiedades en los objetos JSON que envíe y reciba React deben coincidir exactamente con el contrato acordado con el backend.

| Archivo de Servicio     | Endpoints a consumir                                                                                                                                                                                                              | Acceso requerido                          |
| :---------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------- |
| `authService.js`        | `POST /auth/registro`, `POST /auth/login`, `GET /auth/perfil`, `PUT /auth/perfil`                                                                                                                                                 | Público (registro/login) / Token (perfil) |
| `categoriasService.js`  | `GET /categorias` (público)<br>`POST /categorias`, `PUT /categorias/{id}`, `DELETE /categorias/{id}`                                                                                                                              | Público / Admin                           |
| `productosService.js`   | `GET /productos?categoriaId=&buscar=`, `GET /productos/{id}`<br>`GET /productos/admin`, `POST /productos`, `PUT /productos/{id}`, `DELETE /productos/{id}`<br>_(Cada producto incluye `activo` y `destacado`; ver la tabla `Productos` en la sección 2. La imagen es una URL pública (Wikimedia Commons o Supabase Storage): ver sección 6, Panel de Administración.)_ | Público / Admin                           |
| `direccionesService.js` | `GET /direcciones`, `POST /direcciones`, `PUT /direcciones/{id}`, `DELETE /direcciones/{id}`                                                                                                                                      | Token (Cliente)                           |
| `carritoService.js`     | `GET /carrito`, `POST /carrito/items`, `PUT /carrito/items/{id}`, `DELETE /carrito/items/{id}`                                                                                                                                    | Token (Cliente)                           |
| `pedidosService.js`     | `POST /pedidos`, `GET /pedidos`, `GET /pedidos/{id}`, `PUT /pedidos/{id}/cancelar`                                                                                                                                                | Token (Cliente)                           |
| `adminService.js`       | `GET /admin/pedidos?estado=`, `PUT /admin/pedidos/{id}/estado`, `GET /admin/resumen`                                                                                                                                              | Token (Solo Admin)                        |

### Servicio administrativo preparado

`src/services/adminService.js` centraliza las funciones `obtenerResumen()`, `obtenerPedidos(estado = '')` y `actualizarEstadoPedido(id, estado)`. La opción Todos omite el parámetro de estado; la actualización envía provisionalmente `{ estado }`. El servicio depende de la instancia compartida `api.js` y no debe importarse en las vistas hasta disponer de dicha configuración. El formato de las respuestas, el cuerpo de actualización y las transiciones válidas deberán verificarse con el backend. También deberá confirmarse cómo consultar y reactivar productos y categorías inactivos sin alterar el catálogo público.

---

## 6. Mapa de las 6 Rutas Mínimas y Contenido Obligatorio

Para optimizar los tiempos de desarrollo cumpliendo con el 100% de la rúbrica, la aplicación se estructurará en **6 rutas exactas**, apoyándose en pestañas internas y un componente `Modal` reutilizable:

| #     | Ruta         | Protección               | Página (`pages/`) | Qué contiene                                                                                                           |
| :---- | :----------- | :----------------------- | :---------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **1** | `/`          | Pública                  | `Home.jsx`        | Portada tipográfica con producto destacado, buscador, filtro de categorías, cards de productos y **Modal de detalle**. |
| **2** | `/auth`      | Pública                  | `Auth.jsx`        | Inicio de sesión y Registro de cliente unificados en una sola pantalla.                                                |
| **3** | `/carrito`   | Cliente (`PrivateRoute`) | `Carrito.jsx`     | Carrito persistente + sección de Checkout (dirección, método de pago y confirmación).                                  |
| **4** | `/mi-cuenta` | Cliente (`PrivateRoute`) | `MiCuenta.jsx`    | 3 pestañas: Perfil, Direcciones y Mis Pedidos (con Modal de detalle de pedido).                                        |
| **5** | `/admin`     | Admin (`AdminRoute`)     | `Admin.jsx`       | 4 pestañas: Resumen, Productos, Categorías y Pedidos (con Modales para formularios).                                   |
| **6** | `*`          | Pública                  | `NotFound.jsx`    | Pantalla de error 404 para rutas inexistentes con botón de regreso al inicio.                                          |

### Desglose detallado de cada ruta

#### Header (todas las rutas)

- Barra fija en negro: logotipo _Warmth_ (lleva a `/`), enlaces _Catálogo_ y _Sobre nosotros_ (a `/#sobre-nosotros`, ver [Home.md](Home.md)), _Iniciar sesión_ y _Registrarse_ (ambos a `/auth`) e ícono de **carrito con contador** (lleva a `/carrito`; el número sale de `CartContext`).
- Con sesión iniciada, _Iniciar sesión_ y _Registrarse_ se reemplazan por _Mi cuenta_ (y _Admin_ para el rol Administrador) y _Cerrar sesión_.
- En celular, los enlaces pasan a un menú desplegable, pero el carrito queda siempre visible en la barra.

#### 1. Home y Catálogo (`/`) — Pública

> El avance de esta ruta y sus cambios respecto a esta guía están en [Home.md](Home.md).

- **Portada tipográfica (`Hero`)**, ocupa la primera pantalla completa sobre fondo negro. Sustituye al carrusel:
  - La palabra **Warmth** en tamaño gigante, con el subtítulo _"Audífonos, DACs y reproductores Hi-Fi para escuchar cada detalle."_
  - **Producto destacado:** una línea _"Destacado · Nombre · Precio"_ con el primer producto `destacado`, activo y con stock que devuelva `GET /productos`. Si no hay ninguno, la línea no se muestra.
  - ~~**Tira de especificaciones** al pie (impedancia, transductores, resolución, salidas), con los rangos que cubre el catálogo.~~ _Se quitó en la implementación; ver [Home.md](Home.md)._
  - **Botón "Ver catálogo" en forma de perilla de volumen (`VolumeKnob`):** gira al pasar el mouse y, al presionarlo, la página baja hasta el catálogo con un desplazamiento animado de ~1.1 s mientras el contenido de la portada se desvanece. Con "reducir movimiento" activado, el salto es directo.
- **Barra de filtros y búsqueda (`ProductFilter`):** Buscador por nombre y botones para filtrar por las 4 categorías (_Audífonos In-Ear_, _Audífonos Tipo Diadema_, _DACs_, _DAPs_) más la opción "Todos". La categoría seleccionada se marca en café. En celular los botones forman una fila deslizable con un **indicador café ›** en el borde derecho que avanza la fila al tocarlo y desaparece al llegar al final.
- **Grid de productos (`ProductCard`):** Muestra únicamente productos activos provenientes de la API: imagen (en escala de grises), categoría, nombre, precio, _"Quedan N"_ en café cuando el stock es de 5 o menos, y la etiqueta _"Agotado"_ (con la foto atenuada) cuando el stock es `0`. El encabezado muestra el total, p. ej. _"Catálogo 9 productos"_. 4 columnas en escritorio, 3 en tableta y 2 en celular. La sección crece con la cantidad de productos (nunca se fija a una pantalla de alto).
  - **Modal de Detalle de Producto (`ProductDetailModal`):** Al hacer clic en una tarjeta, se abre un **Modal** sobre la misma pantalla (consultando `GET /productos/{id}` o mostrando el producto seleccionado) con la imagen ampliada, descripción técnica completa, stock disponible, selector de cantidad y botón de "Agregar al carrito".
- **Sobre Nosotros:** Sección con una breve descripción del sitio, su finalidad y lo que se vende.
- **Pie de Página:** Con una raya delgada como separador superior, contiene la licencia del sitio + "Audio Hi-Fi" y otras licencias.

#### 2. Autenticación (`/auth`) — Pública

- **Vista unificada:** Un contenedor centrado con pestañas o enlace para alternar entre **Iniciar Sesión** y **Registrarse**.
- **Inicio de sesión:** Correo y contraseña; guarda el JWT y los datos del usuario (`rol` incluido) en `AuthContext` y `localStorage`.
- **Registro de cliente:** Formulario controlado con `nombre`, `apellidos`, `email`, `telefono`, `password` y `confirmarPassword`.
- **Persistencia y cierre:** La sesión se mantiene al recargar la página (F5) y se cierra desde el `Header` con "Cerrar sesión", limpiando el estado global y redirigiendo a `/`.

#### 3. Carrito y Checkout (`/carrito`) — Protegida (Sesión requerida)

- **Listado del carrito:** Muestra los equipos guardados en la API (se conservan al cerrar sesión), permitiendo aumentar/disminuir cantidades (sin superar el `stock`) y eliminar artículos.
- **Resumen de costos:** Muestra subtotal, costo de envío (\$99 si es menor a \$999; gratis desde \$999) y total.
- **Bloque de Checkout integrado:** En la misma pantalla (en una columna lateral en escritorio o debajo en móvil), el cliente selecciona una de sus direcciones guardadas (con enlace rápido a `/mi-cuenta` si no tiene ninguna), elige el método de pago simulado (_Tarjeta_, _Transferencia_ o _Pago contra entrega_) y confirma el pedido.
- Al confirmar, la API crea el pedido, descuenta el stock y vacía el carrito; el frontend limpia el `CartContext` y muestra la pantalla de confirmación con el folio del pedido y enlaces a `/mi-cuenta` (_Ver mis pedidos_) y al catálogo.

#### 4. Mi Cuenta (`/mi-cuenta`) — Protegida (Sesión requerida)

Organizada con **3 pestañas internas** para no crear múltiples rutas:

- **Pestaña 1 — Perfil:** Consultar y editar datos personales (`nombre`, `apellidos`, `telefono`).
- **Pestaña 2 — Direcciones:** Listar direcciones guardadas, marcar una como `predeterminada`, eliminarlas y abrir un formulario (inline o en `Modal`) para crear o editar (`calle`, `numeroExterior`, `numeroInterior`, `colonia`, `ciudad`, `estado`, `codigoPostal`, `referencias`).
- **Pestaña 3 — Mis Pedidos:** Historial de compras con folio, fecha, total y estado. Incluye botón para **ver detalle en un Modal** (mostrando el `precioUnitario` congelado al momento de la compra) y botón para **cancelar pedido** visible únicamente si su estado es `Pendiente`.

#### 5. Panel de Administración (`/admin`) — Protegida (Solo rol Administrador)

Si un cliente normal intenta acceder, `AdminRoute` lo redirige automáticamente a `/`. Organizada con **4 pestañas internas**:

- **Pestaña 1 — Resumen:** Tarjetas con métricas clave: total de pedidos, ventas totales y lista de productos con **stock bajo (5 unidades o menos)**.
- **Pestaña 2 — Productos:** Tabla de equipos Hi-Fi con acciones para crear, editar (usando el `Modal` reutilizable) y desactivar/activar productos (incluyendo precio, stock, categoría, imagen por URL (Wikimedia Commons o Supabase Storage) con vista previa y un interruptor **Destacado** que define el producto de la portada).
- **Pestaña 3 — Categorías:** Tabla para listar, crear, editar (en `Modal`) y desactivar categorías.
- **Pestaña 4 — Pedidos:** Tabla con todos los pedidos de los clientes, filtro por estado y selector para actualizar el estatus: `Pendiente` $\rightarrow$ `Pagado` $\rightarrow$ `Enviado` $\rightarrow$ `Entregado`, o `Cancelado`.

##### Implementación del módulo de administración — avance del frontend (27/11/2026)

El panel mantiene una sola ruta (`/admin`), con navegación horizontal mediante botones y `useState` en `Admin.jsx`. Cada pestaña se renderiza como componente independiente y tiene su propio CSS Module. Se utilizan los tokens de Warmth, Mona Sans, Geist Mono, botones café, filtros redondeados, bordes delgados y tablas con desplazamiento horizontal en pantallas pequeñas. Los formularios se adaptan a una columna en móvil. El encabezado general y la autenticación corresponden a los módulos compartidos del equipo.

| Componente | Implementación preparada |
| :--- | :--- |
| `Admin.jsx` | Encabezado de administración y navegación entre las cuatro pestañas, con Resumen seleccionado inicialmente. |
| `ResumenTab.jsx` | Tres tarjetas (ventas totales, total de pedidos y productos con stock bajo) y tabla de inventario. |
| `ProductosTab.jsx` | Tabla con producto, categoría, precio, stock, estado, destacado y acciones; buscador, selector de categoría y filtros Todos, Activos, Inactivos, Stock bajo y Agotados. Botón de apertura del formulario. |
| `ProductoForm.jsx` | Formulario reutilizable para creación y edición, con campos controlados, vista previa de imagen en escala de grises, interruptores Activo y Destacado, y validaciones de campos, precio, stock y URL. |
| `CategoriasTab.jsx` | Tabla de ID, nombre, estado y acciones; buscador, filtros Todas, Activas e Inactivas y apertura del formulario. |
| `CategoriaForm.jsx` | Formulario reutilizable de nombre y estado activo; estos campos deberán confirmarse con el contrato de la API. |
| `PedidosTab.jsx` | Tabla de folio, cliente, fecha, total, estado y acciones, con filtros por los cinco estados de pedido y la opción Todos. |
| `PedidoForm.jsx` | Formulario de actualización del estado de un pedido seleccionado, con información básica y selector de estado. Pendiente de vincular a las filas reales. |
| `ConfirmacionModal.jsx` | Confirmación reutilizable para desactivar productos o categorías, con acciones de cancelar y confirmar, y propiedades de procesamiento y error. Pendiente de conectar a las operaciones reales. |

El componente compartido `Modal.jsx` utiliza el elemento HTML `dialog`, con las propiedades `abierto`, `onCerrar`, `children` y `ancho` (opcional, por defecto `1000px`). Incluye cierre por X, fondo y Escape, desplazamiento interno y fondo oscurecido. El formulario de categorías y el de pedidos usan un ancho máximo de `600px`; la confirmación usa `500px`. Su integración definitiva deberá coordinarse con los demás integrantes.

**Estado actual:** las interfaces y formularios están preparados; las tablas no contienen registros simulados, las métricas muestran marcadores de ausencia de datos y los guardados permanecen deshabilitados mientras no exista la integración con la API. Los filtros y buscadores conservan su estado visual, pero todavía no consultan registros. La ruta `/admin` usa `AdminRoute` y el inicio de sesión compartido en `/auth`. La autorización en el backend se verificará cuando exista la API.

##### Alta de productos desde el panel — definición (29/11/2026)

El formulario del producto guarda la imagen como una URL (`imagenUrl`). El front no sube archivos: quien da de alta el producto pega la URL pública de una imagen que ya está en internet. Se aceptan dos orígenes:

- **Imágenes con licencia Creative Commons** de Wikimedia Commons (las que usa Wikipedia) u otros sitios similares.
- **Imágenes propias** subidas a mano al bucket `productos` de **Supabase Storage**.

**Flujo:**

1. Conseguir la URL pública de la imagen:
   - **Wikimedia Commons:** abrir la página del archivo, pulsar _Descargar_ (o abrir la imagen original) y copiar la URL directa, que empieza con `https://upload.wikimedia.org/...`. La URL de la página (`https://commons.wikimedia.org/wiki/File:...`) **no sirve**: es una página HTML, no una imagen, y la vista previa mostrará "No se pudo cargar la imagen".
   - **Supabase:** subir la imagen al bucket `productos` (_Storage_) y copiar su URL pública, con el formato `https://<proyecto>.supabase.co/storage/v1/object/public/productos/<archivo>`.
2. En `/admin` → Productos → **Nuevo producto**, pegar la URL en "URL de la imagen" y llenar el resto de los campos.
3. Al pulsar **Guardar producto**, se llama a `POST /productos`. Si sale bien, el modal se cierra y el producto aparece en la tabla; si falla, el formulario muestra el error y el modal sigue abierto.

**Requisitos fuera del front:**

- **Creative Commons:** usar solo imágenes cuya licencia permita reutilizarlas (CC0, CC BY, CC BY-SA) y anotar en el equipo el autor y la licencia de cada una, porque CC BY y CC BY-SA exigen dar crédito.
- **Supabase:** el bucket `productos` debe ser **público**. En un bucket privado, la opción _Get URL_ entrega una URL firmada que caduca, y la imagen deja de verse días después. Quien suba imágenes necesita acceso al proyecto de Supabase. Se recomienda nombrar los archivos sin espacios ni acentos (por ejemplo, `amplificador-pm6007.webp`).
- La API debe exponer `GET /productos/admin` (solo Admin), que devuelve también los productos inactivos. `GET /productos` devuelve solo los activos, por lo que no sirve para la tabla del panel. `POST /productos` ya existe y valida que la URL empiece con `http://` o `https://`.

**Cambios en el front:**

| Archivo | Cambio |
| :--- | :--- |
| `productosService.js` | Agregar `crearProducto(datos)` (`POST /productos`) y `obtenerProductosAdmin()` (`GET /productos/admin`). |
| `ProductoForm.jsx` | Ya recibe `categorias`, `onGuardar` y `guardando`, y ya valida y previsualiza la URL; no necesita props nuevas. Ocultar el interruptor **Activo** al crear, porque la API activa todo producto nuevo. Agregar un texto de ayuda bajo el campo de URL: "Pega la URL directa de la imagen (Wikimedia Commons o Supabase Storage)". |
| `ProductosTab.jsx` | Estados `productos`, `categorias`, `cargando`, `error` y `guardando`. Al montar, cargar `obtenerProductosAdmin()` y `obtenerCategorias()` en paralelo. Pasar `categorias`, `guardando` y `onGuardar` al formulario. `onGuardar` llama a `crearProducto`, agrega a la lista el producto que devuelve la API, cierra el modal y, si falla, relanza el error para que lo muestre el formulario. Llenar el selector de categorías con la misma lista. |
| Tabla de productos | Una fila por producto: miniatura y nombre, categoría, precio (`formatearPrecio`), stock, estado y destacado. La API envía solo `categoriaId`, así que el nombre se busca en la lista de categorías; como esa lista trae solo las activas, un producto de una categoría desactivada muestra "—". Mientras carga se muestra un aviso; sin productos, el estado vacío actual. |

**Fuera de alcance de esta entrega:** edición, activación y desactivación de productos (columna Acciones) y conexión del buscador y los filtros.

**Cómo probarlo:**

1. Buscar en Wikimedia Commons una imagen con licencia Creative Commons de un equipo de audio (por ejemplo, un amplificador o unos audífonos) y copiar su URL directa de `upload.wikimedia.org`. Abrirla en una pestaña nueva: debe verse solo la imagen.
2. En `/admin` → Productos, la tabla debe listar los productos existentes, activos e inactivos.
3. **Nuevo producto**: el selector debe mostrar las categorías; al pegar la URL debe aparecer la vista previa.
4. Guardar: el modal se cierra y el producto nuevo aparece en la tabla con su miniatura. Al recargar la página sigue ahí.
5. Pegar la URL de la página del archivo (`commons.wikimedia.org/wiki/File:...`): la vista previa debe mostrar "No se pudo cargar la imagen". Así se ve el error más común.
6. Probar una URL que no empiece con `http`/`https`: el formulario debe mostrar el error y no enviar nada.
7. Opcional: repetir los pasos 3 y 4 con una imagen del bucket `productos` de Supabase.

#### 6. Página 404 (`*`) — Pública

- Pantalla limpia y responsiva para cualquier ruta no reconocida, con un mensaje claro y un botón para volver al catálogo (`/`).

---

## 7. Reglas de Negocio y Experiencia de Usuario (UX/UI)

El Frontend debe reflejar y validar visualmente las reglas de negocio para ofrecer retroalimentación inmediata al usuario:

- **Uso del Modal Reutilizable (`Modal.jsx`):**
  - Debe cerrarse al hacer clic en la "X" o en el fondo oscuro (_backdrop_), y contar con `max-height: 90vh; overflow-y: auto;` para que en celulares permita hacer _scroll_ interno si el contenido es largo.
- **Cálculo de Envío:**
  - Subtotal $< \$999$ MXN $\rightarrow$ envío de **\$99 MXN**.
  - Subtotal $\ge \$999$ MXN $\rightarrow$ envío **Gratis (\$0)**.
- **Control de Stock y Disponibilidad:**
  - Deshabilitar "Agregar al carrito" si el producto tiene `stock === 0` o está inactivo, mostrando la etiqueta _"Agotado"_.
  - En el carrito, deshabilitar el botón de incrementar (`+`) cuando la cantidad iguale al `stock` disponible.
- **Tres Estados Obligatorios en Cada Vista:** Toda pantalla o pestaña que realice peticiones con Axios debe renderizar:
  1. **Estado de carga:** _Spinner_ o _skeleton_ mientras se resuelve la petición.
  2. **Estado de error:** Mensaje claro si falla la conexión o la API devuelve error.
  3. **Estado vacío (_Empty state_):** Mensaje amigable cuando no hay datos (ej. _"Tu carrito está vacío"_, _"No hay productos en esta categoría"_).
- **Formularios Controlados y Validaciones:**
  - Inputs controlados con `useState` y validaciones antes de llamar a Axios: campos obligatorios, formato de correo, contraseñas iguales en registro, y `precio > 0` / `stock >= 0` en productos.
  - Deshabilitar botones de envío mientras la petición esté en curso para evitar envíos duplicados.
- **Reglas de Contraseña (Registro):** Se validan en el formulario de `/auth` y la API debe validarlas **exactamente igual** en `POST /auth/registro`:
  - **Longitud:** mínimo 8 y máximo 64 caracteres.
  - **Composición:** al menos una letra mayúscula, una minúscula, un número y un símbolo (por ejemplo `#` o `!`).
  - **Caracteres permitidos:** letras (incluye ñ y acentos), números, signos de puntuación y símbolos. No se permiten espacios, saltos de línea ni caracteres invisibles o de control.
  - **Confirmación:** `confirmarPassword` debe ser idéntico a `password`.
  - **Sin modificaciones:** la contraseña nunca se recorta (`trim`) ni se transforma antes de enviarla o compararla.
  - **Expresiones de referencia** (misma sintaxis en JavaScript con la bandera `u` y en .NET): caracteres permitidos y longitud `^[\p{L}\p{N}\p{P}\p{S}]{8,64}$`; mayúscula `\p{Lu}`; minúscula `\p{Ll}`; número `\p{N}`; símbolo `[\p{P}\p{S}]`.
  - **Interfaz:** lista de requisitos que se marcan en vivo mientras se escribe, aviso _"Las contraseñas coinciden"_ bajo la confirmación y, al enviar, un mensaje que indica exactamente qué falta (p. ej. _"Te falta: una mayúscula y un símbolo."_).
- **Seguridad:** La seguridad se realiza en el backend (hash de contraseñas, consultas parametrizadas, límite de intentos); las validaciones del frontend son únicamente una guía para el usuario, ya que cualquiera puede llamar a la API sin pasar por el formulario.
- **Inmutabilidad y Levantamiento de Estado:** Actualizar arreglos y objetos en React siempre de forma inmutable (`map`, `filter`, operador _spread_ `...`).

---

## 8. Despliegue en Vercel y Control de Versiones

### Configuración Clave para Vercel (React Router SPA)

Para evitar errores `404 Not Found` al recargar la página en rutas como `/carrito`, `/mi-cuenta` o `/admin`, debemos incluir el archivo `vercel.json` en la raíz del proyecto:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Requisitos de GitHub

- El repositorio debe contar con _commits_ verificables de los **4 integrantes** del equipo.
- Se recomienda trabajar en ramas por funcionalidad y fusionar mediante _Pull Requests_ hacia `main` para mantener el despliegue automático de Vercel siempre estable.

---

## 9. Lista de Cotejo de Evaluación (Frontend)

Antes de la entrega del reporte PDF y la defensa presencial, el equipo verificará el cumplimiento de los 12 criterios oficiales en la aplicación publicada en Vercel:

- [ ] **1. Publicación y datos reales (10 pts):** App publicada en Vercel consumiendo la API publicada, cero datos fijos en el código.
- [ ] **2. Autenticación completa (10 pts):** Registro, inicio y cierre de sesión funcionales; la sesión se mantiene al recargar.
- [ ] **3. Rutas protegidas (5 pts):** Bloqueo de rutas privadas sin sesión y panel de administración exclusivo para el rol Administrador.
- [ ] **4. Catálogo Hi-Fi (10 pts):** Listado desde API con filtro por las 4 categorías, búsqueda por nombre y vista de detalle (Modal).
- [ ] **5. Carrito persistente (10 pts):** Agregar, modificar y eliminar ítems respetando stock, con cálculo correcto de subtotal, envío (\$99 / gratis desde \$999) y total.
- [ ] **6. Checkout y Mis Pedidos (10 pts):** Creación de pedido, consulta en historial y cancelación disponible solo en estado `Pendiente`.
- [ ] **7. Panel Administrador (10 pts):** Gestión de productos, categorías, resumen de métricas ($\le 5$ stock) y cambio de estado de pedidos.
- [ ] **8. Formularios y validaciones (10 pts):** Inputs controlados, validaciones previas al envío y mensajes claros.
- [ ] **9. Estados de interfaz (5 pts):** Manejo visible de carga, error y estado vacío en cada pantalla que consulta la API.
- [ ] **10. Arquitectura limpia (5 pts):** Componentes reutilizables, peticiones centralizadas en `services/` con Axios y URL base en `.env` (`VITE_API_URL`).
- [ ] **11. Diseño responsivo (10 pts):** Interfaz consistente y funcional tanto en celular como en computadora.
- [ ] **12. Trabajo en equipo (5 pts):** Commits de los 4 integrantes en GitHub y dominio individual del código durante la presentación.

---

## 10. Seguimiento del avance — Panel de Administración

Registro del avance comunicado durante el desarrollo de la rama de administración. No constituye una verificación del repositorio ni una aprobación de la rúbrica.

- [x] Estructura visual de `Admin.jsx` y navegación entre cuatro pestañas.
- [x] Interfaces base de Resumen, Productos, Categorías y Pedidos.
- [x] Formularios de productos y categorías y apertura de sus modales.
- [x] Preparación de `PedidoForm` y `ConfirmacionModal`.
- [x] Ajustar el aviso de conexión en Resumen y Productos para que se mantenga visible en móvil.
- [x] Limitar el selector de pedidos al siguiente estado de la secuencia.
- [ ] Confirmar con el backend desde qué estados puede cancelar un pedido el administrador.
- [x] Crear `adminService.js` con la instancia compartida de Axios para resumen y pedidos.
- [ ] Configurar la URL de la API y verificar los endpoints reales de administración y sus contratos con el backend.
- [ ] Cargar métricas, inventario, categorías y pedidos reales; conectar buscadores y filtros.
- [ ] Disponer de `GET /productos/admin` en la API y, si se usan imágenes propias, del bucket público `productos` en Supabase Storage.
- [ ] Alta de productos desde el panel: URL de imagen (Creative Commons o Supabase), `crearProducto` y tabla con productos reales.
- [ ] Completar creación, edición, activación y desactivación de productos y categorías, y actualización de pedidos con las reglas del backend.
- [ ] Implementar estados de carga, error y vacío en todas las consultas, así como bloqueo de envíos duplicados durante operaciones reales.
- [x] Integrar `AdminRoute.jsx` con la autenticación compartida.
- [ ] Verificar la autorización en el backend.
- [ ] Revisar visualmente el panel en escritorio y móvil, accesibilidad, validaciones y comportamiento de los modales.
- [x] Fusionar el avance inicial de administración mediante el PR #1.

La guía conserva los requisitos originales de evaluación; las casillas de la sección 9 no se marcan como cumplidas hasta comprobar la aplicación integrada.
