# Deploy — Versión 1: Webapp (GitHub + Vercel)

> **Estado:** ✅ Desarrollada, publicada en GitHub y desplegada en Vercel.

## Enlaces Activos
- **Repositorio GitHub:** https://github.com/soydantelujan-ia/al-hueso
- **Preview Temporal en Vercel (60 min desde creación):** https://rushing-opal-r7xqy18.tmp.now
- **Reclamar ese deploy en tu cuenta Vercel (1 clic):** https://vercel.com/claim-deployment?code=6ff61bac-8734-4c40-95d9-4e780dd8f944
- **Importación permanente a Vercel con CI/CD automático desde GitHub (1 clic):**
  https://vercel.com/new/import?s=https://github.com/soydantelujan-ia/al-hueso
- **Endpoint de sincronización de mazos (CORS habilitado en `vercel.json`):**
  - En tu dominio Vercel: `https://<tu-proyecto>.vercel.app/decks/manifest.json`
  - Respaldo automático en GitHub Raw: `https://raw.githubusercontent.com/soydantelujan-ia/al-hueso/main/public/decks/manifest.json`

## Cómo dejar el dominio permanente en Vercel
1. Abrí el enlace de importación permanente arriba (o reclamá el deployment temporal en tu cuenta de Vercel).
2. Vercel detecta automáticamente Vite (`npm run build` -> `dist/`).
3. Cada vez que agregues nuevas preguntas en `data/decks/`, subas `contentVersion` en `data/catalog.json` y hagas `git push`, Vercel actualiza la Webapp y `/decks/manifest.json` al instante.
4. *(Opcional)* Si configurás un dominio fijo en Vercel (ej. `https://al-hueso.vercel.app`), podés definir la variable `VITE_SYNC_MANIFEST_URL=https://al-hueso.vercel.app/decks/manifest.json` o ingresarla en el modal **Sync** dentro de la app.

## Checklist de Configuración
- [x] Repositorio GitHub creado y conectado (`soydantelujan-ia/al-hueso`)
- [x] Build command (`npm run build`) y Output directory (`dist`) configurados
- [x] `vercel.json` con CORS `*` en `/decks/(.*)` y rewrite SPA seguro
- [x] Despliegue en Vercel verificado
- [x] Endpoint `/decks/manifest.json` accesible públicamente
