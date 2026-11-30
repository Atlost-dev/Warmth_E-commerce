# Auth (`/auth`) — avance del frontend

Registro de lo que se implementó en la rama `feat/auth` para la autenticación, persistencia de sesión y rutas protegidas, siguiendo la [Guía de desarrollo](Guia_de_desarrollo_frontend_tienda_audio_hi_fi.md) y las capturas `06`, `07` y `08` de [`diseño/`](diseño/README.md).

## Lo que se hizo

| Archivo | Qué hace |
| :--- | :--- |
| `services/authService.js` | Endpoints `POST /auth/registro`, `POST /auth/login`, `GET /auth/perfil` y `PUT /auth/perfil` usando la instancia compartida de `api.js`. |
| `context/AuthContext.jsx` | Estado global de autenticación (`usuario`, `token`, `estaAutenticado`, `esAdmin`) sincronizado con `localStorage` mediante `CLAVE_TOKEN` y `CLAVE_USUARIO` de `api.js`. Expone `iniciarSesion`, `registrar`, `actualizarUsuario` y `cerrarSesion`. |
| `hooks/useAuth.js` | Hook para consumir `AuthContext` separado del proveedor para cumplir con `eslint-plugin-react-refresh`. |
| `routes/PrivateRoute.jsx` | Guardián para rutas de cliente autenticado (`/carrito`, `/mi-cuenta`). Sin sesión redirige a `/auth` guardando la ruta original en `location.state.desde`. |
| `routes/AdminRoute.jsx` | Guardián exclusivo para `/admin`. Sin sesión manda a `/auth` conservando `location.state.desde`; con sesión sin rol `Administrador` redirige a `/`. |
| `pages/Auth.jsx` y `pages/Auth.module.css` | Pantalla unificada de **Iniciar sesión** y **Crear cuenta** sincronizada con `?modo=registro`. Panel de marca a la izquierda en escritorio y franja superior compacta en móvil. |
| `main.jsx`, `App.jsx` y `components/common/Header.jsx` | Envuelve la app en `AuthProvider`, registra `/auth`, protege `/admin` con `AdminRoute` y actualiza el `Header` para mostrar _Mi cuenta_, _Admin_ (solo administradores) y _Cerrar sesión_ cuando hay sesión activa. |

## Decisiones y validaciones

- **Conservación de ruta de regreso:** al cambiar entre _Iniciar sesión_ y _Crear cuenta_ (o al volver a login tras un registro sin autologin), `setSearchParams` usa `{ replace: true, state: location.state }` para no perder `location.state.desde` ni ensuciar el historial del navegador.
- **Validación de respuesta en login:** `AuthContext.jsx` comprueba que la API devuelva `token` y `usuario` antes de guardar la sesión; si falta alguno, lanza un error que `Auth.jsx` muestra en pantalla en lugar de dejar la sesión a medias.
- **Reglas de contraseña (sección 7 de la guía):** validación en vivo con expresiones Unicode (`\p{Lu}`, `\p{Ll}`, `\p{N}`, `[\p{P}\p{S}]`, longitud de 8 a 64 caracteres, sin espacios ni caracteres invisibles). La contraseña nunca se recorta con `trim()`.
- **Paleta de Warmth:** las alertas de error y confirmación en `Auth.module.css` usan los tokens de la identidad visual (`--p-surface`, `--p-ink`, `--p-accent`) sin colores fijos fuera de la paleta.

## Pendiente

- `POST /auth/login` responde `{ access_token, token_type, expires_in, usuario }`; `iniciarSesionApi` renombra `access_token` a `token`. Falta confirmar la respuesta de `POST /auth/registro` y los nombres de campo de error.
- Proteger `/carrito` y `/mi-cuenta` con `PrivateRoute` en `App.jsx` conforme se creen esas páginas.
- Verificar la autorización por rol `Administrador` también del lado del backend.
