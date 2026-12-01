# Al hueso — Debate sin vueltas 🦴

Juego social de debate para mesa, juntadas y previas (inspirado en *Biri Biri*), en español rioplatense, con votación simultánea por pulgares (`3, 2, 1... ¡PULGARES YA!`), sorteo de oradores, *Abogado del Diablo*, edición y creación de mazos, y motor de sonido potente vía Web Audio API.

## Entregables
1. **Webapp + PWA (GitHub + Vercel):** React + Vite + TypeScript + Tailwind v4 con soporte offline PWA y endpoint sincronizable `/decks/manifest.json`.
   - Ver detalles y enlaces en [`deploy/webapp/README.md`](deploy/webapp/README.md).
2. **Android APK Offline (`al-hueso-offline.apk`):** Empaquetada con Capacitor 7, con los 4 mazos (**134 cartas**) embebidos para jugar sin internet y sincronización automática contra el repositorio/Vercel cuando hay conexión.
   - Ver descarga e instalación en [`deploy/android-offline/README.md`](deploy/android-offline/README.md).

## Comandos Útiles

```bash
npm run decks:build         # Compila data/decks/*.json -> public/decks/manifest.json y bundledManifest.json
npm run dev                 # Levanta servidor local de desarrollo
npm run test                # Corre tests unitarios (Vitest)
npm run build               # Compila mazos, valida TypeScript y genera dist/
./scripts/build-android-apk.sh  # Compila la Webapp, sincroniza Capacitor y genera la APK
```

## Cómo actualizar preguntas o agregar un mazo nuevo
Ver [`data/README.md`](data/README.md): editás un JSON en `data/decks/`, subís `contentVersion` en `data/catalog.json`, corrés `npm run decks:build` y hacés `git push`. Tanto la Webapp en Vercel como todas las APK instaladas descargan la actualización automáticamente cuando tienen conexión.
