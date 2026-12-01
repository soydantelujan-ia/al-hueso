# Deploy — Versión 2: Android App Offline (APK)

> **Estado:** Pendiente de desarrollo y empaquetado (ver [`TODO.md`](../../TODO.md) — Fase 3).

## Objetivo
Generar un archivo `.apk` instalable en Android para compartir con amigos por WhatsApp/Drive, capaz de funcionar **100% sin internet**, pero con capacidad de sincronizar nuevos mazos y preguntas desde la Webapp en Vercel cuando el dispositivo tenga conexión.

## Requisitos Previos (A preparar en Fase 3)
- Node.js + npm
- Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`)
- Android Studio / Android SDK + JDK 17+ (para compilar el `.apk` en macOS)

## Checklist de Compilación y Distribución (A completar en Fase 3)
- [ ] `npx cap add android` configurado con App ID y nombre `"Al hueso"`
- [ ] Ícono adaptativo (`🦴`) y Splash Screen configurados
- [ ] Mazos base (134 cartas) empaquetados dentro del bundle offline
- [ ] Sincronización HTTP contra URL de producción en Vercel probada
- [ ] APK generada (`app-release.apk` / `app-debug.apk`) guardada/documentada aquí para distribución
- [ ] Verificación en dispositivo físico en Modo Avión (offline) y con Wi-Fi (sync)
