import { Preferences } from '@capacitor/preferences';
import { isNativeApp } from '../config/syncConfig';
import bundledManifestRaw from '../data/bundledManifest.json';
import type { DeckManifest, PersistedAppState } from '../types/game';

const STORAGE_KEY = 'al-hueso:app-state:v1';

export const BUNDLED_MANIFEST = bundledManifestRaw as DeckManifest;

export function createDefaultPersistedState(): PersistedAppState {
  return {
    syncedManifest: null,
    activeDeckIds: BUNDLED_MANIFEST.decks.map((d) => d.id),
    customDecks: [],
    customCards: [],
    cardOverrides: {},
    players: [],
    soundEnabled: true,
    autoCountdownEnabled: false,
    syncMeta: {
      lastSyncAt: null,
      lastCheckedAt: null,
      customSyncUrl: '',
    },
  };
}

function sanitizePersistedState(raw: unknown): PersistedAppState {
  const fallback = createDefaultPersistedState();
  if (!raw || typeof raw !== 'object') return fallback;

  const data = raw as Partial<PersistedAppState>;
  const activeDeckIds =
    Array.isArray(data.activeDeckIds) && data.activeDeckIds.length > 0
      ? data.activeDeckIds.filter((id): id is string => typeof id === 'string')
      : fallback.activeDeckIds;

  return {
    syncedManifest:
      data.syncedManifest &&
      Array.isArray(data.syncedManifest.decks) &&
      Array.isArray(data.syncedManifest.cards)
        ? data.syncedManifest
        : null,
    activeDeckIds: activeDeckIds.length > 0 ? activeDeckIds : fallback.activeDeckIds,
    customDecks: Array.isArray(data.customDecks) ? data.customDecks : [],
    customCards: Array.isArray(data.customCards) ? data.customCards : [],
    cardOverrides:
      data.cardOverrides && typeof data.cardOverrides === 'object' ? data.cardOverrides : {},
    players: Array.isArray(data.players) ? data.players : [],
    soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
    autoCountdownEnabled:
      typeof data.autoCountdownEnabled === 'boolean' ? data.autoCountdownEnabled : false,
    syncMeta: {
      lastSyncAt:
        typeof data.syncMeta?.lastSyncAt === 'string' ? data.syncMeta.lastSyncAt : null,
      lastCheckedAt:
        typeof data.syncMeta?.lastCheckedAt === 'string' ? data.syncMeta.lastCheckedAt : null,
      customSyncUrl:
        typeof data.syncMeta?.customSyncUrl === 'string' ? data.syncMeta.customSyncUrl : '',
    },
  };
}

export function loadLocalStateSync(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPersistedState();
    return sanitizePersistedState(JSON.parse(raw));
  } catch {
    return createDefaultPersistedState();
  }
}

export async function loadNativeFallbackState(): Promise<PersistedAppState | null> {
  if (!isNativeApp()) return null;
  try {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    if (!value) return null;
    return sanitizePersistedState(JSON.parse(value));
  } catch {
    return null;
  }
}

export function saveAppState(state: PersistedAppState): void {
  const serialized = JSON.stringify(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors in restricted webviews
  }

  if (isNativeApp()) {
    void Preferences.set({ key: STORAGE_KEY, value: serialized }).catch(() => {
      // Non-fatal mirror failure
    });
  }
}
