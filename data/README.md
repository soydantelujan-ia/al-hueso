# Base de Datos de Mazos (`data/`)

Esta carpeta es la **fuente de verdad editable** de todas las preguntas y mazos oficiales de **Al hueso**. Tanto la **Webapp en Vercel** como la **Android APK Offline** sincronizan sus cartas desde aquí.

## Cómo agregar preguntas o un mazo nuevo en 3 pasos

1. **Editar o crear el archivo del mazo:**
   - Para sumar cartas a un mazo existente, abrís su JSON en `data/decks/` (por ejemplo `01-clasico.json`) y agregás el texto al final de `"cards"`. Podés poner un objeto `{ "id": "clasico-39", "text": "..." }` o simplemente un string `"Mi nueva pregunta..."` (el compilador le genera un ID único automático).
   - Para crear un mazo nuevo, creás `data/decks/05-nuevo.json` con `{ id, name, description, icon, color, order, cards }`. Colores válidos: `sage`, `terracotta`, `amber`, `coral`, `sky`, `lavender`.
2. **Subir la versión en `data/catalog.json`:**
   - Incrementá `"contentVersion"` (ej. `"1.0.0"` → `"1.1.0"`), actualizá `"updatedAt"` y escribí `"releaseNotes"`.
3. **Compilar y subir a GitHub:**
   - Ejecutá `npm run decks:build` (o directamente `npm run build`, que lo corre automático).
   - Hacé `git add . && git commit -m "Nuevas preguntas" && git push`.
   - **Vercel** publica el nuevo `/decks/manifest.json` al instante y todas las **Android APK** instaladas descargan las preguntas nuevas cuando detectan conexión.
