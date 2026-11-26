# Warmth

E-commerce de audio Hi-Fi hecho con React, Vite y React Router. La guía completa está en [Docs/](Docs/Guia_de_desarrollo_frontend_tienda_audio_hi_fi.md).

## Requisitos

- Node.js
- **pnpm** (obligatorio; `npm install` y `yarn` están bloqueados)

## Primeros pasos

```bash
pnpm install
cp .env.example .env   # y rellena VITE_API_URL
pnpm dev
```

## Scripts

- `pnpm dev`: servidor de desarrollo
- `pnpm build`: compila para producción en `dist/`
- `pnpm preview`: sirve la versión compilada
- `pnpm lint`: revisa el código con ESLint

## 🛡️ Flujo de trabajo y protección de `main`

La rama `main` está **protegida**; no se permiten cambios ni `git push` directos hacia ella. Todo código nuevo o modificación debe integrarse mediante un **Pull Request (PR)**.

### Pasos para subir cambios

1. **Asegúrate de tener `main` actualizado:**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **Crea y cámbiate a una rama nueva:**
   ```bash
   git checkout -b tipo/nombre-descriptivo
   ```
   *(Ejemplo: `feat/login-usuarios` o `fix/error-calculo`)*

3. **Haz tus commits y súbelos a tu rama:**
   ```bash
   git add .
   git commit -m "Descripción clara de los cambios"
   git push -u origin tipo/nombre-descriptivo
   ```

4. **Abre el Pull Request:** Ve al repositorio en la plataforma y crea un **Pull Request** desde tu rama hacia `main` para su revisión y merge.

### ⚠️ ¿Hiciste commits por error en tu `main` local?

Si trabajaste directamente sobre `main` y el servidor rechazó tu `git push`, **no pierdas tu trabajo**. Mueve esos commits a una rama nueva ejecutando estos comandos en orden:

1. **Crea una rama nueva en el punto exacto donde están tus cambios (sin cambiarte aún):**
   ```bash
   git branch nombre-de-tu-rama
   ```

2. **Regresa tu `main` local al estado limpio del repositorio remoto:**
   ```bash
   git reset --hard origin/main
   ```

3. **Cámbiate a tu rama nueva y súbela para abrir el PR:**
   ```bash
   git checkout nombre-de-tu-rama
   git push -u origin nombre-de-tu-rama
   ```
