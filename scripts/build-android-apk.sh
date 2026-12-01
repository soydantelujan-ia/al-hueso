#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Detect JAVA_HOME (prefer Homebrew openjdk@21)
if [ -z "${JAVA_HOME:-}" ] || [ ! -x "${JAVA_HOME}/bin/java" ]; then
  if command -v brew >/dev/null 2>&1 && brew --prefix openjdk@21 >/dev/null 2>&1; then
    export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"
  elif [ -d "/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home" ]; then
    export JAVA_HOME="/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
  elif [ -d "/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home" ]; then
    export JAVA_HOME="/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
  fi
fi

if [ -z "${JAVA_HOME:-}" ] || [ ! -x "${JAVA_HOME}/bin/java" ]; then
  echo "Error: No se encontró Java 21. Instalá con: brew install openjdk@21" >&2
  exit 1
fi
export PATH="${JAVA_HOME}/bin:${PATH}"

# Detect ANDROID_HOME
if [ -z "${ANDROID_HOME:-}" ]; then
  if [ -d "${HOME}/Library/Android/sdk" ]; then
    export ANDROID_HOME="${HOME}/Library/Android/sdk"
  elif [ -d "/opt/homebrew/share/android-commandlinetools" ]; then
    export ANDROID_HOME="/opt/homebrew/share/android-commandlinetools"
  fi
fi
export ANDROID_SDK_ROOT="${ANDROID_HOME}"

if [ ! -d "${ANDROID_HOME}/platforms/android-35" ]; then
  echo "Error: Falta Android SDK platform 35 en ${ANDROID_HOME}." >&2
  exit 1
fi

echo "==> JAVA_HOME=${JAVA_HOME}"
echo "==> ANDROID_HOME=${ANDROID_HOME}"

npm run build
npx cap sync android
npm run icons:build

cd android
chmod +x gradlew
./gradlew assembleDebug --no-daemon

cd "$ROOT_DIR"
mkdir -p deploy/android-offline
cp android/app/build/outputs/apk/debug/app-debug.apk deploy/android-offline/al-hueso-offline.apk

echo "==> APK generada exitosamente:"
ls -lh deploy/android-offline/al-hueso-offline.apk
