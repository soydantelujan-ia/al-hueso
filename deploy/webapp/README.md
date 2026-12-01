# Deploy — Versión 1: Webapp (GitHub + Vercel)

> **Estado:** ✅ Desarrollada, publicada en GitHub y desplegada en Vercel.

## Enlaces Activos
- **Webapp en Producción (Vercel):** https://al-hueso.vercel.app
- **Repositorio GitHub:** https://github.com/soydantelujan-ia/al-hueso
- **Endpoint de sincronización de mazos (CORS habilitado en `vercel.json`):**
  - Principal (Vercel): https://al-hueso.vercel.app/decks/manifest.json
  - Respaldo automático (GitHub Raw): https://raw.githubusercontent.com/soydantelujan-ia/al-hueso/main/public/decks/manifest.json

## Flujo de Actualización Automática
1. Editá o agregá preguntas en `data/decks/` y subí `contentVersion` en `data/catalog.json`.
2. Ejecutá `npm run decks:build` y hacé `git push` a `main`.
3. **Vercel** compila automáticamente con Vite (`npm run build` -> `dist/`) y publica la nueva versión en `https://al-hueso.vercel.app`.
4. Todas las **Android APK** descargan automáticamente el nuevo `/decks/manifest.json` desde Vercel cuando detectan internet.

## Checklist de Configuración
- [x] Repositorio GitHub creado y conectado (`soydantelujan-ia/al-hueso`)
- [x] `vite` declarado en `devDependencies` y `vercel.json` configurado (`framework: "vite"`, `outputDirectory: "dist"`)
- [x] `vercel.json` con CORS `*` en `/decks/(.*)` y rewrite SPA seguro
- [x] Despliegue en producción activo (`https://al-hueso.vercel.app`)
- [x] Endpoint `/decks/manifest.json` accesible públicamente
