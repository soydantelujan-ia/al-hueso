# TODO.md — Lista Viva de Tareas y Roadmap

> **Regla:** Este archivo está interconectado con [`AGENTS.md`](AGENTS.md). Toda nueva tarea, decisión o plan se agrega aquí, y se marca `[x]` apenas se completa.
> **Última actualización:** 2026-12-01

---

## Fase 0: Project Init y Recopilación de Contexto
- [x] Leer e investigar el chat compartido de Gemini (`https://share.gemini.google/ojQhuRbH5igC`)
- [x] Extraer mecánicas, diseño visual, audio y las 134 preguntas curadas de los 4 mazos
- [x] Inicializar estructura base del proyecto (`AGENTS.md`, `TODO.md`, `README.md`)
- [x] Crear carpeta `contexto/` con documentación estructurada de origen, preguntas, UI/UX y arquitectura
- [x] Crear carpeta `deploy/` dividida en `webapp/` y `android-offline/`

---

## Fase 1: Planificación Técnica y Base de Datos de Mazos
- [x] Definir stack compartido: **Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Vitest + Capacitor**
- [x] Definir arquitectura de datos por archivos editables (`data/catalog.json` + `data/decks/*.json`) compilados a `public/decks/manifest.json` y `src/data/bundledManifest.json`
- [x] Definir estrategia de sincronización no destructiva (Vercel `/decks/manifest.json` + fallback automático a GitHub Raw)
- [ ] Crear `data/catalog.json`, `data/decks/01-clasico.json` (38), `02-amor.json` (32), `03-amigos.json` (32), `04-picante.json` (32) y `data/README.md`
- [ ] Crear `scripts/build-decks.mjs` con validación de esquema, IDs determinísticos y `contentHash` SHA-256

---

## Fase 2: Desarrollo Versión 1 — Webapp (GitHub + Vercel)
- [ ] Inicializar proyecto Vite + React + TS + Tailwind v4 + Vitest (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`)
- [ ] Implementar tipos, paleta cálida artesanal y configuración de URLs de sync (`src/types/`, `src/config/`)
- [ ] Implementar capa de persistencia unificada (`localStorage` + `@capacitor/preferences` en nativo)
- [ ] Implementar servicio de sincronización inteligente y merge no destructivo (`src/services/deckSync.ts`)
- [ ] Implementar motor de audio Web Audio API con `DynamicsCompressorNode` (`src/services/soundEngine.ts`)
- [ ] Implementar hook de estado principal (`src/hooks/useGameStore.ts`)
- [ ] Implementar Pantalla de Configuración (mazos toggleables, `+ Nueva categoría`, jugadores, agregar/restaurar cartas)
- [ ] Implementar Pantalla de Juego (cartas con swipe, `✏️ Editar pregunta`, cuenta regresiva `3-2-1 ¡Pulgares!`, `Quién arranca`, `Abogado del Diablo`, temporizador opcional, puntaje `+1`)
- [ ] Implementar modales accesibles con `<dialog>` nativo (`ModalDialog`, `NewCategoryModal`, `EditCardModal`, `SyncModal`, `ConfirmRestoreModal`)
- [ ] Generar iconos SVG/PNG, configurar PWA (`manifest.webmanifest`, `sw.js`) y `vercel.json` (CORS en `/decks/*` + SPA fallback)
- [ ] Escribir y ejecutar tests unitarios (`src/__tests__/decksAndSync.test.ts`), `npm run build` y verificación de preview
- [ ] Crear repositorio en GitHub (`soydantelujan-ia/al-hueso`) y desplegar Webapp en Vercel (documentar en `deploy/webapp/README.md`)

---

## Fase 3: Desarrollo Versión 2 — Android App Offline (APK)
- [ ] Configurar `capacitor.config.ts` (`com.alhueso.app`, `Al hueso`, `webDir: 'dist'`)
- [ ] Agregar plataforma Android (`npx cap add android`) y sincronizar assets + iconos Android (`mipmap-*`)
- [ ] Verificar permisos (`INTERNET`, `ACCESS_NETWORK_STATE`) y nombre de app en `AndroidManifest.xml`
- [ ] Crear workflow `.github/workflows/build-android-apk.yml` (Java 21 + Gradle `assembleDebug` + Artifacts + Release `latest-apk`)
- [ ] Ejecutar build en GitHub Actions, verificar éxito y descargar `deploy/android-offline/al-hueso-offline.apk`
- [ ] Verificar integridad del archivo `.apk` y actualizar documentación final (`deploy/android-offline/README.md`, `AGENTS.md`, `README.md`)

---

## Ideas / Backlog Futuro
- [ ] Exportar/importar mazos personalizados entre amigos (JSON o QR/enlace)
- [ ] Nuevas expansiones temáticas subidas en `data/decks/` para sincronización automática
- [ ] Firma con keystore propio (`assembleRelease`) para publicación en Play Store si se desea más adelante
