import { Capacitor } from '@capacitor/core';

export const DEFAULT_WEB_MANIFEST_URL = '/decks/manifest.json';
export const FALLBACK_GITHUB_MANIFEST_URL =
  'https://raw.githubusercontent.com/soydantelujan-ia/al-hueso/main/public/decks/manifest.json';

export function getEnvSyncUrl(): string {
  const raw = import.meta.env.VITE_SYNC_MANIFEST_URL;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Orden de endpoints candidatos para descargar el manifiesto de mazos:
 * 1. URL personalizada del usuario (si la configuró en el modal de Sync)
 * 2. Variable de entorno VITE_SYNC_MANIFEST_URL (útil para apuntar la APK a la URL fija de Vercel)
 * 3. Ruta relativa '/decks/manifest.json' (solo en navegador/PWA)
 * 4. GitHub Raw del repo oficial (respaldo universal para la APK y modo offline recovery)
 */
export function getSyncCandidateUrls(customSyncUrl?: string): string[] {
  const candidates: string[] = [];
  const custom = customSyncUrl?.trim();
  const envUrl = getEnvSyncUrl();

  if (custom) candidates.push(custom);
  if (envUrl) candidates.push(envUrl);
  if (!isNativeApp()) {
    candidates.push(DEFAULT_WEB_MANIFEST_URL);
  }
  candidates.push(FALLBACK_GITHUB_MANIFEST_URL);

  return [...new Set(candidates)];
}
