import { getSyncCandidateUrls } from '../config/syncConfig';
import type { Card, Deck, DeckManifest, PersistedAppState, SyncDiff } from '../types/game';
import { BUNDLED_MANIFEST } from './storage';

const VALID_COLORS = new Set(['sage', 'terracotta', 'amber', 'coral', 'sky', 'lavender']);

export function validateManifest(raw: unknown): DeckManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<DeckManifest>;

  if (
    typeof candidate.schemaVersion !== 'number' ||
    typeof candidate.contentVersion !== 'string' ||
    !Array.isArray(candidate.decks) ||
    !Array.isArray(candidate.cards)
  ) {
    return null;
  }

  const deckIds = new Set<string>();
  const decks: Deck[] = [];

  for (const d of candidate.decks) {
    if (!d || typeof d.id !== 'string' || typeof d.name !== 'string' || typeof d.icon !== 'string') {
      return null;
    }
    if (deckIds.has(d.id)) return null;
    deckIds.add(d.id);
    decks.push({
      id: d.id,
      name: d.name.trim(),
      description: typeof d.description === 'string' ? d.description.trim() : '',
      icon: d.icon,
      color: VALID_COLORS.has(d.color) ? d.color : 'sage',
      order: typeof d.order === 'number' ? d.order : decks.length + 1,
    });
  }

  const cardIds = new Set<string>();
  const cards: Card[] = [];

  for (const c of candidate.cards) {
    if (!c || typeof c.id !== 'string' || typeof c.deckId !== 'string' || typeof c.text !== 'string') {
      return null;
    }
    if (!c.text.trim() || cardIds.has(c.id) || !deckIds.has(c.deckId)) return null;
    cardIds.add(c.id);
    cards.push({
      id: c.id,
      deckId: c.deckId,
      text: c.text.trim(),
    });
  }

  return {
    schemaVersion: candidate.schemaVersion,
    contentVersion: candidate.contentVersion,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : '',
    releaseNotes: typeof candidate.releaseNotes === 'string' ? candidate.releaseNotes : '',
    contentHash: typeof candidate.contentHash === 'string' ? candidate.contentHash : '',
    decks,
    cards,
  };
}

export function getBaseManifest(state: Pick<PersistedAppState, 'syncedManifest'>): DeckManifest {
  return state.syncedManifest ?? BUNDLED_MANIFEST;
}

/**
 * Combina el catálogo oficial (sincronizado o embebido) con los mazos propios,
 * cartas nuevas del usuario y ediciones inline sin perder nunca personalizaciones.
 */
export function resolveEffectiveCatalog(
  state: Pick<PersistedAppState, 'syncedManifest' | 'customDecks' | 'customCards' | 'cardOverrides'>,
): { baseManifest: DeckManifest; decks: Deck[]; cards: Card[] } {
  const baseManifest = getBaseManifest(state);

  const officialDecks: Deck[] = baseManifest.decks.map((d) => ({ ...d, custom: false }));
  const customDecks: Deck[] = state.customDecks.map((d) => ({ ...d, custom: true }));
  const allDecks = [...officialDecks, ...customDecks];
  const validDeckIds = new Set(allDecks.map((d) => d.id));

  const applyOverride = (card: Card, isCustom: boolean): Card => {
    const override = state.cardOverrides[card.id];
    const nextDeckId =
      override?.deckId && validDeckIds.has(override.deckId) ? override.deckId : card.deckId;
    const nextText = override?.text?.trim() ? override.text.trim() : card.text;

    return {
      id: card.id,
      deckId: nextDeckId,
      text: nextText,
      custom: isCustom,
      edited: Boolean(override && (override.text || override.deckId)),
    };
  };

  const mergedCards: Card[] = [
    ...baseManifest.cards.map((c) => applyOverride(c, false)),
    ...state.customCards
      .filter((c) => validDeckIds.has(c.deckId))
      .map((c) => applyOverride(c, true)),
  ];

  return {
    baseManifest,
    decks: allDecks,
    cards: mergedCards,
  };
}

export function computeSyncDiff(prev: DeckManifest, next: DeckManifest): SyncDiff {
  const prevDeckIds = new Set(prev.decks.map((d) => d.id));
  const prevCardsMap = new Map(prev.cards.map((c) => [c.id, c]));

  const addedDecks = next.decks.filter((d) => !prevDeckIds.has(d.id)).length;
  let addedCards = 0;
  let updatedCards = 0;

  for (const card of next.cards) {
    const existing = prevCardsMap.get(card.id);
    if (!existing) {
      addedCards += 1;
    } else if (existing.text !== card.text || existing.deckId !== card.deckId) {
      updatedCards += 1;
    }
  }

  const hashChanged =
    Boolean(prev.contentHash && next.contentHash) && prev.contentHash !== next.contentHash;
  const changed =
    hashChanged ||
    prev.contentVersion !== next.contentVersion ||
    addedDecks > 0 ||
    addedCards > 0 ||
    updatedCards > 0;

  return {
    changed,
    addedDecks,
    addedCards,
    updatedCards,
    previousVersion: prev.contentVersion,
    nextVersion: next.contentVersion,
  };
}

export interface FetchSyncOutcome {
  ok: boolean;
  offline: boolean;
  manifest?: DeckManifest;
  diff?: SyncDiff;
  sourceUrl?: string;
  error?: string;
}

export async function fetchAndSyncManifest(
  currentBase: DeckManifest,
  customSyncUrl?: string,
): Promise<FetchSyncOutcome> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      offline: true,
      error: 'Estás sin conexión. Podés seguir jugando con tus mazos guardados.',
    };
  }

  const candidates = getSyncCandidateUrls(customSyncUrl);
  let lastError = 'No se pudo conectar con el servidor de mazos.';

  for (const url of candidates) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (!response.ok) {
        lastError = `El servidor respondió HTTP ${response.status}.`;
        continue;
      }

      const raw = (await response.json()) as unknown;
      const valid = validateManifest(raw);
      if (!valid) {
        lastError = 'El archivo de mazos remoto tiene un formato inválido.';
        continue;
      }

      const diff = computeSyncDiff(currentBase, valid);
      return {
        ok: true,
        offline: false,
        manifest: valid,
        diff,
        sourceUrl: url,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        lastError = 'Tiempo de espera agotado al buscar actualizaciones.';
      } else {
        lastError = 'No hubo respuesta del servidor de mazos.';
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    ok: false,
    offline: false,
    error: lastError,
  };
}
