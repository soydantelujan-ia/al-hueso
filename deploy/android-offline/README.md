# Deploy — Versión 2: Android App Offline (APK)

> **Estado:** ✅ Compilada, verificada (`4.0 MB`) y lista para instalar y compartir.

## Archivos y Enlaces de Descarga
- **Link directo de descarga automática para compartir con amigos (toca y baja el `.apk` directo):**
  https://al-hueso.vercel.app/descargar-apk
- **Archivo APK local (v1.1.0 con 9 mazos y 214 cartas embebidas):**
  `deploy/android-offline/al-hueso-offline.apk` *(excluido del historial Git por `.gitignore`, generado localmente)*
- **Release en GitHub (almacenamiento del binario):**
  https://github.com/soydantelujan-ia/al-hueso/releases/tag/latest-apk

## Cómo funciona Offline + Sincronización
1. **100% Offline para jugar:** Los 4 mazos oficiales (**134 preguntas**) y el sintetizador de audio Web Audio API vienen **embebidos dentro del APK**. Se puede abrir en modo avión o sin señal y jugar completo.
2. **Sincronización automática de nuevos mazos:** Cuando el celular tiene Wi-Fi o datos, al abrir la app (o tocando el botón **Sync 🔄** arriba a la derecha), consulta el manifiesto remoto en Vercel / GitHub Raw y descarga nuevas preguntas o mazos nuevos **sin borrar jamás** las cartas propias o editadas del usuario.

## Cómo instalar en Android
1. Descargar `al-hueso-offline.apk` en el teléfono Android (desde GitHub Releases o enviado por WhatsApp).
2. Tocar el archivo y habilitar *"Permitir desde esta fuente"* / *"Instalar aplicaciones desconocidas"* si Android lo solicita.
3. Abrir **Al hueso** (`🦴`).

## Cómo recompilar una nueva APK en el futuro
Si actualizás la interfaz o querés generar una APK nueva con mazos pre-embebidos actualizados:
```bash
./scripts/build-android-apk.sh
```
*(Opcional: si algún día habilitás el permiso `workflow` en GitHub CLI con `gh auth refresh -s workflow`, podés mover `deploy/android-offline/github-workflow-build-apk.yml` a `.github/workflows/build-android-apk.yml` para compilar automáticamente en la nube en cada `push`).*

## Checklist
- [x] `capacitor.config.ts` configurado (`com.alhueso.app`, `Al hueso`)
- [x] Íconos adaptativos Android (`mipmap-*`) y permisos (`INTERNET`, `ACCESS_NETWORK_STATE`)
- [x] Mazos base (134 cartas) embebidos en el bundle offline
- [x] Sincronización HTTP no destructiva integrada
- [x] APK compilada y verificada (`al-hueso-offline.apk`, `unzip -t` sin errores)
- [x] Publicada en GitHub Releases (`latest-apk`)
