# Deploy — Versión 1: Webapp (GitHub + Vercel + Panel Admin)

> **Estado:** ✅ Desarrollada, publicada en GitHub, desplegada en Vercel y conectada a **Vercel Blob**.

## Enlaces Activos
- **Webapp en Producción (Vercel):** https://al-hueso.vercel.app
- **Descarga directa Android APK (sin pantallas intermedias):** https://al-hueso.vercel.app/descargar-apk
- **Panel Admin (Carga Masiva de Mazos y Preguntas):** https://al-hueso.vercel.app/admin
- **Endpoint en vivo de sincronización (Vercel Blob + fallback — 9 mazos / 214 cartas v1.1.0):** https://al-hueso.vercel.app/api/decks
- **JSON estático de respaldo:** https://al-hueso.vercel.app/decks/manifest.json
- **Repositorio GitHub:** https://github.com/soydantelujan-ia/al-hueso
- **Respaldo GitHub Raw:** https://raw.githubusercontent.com/soydantelujan-ia/al-hueso/main/public/decks/manifest.json

## Panel Admin `/admin` (100% dentro de Vercel)
- **Almacenamiento:** Vercel Blob (`al-hueso-decks`) conectado al proyecto vía `BLOB_READ_WRITE_TOKEN`.
- **Clave de acceso:** definida en Vercel → **Settings → Environment Variables → `ADMIN_PASSWORD`** (clave inicial configurada: `AlHueso2026!`, modificable en cualquier momento desde Vercel).
- **Capacidades:**
  - Pegar o subir `.txt`/`.csv` con **50, 500 o 1.100+ preguntas** de una sola vez (deduplicación automática + vista previa).
  - Crear nuevas categorías oficiales con ícono, color y preguntas iniciales.
  - Buscar, editar o eliminar cartas oficiales.
  - Publicación en <1 segundo: tanto la **Webapp** como las **Android APK** descargan las preguntas nuevas apenas detectan internet y las guardan para seguir jugando **100% offline**.

## Checklist de Configuración
- [x] Repositorio GitHub creado y conectado (`soydantelujan-ia/al-hueso`)
- [x] `vite` declarado en `devDependencies` y `vercel.json` configurado (`framework: "vite"`, `outputDirectory: "dist"`)
- [x] Vercel Blob `al-hueso-decks` conectado (`BLOB_READ_WRITE_TOKEN`) y `ADMIN_PASSWORD` configurada
- [x] Endpoints `api/decks.js` y `api/admin/decks.js` desplegados
- [x] Webapp (`https://al-hueso.vercel.app`) y Panel Admin (`https://al-hueso.vercel.app/admin`) activos
