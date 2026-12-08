import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import bundledManifest from '../data/bundledManifest.json';
import {
  computeSyncDiff,
  resolveEffectiveCatalog,
  validateManifest,
} from '../services/deckSync';
import type { DeckManifest } from '../types/game';

describe('Deck Manifest & Sync Engine', () => {
  it('bundles all 10 official decks and exactly 246 unique cards', () => {
    const manifest = bundledManifest as DeckManifest;
    expect(manifest.decks).toHaveLength(10);
    expect(manifest.cards).toHaveLength(246);

    const counts = manifest.cards.reduce<Record<string, number>>((acc, c) => {
      acc[c.deckId] = (acc[c.deckId] ?? 0) + 1;
      return acc;
    }, {});

    expect(counts).toEqual({
      clasico: 38,
      amor: 32,
      amigos: 32,
      picante: 32,
      'laburo-y-plata': 16,
      'culturas-y-viajes': 16,
      'era-digital': 16,
      'familia-y-adultez': 16,
      'dilemas-morales': 16,
      'caos-puro': 32,
    });

    const uniqueIds = new Set(manifest.cards.map((c) => c.id));
    expect(uniqueIds.size).toBe(246);
  });

  it('keeps public/decks/manifest.json synchronized with src/data/bundledManifest.json', () => {
    const publicPath = path.resolve(process.cwd(), 'public/decks/manifest.json');
    const publicJson = JSON.parse(readFileSync(publicPath, 'utf8')) as unknown;
    const validated = validateManifest(publicJson);

    expect(validated).not.toBeNull();
    expect(validated?.contentHash).toBe((bundledManifest as DeckManifest).contentHash);
    expect(validated?.cards).toHaveLength(246);
  });

  it('preserves user custom decks, custom cards, and inline edits across remote sync updates', () => {
    const initial = bundledManifest as DeckManifest;
    const updatedRemote: DeckManifest = {
      ...initial,
      contentVersion: '1.2.0',
      contentHash: 'newhash12345',
      decks: [
        ...initial.decks,
        { id: 'trabajo-extra', name: 'Expansión Extra', icon: '🎯', color: 'amber', order: 10 },
      ],
      cards: [
        ...initial.cards,
        {
          id: 'trabajo-extra-01',
          deckId: 'trabajo-extra',
          text: 'Trabajar cuatro días por semana debería ser ley.',
        },
      ],
    };

    const resolved = resolveEffectiveCatalog({
      syncedManifest: updatedRemote,
      customDecks: [{ id: 'mi-mazo', name: 'Mi Mazo', icon: '🎯', color: 'lavender', custom: true }],
      customCards: [{ id: 'mi-carta-1', deckId: 'mi-mazo', text: 'Pregunta propia', custom: true }],
      cardOverrides: {
        'clasico-01': { text: 'Texto editado por el usuario', deckId: 'mi-mazo' },
      },
    });

    expect(resolved.decks.map((d) => d.id)).toContain('trabajo-extra');
    expect(resolved.decks.map((d) => d.id)).toContain('mi-mazo');
    expect(resolved.cards).toHaveLength(initial.cards.length + 2);

    const editedCard = resolved.cards.find((c) => c.id === 'clasico-01');
    expect(editedCard?.text).toBe('Texto editado por el usuario');
    expect(editedCard?.deckId).toBe('mi-mazo');
    expect(editedCard?.edited).toBe(true);
  });

  it('computes accurate diff when remote manifest adds decks and cards', () => {
    const prev = bundledManifest as DeckManifest;
    const next: DeckManifest = {
      ...prev,
      contentVersion: '1.2.0',
      contentHash: 'changedhash01',
      decks: [
        ...prev.decks,
        { id: 'viajes-extra', name: 'Viajes Extra', icon: '✈️', color: 'sky', order: 10 },
      ],
      cards: [
        ...prev.cards.map((c, idx) =>
          idx === 0 ? { ...c, text: `${c.text} (corregida)` } : c,
        ),
        { id: 'viajes-extra-01', deckId: 'viajes-extra', text: 'Viajar sin itinerario es mejor.' },
      ],
    };

    const diff = computeSyncDiff(prev, next);
    expect(diff.changed).toBe(true);
    expect(diff.addedDecks).toBe(1);
    expect(diff.addedCards).toBe(1);
    expect(diff.updatedCards).toBe(1);
  });
});
