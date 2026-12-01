import { describe, expect, it } from 'vitest';
import {
  applyBulkAddCards,
  applyBulkImportCsv,
  applyCreateDeck,
  applyDeleteCard,
  applyEditCard,
} from '../../api/_manifestStore.js';
import bundledManifest from '../data/bundledManifest.json';
import type { DeckManifest } from '../types/game';

describe('Admin Manifest Store (Vercel Blob Bulk Operations)', () => {
  it('handles bulk upload of 1,100 questions at once, skipping duplicates and bumping version', () => {
    const base = bundledManifest as DeckManifest;
    const bulkLines = Array.from({ length: 1100 }, (_, i) => `Pregunta masiva de prueba #${i + 1}`);
    const input = [
      '',
      '# comentario ignorado',
      base.cards[0].text,
      ...bulkLines,
      'Pregunta masiva de prueba #1',
    ];

    const result = applyBulkAddCards(base, {
      deckId: 'clasico',
      lines: input,
      releaseNotes: 'Tanda de 1.100 preguntas',
    });

    expect(result.addedCount).toBe(1100);
    expect(result.skippedDuplicates).toBe(2);
    expect(result.manifest.cards).toHaveLength(base.cards.length + 1100);
    expect(result.manifest.contentVersion).toBe('1.1.1');
    expect(result.manifest.contentHash).not.toBe(base.contentHash);

    const uniqueIds = new Set(result.manifest.cards.map((c: { id: string }) => c.id));
    expect(uniqueIds.size).toBe(base.cards.length + 1100);
  });

  it('creates a new category with initial questions in one operation', () => {
    const base = bundledManifest as DeckManifest;
    const result = applyCreateDeck(base, {
      name: 'Fútbol',
      description: 'Debates futboleros',
      icon: '⚽',
      color: 'amber',
      initialLines: 'Messi es mejor que Maradona.\nEl VAR arruinó la emoción del gol.',
    });

    expect(result.deck.id).toBe('futbol');
    expect(result.addedCount).toBe(2);
    expect(result.manifest.decks).toHaveLength(base.decks.length + 1);
    expect(result.manifest.cards).toHaveLength(base.cards.length + 2);
  });

  it('imports CSV with multiple decks and auto-creates missing categories', () => {
    const base = bundledManifest as DeckManifest;
    const csv = [
      'mazo,pregunta',
      'clasico,Mejor arrepentirse de hacer algo que de no intentarlo.',
      'Series y Cine,Ver spoilers antes de ver la película arruina todo aunque digan que no.',
      'Series y Cine,Las segundas partes casi nunca superan a la original.',
    ].join('\n');

    const result = applyBulkImportCsv(base, { csvText: csv });
    expect(result.addedCount).toBe(3);
    expect(result.createdDecks).toBe(1);
    expect(result.manifest.decks.some((d: { id: string }) => d.id === 'series-y-cine')).toBe(true);
    expect(result.manifest.cards).toHaveLength(base.cards.length + 3);
  });

  it('edits and deletes official cards cleanly', () => {
    const base = bundledManifest as DeckManifest;
    const target = base.cards[0];
    const edited = applyEditCard(base, {
      cardId: target.id,
      text: 'Texto oficial corregido',
      deckId: 'amor',
    });
    const updatedCard = edited.cards.find((c: { id: string }) => c.id === target.id);
    expect(updatedCard?.text).toBe('Texto oficial corregido');
    expect(updatedCard?.deckId).toBe('amor');

    const afterDelete = applyDeleteCard(edited, { cardId: target.id });
    expect(afterDelete.cards).toHaveLength(base.cards.length - 1);
  });
});
