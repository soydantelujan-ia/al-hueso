import { Capacitor } from '@capacitor/core';

export const DEFAULT_WEB_MANIFEST_URL = '/decks/manifest.json';
export const DEFAULT_VERCEL_MANIFEST_URL = 'https://al-hueso.vercel.app/decks/manifest.json';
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
 * 2. Variable de entorno VITE_SYNC_MANIFEST_URL
 * 3. Ruta relativa '/decks/manifest.json' (en navegador/PWA) o URL permanente de Vercel (en APK nativa)
 * 4. GitHub Raw del repo oficial (respaldo automático universal)
 */
export function getSyncCandidateUrls(customSyncUrl?: string): string[] {
  const candidates: string[] = [];
  const custom = customSyncUrl?.trim();
  const envUrl = getEnvSyncUrl();

  if (custom) candidates.push(custom);
  if (envUrl) candidates.push(envUrl);
  if (!isNativeApp()) {
    candidates.push(DEFAULT_WEB_MANIFEST_URL);
  } else {
    candidates.push(DEFAULT_VERCEL_MANIFEST_URL);
  }
  candidates.push(FALLBACK_GITHUB_MANIFEST_URL);

  return [...new Set(candidates)];
}
