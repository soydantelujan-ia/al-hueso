# 04 — Arquitectura Objetivo y Estrategia de Sincronización

> **Estado:** Borrador inicial de arquitectura para discutir y aprobar en el **Plan de Desarrollo (Fase 1)**.

---

## Visión de Dos Entregables Compartiendo Un Núcleo

```
                  ┌──────────────────────────────────────┐
                  │         Repo Único en GitHub         │
                  │  (React + TypeScript + Tailwind/Vite)│
                  └──────────────────┬───────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
   ┌───────────────────────────┐           ┌───────────────────────────┐
   │   VERSIÓN 1: WEBAPP       │           │  VERSIÓN 2: ANDROID APK   │
   │   Despliegue en Vercel    │           │  (Capacitor / Offline)    │
   │                           │           │                           │
   │ • App web + PWA           │           │ • Mazos embebidos en APK  │
   │ • Expone /decks/manifest  │◄──Sync───►│ • Juega 100% sin internet │
   │   .json (versionado)      │  (HTTP)   │ • Descarga nuevos mazos / │
   └───────────────────────────┘           │   updates al detectar red │
                                           └───────────────────────────┘
```

---

## 1. Versión 1: Webapp (GitHub + Vercel)
- **Stack recomendado:** Vite + React + TypeScript + Tailwind CSS (o Next.js estático). Vite + React genera un bundle estático ultra rápido, ideal tanto para **Vercel** como para ser empaquetado directamente dentro de **Capacitor** para la APK de Android sin duplicar código.
- **Almacenamiento local:** `localStorage` (o `IndexedDB`) para cartas editadas, categorías personalizadas, jugadores y preferencias de audio.
- **Endpoint de Sincronización de Mazos:**
  - Archivo JSON versionado servido desde Vercel (ej. `https://<tu-app>.vercel.app/decks/manifest.json`), con:
    - `version` (semver o timestamp, ej. `1.0.0`)
    - `decks` (id, nombre, ícono, color, versión)
    - `cards` (id estable, `deckId`, texto)

---

## 2. Versión 2: Android App Offline (APK para compartir)
- **Tecnología recomendada:** **Capacitor** (envuelve exactamente la misma app React/Vite en un proyecto Android nativo compilable a `.apk`).
- **Comportamiento 100% Offline:**
  - Los 4 mazos oficiales (134 cartas) vienen **embebidos dentro del APK**.
  - El sintetizador de audio usa Web Audio API (no requiere archivos de audio externos ni conexión).
  - Se puede instalar en cualquier Android y jugar en modo avión, en el campo o en una previa sin señal.
- **Sincronización Inteligente de Mazos:**
  - Cuando el teléfono tiene internet (al abrir la app o al tocar *"Buscar nuevos mazos"*), consulta `/decks/manifest.json` en Vercel.
  - Si `remote.version > local.version`, descarga las nuevas preguntas o nuevos mazos y los guarda en el almacenamiento local del dispositivo.
  - **Regla de oro de merge:** Nunca sobrescribir cartas editadas por el usuario (`edited: true`) ni mazos/cartas creados localmente (`custom: true`).
