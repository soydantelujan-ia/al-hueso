export type DeckColor = 'sage' | 'terracotta' | 'amber' | 'coral' | 'sky' | 'lavender';

export interface Deck {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: DeckColor;
  order?: number;
  custom?: boolean;
}

export interface Card {
  id: string;
  deckId: string;
  text: string;
  custom?: boolean;
  edited?: boolean;
}

export interface DeckManifest {
  schemaVersion: number;
  contentVersion: string;
  updatedAt: string;
  releaseNotes?: string;
  contentHash: string;
  decks: Deck[];
  cards: Card[];
}

export interface CardOverride {
  text?: string;
  deckId?: string;
}

export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface SyncState {
  lastSyncAt: string | null;
  lastCheckedAt: string | null;
  lastError: string | null;
  customSyncUrl: string;
  status: 'idle' | 'syncing' | 'updated' | 'up_to_date' | 'offline' | 'error';
}

export interface SyncDiff {
  changed: boolean;
  addedDecks: number;
  addedCards: number;
  updatedCards: number;
  previousVersion: string;
  nextVersion: string;
}

export interface PersistedAppState {
  syncedManifest: DeckManifest | null;
  activeDeckIds: string[];
  customDecks: Deck[];
  customCards: Card[];
  cardOverrides: Record<string, CardOverride>;
  players: Player[];
  soundEnabled: boolean;
  autoCountdownEnabled: boolean;
  syncMeta: {
    lastSyncAt: string | null;
    lastCheckedAt: string | null;
    customSyncUrl: string;
  };
}
