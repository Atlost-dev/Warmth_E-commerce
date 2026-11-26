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
