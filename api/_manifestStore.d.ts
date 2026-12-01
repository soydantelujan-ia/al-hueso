import type { Deck, DeckColor, DeckManifest } from '../src/types/game';

export function applyBulkAddCards(
  manifest: DeckManifest,
  options: { deckId: string; lines: string[] | string; releaseNotes?: string },
): { manifest: DeckManifest; addedCount: number; skippedDuplicates: number };

export function applyBulkImportCsv(
  manifest: DeckManifest,
  options: { csvText: string; defaultColor?: DeckColor; releaseNotes?: string },
): {
  manifest: DeckManifest;
  addedCount: number;
  createdDecks: number;
  skippedDuplicates: number;
  invalidRows: number;
};

export function applyCreateDeck(
  manifest: DeckManifest,
  options: {
    name: string;
    description?: string;
    icon?: string;
    color?: DeckColor;
    initialLines?: string;
  },
): { manifest: DeckManifest; deck: Deck; addedCount: number; skippedDuplicates: number };

export function applyEditCard(
  manifest: DeckManifest,
  options: { cardId: string; text: string; deckId: string },
): DeckManifest;

export function applyDeleteCard(
  manifest: DeckManifest,
  options: { cardId: string },
): DeckManifest;
