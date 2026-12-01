# AGENTS.md — Instrucciones y Contexto Vivo del Proyecto

> **Proyecto:** **Al hueso** (*Debate sin vueltas*) — Juego social de debate para mesa / previa (inspirado en *Biri Biri*).
> **Workspace:** `/Users/dante/Juego - Viri Viri - app`
> **Repositorio GitHub:** https://github.com/soydantelujan-ia/al-hueso
> **Última actualización:** 2026-12-01

---

## 1. Propósito y Estado Actual

**Al hueso** cuenta con dos entregables ya implementados compartiendo un único núcleo Vite + React + TypeScript + Tailwind v4:
1. **Versión Webapp + PWA (`dist/`):** Desplegable vía GitHub + Vercel con endpoint público de mazos (`/decks/manifest.json`).
2. **Versión Android APK Offline (`deploy/android-offline/al-hueso-offline.apk`):** Empaquetada con Capacitor 7, con las 134 preguntas y motor de audio Web Audio API embebidos (100% offline), más sincronización automática/manual contra el manifiesto remoto.

---

## 2. Mapa del Repositorio y Archivos Vivos

| Archivo / Carpeta | Propósito |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Reglas operativas para cualquier agente o desarrollador que trabaje en este proyecto. |
| [`TODO.md`](TODO.md) | **Lista viva de tareas.** Todo plan, requerimiento nuevo, bug o hito debe registrarse aquí y marcarse (`[x]`) al completarse. |
| [`README.md`](README.md) | Visión general del proyecto, comandos y guía rápida para actualizar preguntas. |
| [`data/`](data/README.md) | **Base de datos editable de mazos (`catalog.json` + `decks/*.json`)** compilada por `scripts/build-decks.mjs`. |
| [`src/`](src/) | Código fuente React + TypeScript (UI móvil, Audio Engine, Sync Engine, Storage). |
| [`android/`](android/) | Proyecto nativo Capacitor Android (`com.alhueso.app`). |
| [`contexto/`](contexto/) | Documentación original extraída del chat de Gemini (origen, 134 preguntas, UI/UX). |
| [`deploy/webapp/README.md`](deploy/webapp/README.md) | Enlaces y checklist de despliegue para **Webapp (GitHub + Vercel)**. |
| [`deploy/android-offline/README.md`](deploy/android-offline/README.md) | Enlaces, compilación (`./scripts/build-android-apk.sh`) y distribución de la **Android APK Offline**. |

---

## 3. Reglas Obligatorias de Trabajo (Workflow del Agente)

1. **Sincronización estricta con `TODO.md`:**
   - Antes de iniciar una tarea o cuando el usuario pregunte *"¿qué hay pendiente?"*, leer [`TODO.md`](TODO.md).
   - Cada vez que surja una nueva tarea, cambio de alcance, bug o plan aprobado, **agregarlo inmediatamente a `TODO.md`**.
   - Al completar cualquier tarea, **tachar / marcar `[x]`** en `TODO.md` y actualizar la fecha si corresponde.
2. **Fuente de verdad de mazos y preguntas:**
   - Para agregar o editar preguntas oficiales, modificar únicamente los JSON en [`data/decks/`](data/decks/) y actualizar `contentVersion` en [`data/catalog.json`](data/catalog.json). Luego ejecutar `npm run decks:build` (o `npm run build`).
   - Las preguntas originales documentadas también quedan archivadas en [`contexto/02-mazos-y-preguntas.md`](contexto/02-mazos-y-preguntas.md).
3. **Separación de despliegues:**
   - Webapp -> [`deploy/webapp/`](deploy/webapp/)
   - Android APK Offline -> [`deploy/android-offline/`](deploy/android-offline/)
4. **No subir `.apk` al historial de Git:**
   - Mantener `deploy/android-offline/*.apk` en `.gitignore`; distribuir binarios por GitHub Releases (`gh release upload latest-apk ... --clobber`).
