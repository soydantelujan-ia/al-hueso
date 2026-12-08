# TODO.md — Lista Viva de Tareas y Roadmap

> **Regla:** Este archivo está interconectado con [`AGENTS.md`](AGENTS.md). Toda nueva tarea, decisión o plan se agrega aquí, y se marca `[x]` apenas se completa.
> **Última actualización:** 2026-12-07

---

## Fase 0: Project Init y Recopilación de Contexto
- [x] Leer e investigar el chat compartido de Gemini (`https://share.gemini.google/ojQhuRbH5igC`)
- [x] Extraer mecánicas, diseño visual, audio y las 134 preguntas curadas de los 4 mazos
- [x] Inicializar estructura base del proyecto (`AGENTS.md`, `TODO.md`, `README.md`)
- [x] Crear carpeta `contexto/` con documentación estructurada de origen, preguntas, UI/UX y arquitectura
- [x] Crear carpeta `deploy/` dividida en `webapp/` y `android-offline/`

---

## Fase 1: Planificación Técnica y Base de Datos de Mazos
- [x] Definir stack compartido: **Vite 7 + React 19 + TypeScript + Tailwind CSS v4 + Vitest + Capacitor 7**
- [x] Definir arquitectura de datos por archivos editables (`data/catalog.json` + `data/decks/*.json`) compilados a `public/decks/manifest.json` y `src/data/bundledManifest.json`
- [x] Definir estrategia de sincronización no destructiva (Vercel `/decks/manifest.json` + fallback automático a GitHub Raw)
- [x] Crear `data/catalog.json`, `data/decks/01-clasico.json` (38), `02-amor.json` (32), `03-amigos.json` (32), `04-picante.json` (32) y `data/README.md`
- [x] Crear `scripts/build-decks.mjs` con validación de esquema, IDs determinísticos y `contentHash` SHA-256

---

## Fase 2: Desarrollo Versión 1 — Webapp (GitHub + Vercel)
- [x] Inicializar proyecto Vite + React + TS + Tailwind v4 + Vitest (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`)
- [x] Implementar tipos, paleta cálida artesanal y configuración de URLs de sync (`src/types/`, `src/config/`)
- [x] Implementar capa de persistencia unificada (`localStorage` + `@capacitor/preferences` en nativo)
- [x] Implementar servicio de sincronización inteligente y merge no destructivo (`src/services/deckSync.ts`)
- [x] Implementar motor de audio Web Audio API con `DynamicsCompressorNode` (`src/services/soundEngine.ts`)
- [x] Implementar hook de estado principal (`src/hooks/useGameStore.ts`)
- [x] Implementar Pantalla de Configuración (mazos toggleables, `+ Nueva categoría`, jugadores, agregar/restaurar cartas)
- [x] Implementar Pantalla de Juego (cartas con swipe, `✏️ Editar pregunta`, cuenta regresiva `3-2-1 ¡Pulgares!`, `Quién arranca`, `Abogado del Diablo`, temporizador opcional, puntaje `+1`)
- [x] Agregar botón **Auto** en la barra superior junto a `Sonido ON` para iniciar automáticamente la cuenta regresiva `3-2-1` después de 7 segundos cada vez que se pasa de pregunta
- [x] Implementar modales accesibles con `<dialog>` nativo (`ModalDialog`, `NewCategoryModal`, `EditCardModal`, `SyncModal`, `ConfirmRestoreModal`)
- [x] Generar iconos SVG/PNG, configurar PWA (`manifest.webmanifest`, `sw.js`) y `vercel.json` (CORS en `/decks/*` + SPA fallback)
- [x] Escribir y ejecutar tests unitarios (`src/__tests__/decksAndSync.test.ts` — 4/4 OK), `npm run build` y verificación de preview
- [x] Crear repositorio en GitHub (`soydantelujan-ia/al-hueso`) y desplegar Webapp en Vercel (documentado en `deploy/webapp/README.md`)

---

## Fase 3: Desarrollo Versión 2 — Android App Offline (APK)
- [x] Configurar `capacitor.config.ts` (`com.alhueso.app`, `Al hueso`, `webDir: 'dist'`)
- [x] Agregar plataforma Android (`npx cap add android`) y sincronizar assets + iconos Android (`mipmap-*`)
- [x] Verificar permisos (`INTERNET`, `ACCESS_NETWORK_STATE`) y nombre de app en `AndroidManifest.xml`
- [x] Instalar toolchain Android (OpenJDK 21 + Android SDK 35) y crear script local `scripts/build-android-apk.sh` (más workflow opcional `deploy/android-offline/github-workflow-build-apk.yml`)
- [x] Compilar `deploy/android-offline/al-hueso-offline.apk` (4.0 MB) y verificar integridad (`unzip -t` OK)
- [x] Publicar APK en GitHub Releases (`latest-apk`) y actualizar documentación final (`deploy/android-offline/README.md`, `AGENTS.md`, `README.md`)

---

## Fase 4: Panel Admin `/admin` y Carga Masiva 100% en Vercel (Vercel Blob)
- [x] Crear Vercel Blob Store (`al-hueso-decks`) y variable `ADMIN_PASSWORD` en el proyecto `al-hueso`
- [x] Instalar `@vercel/blob` y crear endpoints `api/decks.js` (público con CORS) y `api/admin/decks.js` (autenticado con `x-admin-password`)
- [x] Apuntar Webapp y Android APK a `/api/decks` (`https://al-hueso.vercel.app/api/decks`) como fuente principal de sincronización
- [x] Implementar UI `/admin` (`src/components/AdminScreen.tsx`) para carga masiva (50–1.100+ preguntas por texto o `.txt`/`.csv`), creación de categorías y edición/borrado
- [x] Probar carga masiva de 1.100 preguntas con Vitest (`src/__tests__/adminManifestStore.test.ts`)
- [x] Desplegar en Vercel, verificar `/api/decks` y `/admin` en vivo y actualizar `al-hueso-offline.apk`
- [x] Sumar 5 categorías nuevas curadas (+80 preguntas inéditas -> 9 mazos y 214 cartas totales, v1.1.0)
- [x] Crear enlace directo de descarga automática de APK (`https://al-hueso.vercel.app/descargar-apk` -> descarga `.apk` sin pasar por GitHub UI)
- [x] Restaurar 100% fielmente el motor de audio original de Gemini Canvas (`SoundFX`: compresor `-16dB`/ratio `10`, multi-oscilador detune, ruido blanco filtrado para cartas y frecuencias exactas)
- [x] Encadenar secuencia automática tras `3-2-1 ¡Pulgares!`: espera 5s → sortea y anuncia quién arranca → espera 3s → inicia automáticamente el cronómetro de debate

---

## Ideas / Backlog Futuro
- [ ] Exportar/importar mazos personalizados entre amigos (JSON o QR/enlace)
- [ ] Nuevas expansiones temáticas subidas en `data/decks/` para sincronización automática
- [ ] Firma con keystore propio (`assembleRelease`) para publicación en Play Store si se desea más adelante
- [x] Sumar expansión temática **Caos Puro** (`data/decks/10-caos-puro.json`, 32 cartas inéditas -> 10 mazos y 246 cartas totales, v1.2.0) y sincronizar en GitHub + Vercel + `/api/decks`
