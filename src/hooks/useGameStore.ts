import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchAndSyncManifest,
  getBaseManifest,
  resolveEffectiveCatalog,
} from '../services/deckSync';
import { soundEngine } from '../services/soundEngine';
import {
  createDefaultPersistedState,
  loadLocalStateSync,
  loadNativeFallbackState,
  saveAppState,
} from '../services/storage';
import type {
  Card,
  Deck,
  DeckColor,
  PersistedAppState,
  Player,
  SyncDiff,
  SyncState,
} from '../types/game';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface GameNotice {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export function useGameStore() {
  const [persisted, setPersisted] = useState<PersistedAppState>(() => loadLocalStateSync());
  const [screen, setScreen] = useState<'setup' | 'game'>('setup');
  const [sessionCardIds, setSessionCardIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [roundNonce, setRoundNonce] = useState(0);
  const [notice, setNotice] = useState<GameNotice | null>(null);
  const [lastSyncDiff, setLastSyncDiff] = useState<SyncDiff | null>(null);

  const [syncState, setSyncState] = useState<SyncState>(() => ({
    lastSyncAt: persisted.syncMeta.lastSyncAt,
    lastCheckedAt: persisted.syncMeta.lastCheckedAt,
    lastError: null,
    customSyncUrl: persisted.syncMeta.customSyncUrl,
    status: typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'idle',
  }));

  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((text: string, tone: GameNotice['tone'] = 'info') => {
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice({ id: Date.now(), text, tone });
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 4000);
  }, []);

  // Hydrate native Capacitor Preferences if localStorage was wiped on Android
  useEffect(() => {
    void loadNativeFallbackState().then((nativeState) => {
      if (nativeState && !window.localStorage.getItem('al-hueso:app-state:v1')) {
        setPersisted(nativeState);
      }
    });
  }, []);

  // Persist changes and keep SoundEngine in sync
  useEffect(() => {
    saveAppState(persisted);
    soundEngine.setEnabled(persisted.soundEnabled);
  }, [persisted]);

  // Global first-interaction audio unlock for mobile browsers/WebViews
  useEffect(() => {
    const handleUnlock = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', handleUnlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', handleUnlock);
  }, []);

  const catalog = useMemo(() => resolveEffectiveCatalog(persisted), [persisted]);

  const deckCardCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const deck of catalog.decks) counts[deck.id] = 0;
    for (const card of catalog.cards) {
      counts[card.deckId] = (counts[card.deckId] ?? 0) + 1;
    }
    return counts;
  }, [catalog]);

  const validActiveDeckIds = useMemo(() => {
    const existingIds = new Set(catalog.decks.map((d) => d.id));
    const filtered = persisted.activeDeckIds.filter((id) => existingIds.has(id));
    if (filtered.length > 0) return filtered;
    return catalog.decks[0] ? [catalog.decks[0].id] : [];
  }, [catalog.decks, persisted.activeDeckIds]);

  const activePoolCards = useMemo(() => {
    const activeSet = new Set(validActiveDeckIds);
    return catalog.cards.filter((c) => activeSet.has(c.deckId));
  }, [catalog.cards, validActiveDeckIds]);

  const cardsById = useMemo(
    () => new Map<string, Card>(catalog.cards.map((c) => [c.id, c])),
    [catalog.cards],
  );

  const decksById = useMemo(
    () => new Map<string, Deck>(catalog.decks.map((d) => [d.id, d])),
    [catalog.decks],
  );

  const sessionCards = useMemo(
    () => sessionCardIds.map((id) => cardsById.get(id)).filter((c): c is Card => Boolean(c)),
    [sessionCardIds, cardsById],
  );

  const currentCard = sessionCards[currentIndex] ?? null;

  const toggleDeck = useCallback(
    (deckId: string) => {
      soundEngine.playTap();
      setPersisted((prev) => {
        const current = prev.activeDeckIds;
        const isActive = current.includes(deckId);
        if (isActive && current.length <= 1) {
          showNotice('Tiene que quedar al menos 1 mazo activo para jugar.', 'warning');
          return prev;
        }
        const nextIds = isActive ? current.filter((id) => id !== deckId) : [...current, deckId];
        return { ...prev, activeDeckIds: nextIds };
      });
    },
    [showNotice],
  );

  const startGame = useCallback(() => {
    if (activePoolCards.length === 0) {
      showNotice('Los mazos seleccionados no tienen cartas todavía.', 'warning');
      return;
    }
    soundEngine.playShuffle();
    const shuffled = shuffleArray(activePoolCards).map((c) => c.id);
    setSessionCardIds(shuffled);
    setCurrentIndex(0);
    setRoundNonce((n) => n + 1);
    setScreen('game');
  }, [activePoolCards, showNotice]);

  const backToSetup = useCallback(() => {
    soundEngine.playTap();
    setScreen('setup');
  }, []);

  const shuffleSession = useCallback(() => {
    if (activePoolCards.length === 0) return;
    soundEngine.playShuffle();
    const shuffled = shuffleArray(activePoolCards).map((c) => c.id);
    setSessionCardIds(shuffled);
    setCurrentIndex(0);
    setRoundNonce((n) => n + 1);
    showNotice('Mazo mezclado de nuevo.', 'info');
  }, [activePoolCards, showNotice]);

  const nextCard = useCallback(() => {
    if (sessionCards.length === 0) return;
    soundEngine.playCardFlip();
    setCurrentIndex((idx) => (idx + 1) % sessionCards.length);
    setRoundNonce((n) => n + 1);
  }, [sessionCards.length]);

  const prevCard = useCallback(() => {
    if (sessionCards.length === 0) return;
    soundEngine.playCardFlip();
    setCurrentIndex((idx) => (idx - 1 + sessionCards.length) % sessionCards.length);
    setRoundNonce((n) => n + 1);
  }, [sessionCards.length]);

  const toggleSound = useCallback(() => {
    setPersisted((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playPoint();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const toggleAutoCountdown = useCallback(() => {
    soundEngine.playTap();
    setPersisted((prev) => {
      const next = !prev.autoCountdownEnabled;
      showNotice(
        next
          ? 'Modo Auto activado: 3-2-1 automático a los 7s.'
          : 'Modo Auto desactivado.',
        next ? 'success' : 'info',
      );
      return { ...prev, autoCountdownEnabled: next };
    });
  }, [showNotice]);

  const addCustomDeck = useCallback(
    (name: string, icon: string, color: DeckColor) => {
      const clean = name.trim();
      if (!clean) return;
      const newDeck: Deck = {
        id: makeId('custom-deck'),
        name: clean,
        icon,
        color,
        custom: true,
      };
      soundEngine.playPoint();
      setPersisted((prev) => ({
        ...prev,
        customDecks: [...prev.customDecks, newDeck],
        activeDeckIds: [...prev.activeDeckIds, newDeck.id],
      }));
      showNotice(`Mazo "${clean}" creado y activado.`, 'success');
    },
    [showNotice],
  );

  const addCustomCard = useCallback(
    (text: string, deckId: string) => {
      const clean = text.trim();
      if (!clean) return;
      const newCard: Card = {
        id: makeId('custom-card'),
        deckId,
        text: clean,
        custom: true,
      };
      soundEngine.playPoint();
      setPersisted((prev) => ({
        ...prev,
        customCards: [...prev.customCards, newCard],
      }));
      setSessionCardIds((prev) => (prev.length > 0 ? [...prev, newCard.id] : prev));
      showNotice('Pregunta agregada al mazo.', 'success');
    },
    [showNotice],
  );

  const editCard = useCallback(
    (cardId: string, newText: string, newDeckId: string) => {
      const clean = newText.trim();
      if (!clean) return;
      soundEngine.playTap();
      setPersisted((prev) => ({
        ...prev,
        cardOverrides: {
          ...prev.cardOverrides,
          [cardId]: { text: clean, deckId: newDeckId },
        },
      }));
      showNotice('Carta actualizada y guardada.', 'success');
    },
    [showNotice],
  );

  const restoreOriginalCards = useCallback(() => {
    soundEngine.playShuffle();
    setPersisted((prev) => {
      const baseIds = getBaseManifest(prev).decks.map((d) => d.id);
      return {
        ...prev,
        customDecks: [],
        customCards: [],
        cardOverrides: {},
        activeDeckIds: baseIds,
      };
    });
    setScreen('setup');
    setSessionCardIds([]);
    setCurrentIndex(0);
    showNotice('Se restauraron las 134+ cartas originales.', 'info');
  }, [showNotice]);

  const addPlayer = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      if (persisted.players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
        showNotice('Ese nombre ya está en la mesa.', 'warning');
        return;
      }
      soundEngine.playTap();
      const player: Player = { id: makeId('player'), name: clean, score: 0 };
      setPersisted((prev) => ({ ...prev, players: [...prev.players, player] }));
    },
    [persisted.players, showNotice],
  );

  const removePlayer = useCallback((playerId: string) => {
    soundEngine.playTap();
    setPersisted((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== playerId),
    }));
  }, []);

  const addPointToPlayer = useCallback((playerId: string) => {
    soundEngine.playPoint();
    setPersisted((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, score: p.score + 1 } : p,
      ),
    }));
  }, []);

  const resetScores = useCallback(() => {
    soundEngine.playTap();
    setPersisted((prev) => ({
      ...prev,
      players: prev.players.map((p) => ({ ...p, score: 0 })),
    }));
  }, []);

  const setCustomSyncUrl = useCallback((url: string) => {
    setPersisted((prev) => ({
      ...prev,
      syncMeta: { ...prev.syncMeta, customSyncUrl: url.trim() },
    }));
    setSyncState((prev) => ({ ...prev, customSyncUrl: url.trim() }));
  }, []);

  const runSync = useCallback(
    async (silent = false) => {
      const currentBase = getBaseManifest(persisted);
      setSyncState((prev) => ({ ...prev, status: 'syncing', lastError: null }));

      const outcome = await fetchAndSyncManifest(currentBase, persisted.syncMeta.customSyncUrl);
      const nowIso = new Date().toISOString();

      if (!outcome.ok || !outcome.manifest || !outcome.diff) {
        setPersisted((prev) => ({
          ...prev,
          syncMeta: { ...prev.syncMeta, lastCheckedAt: nowIso },
        }));
        setSyncState((prev) => ({
          ...prev,
          lastCheckedAt: nowIso,
          lastError: outcome.error ?? 'Error al sincronizar.',
          status: outcome.offline ? 'offline' : 'error',
        }));
        if (!silent) {
          showNotice(outcome.error ?? 'No se pudo sincronizar.', 'warning');
        }
        return outcome;
      }

      setLastSyncDiff(outcome.diff);

      if (outcome.diff.changed) {
        setPersisted((prev) => {
          const prevBaseDeckIds = new Set(getBaseManifest(prev).decks.map((d) => d.id));
          const brandNewDeckIds = outcome.manifest!.decks
            .filter((d) => !prevBaseDeckIds.has(d.id))
            .map((d) => d.id);

          return {
            ...prev,
            syncedManifest: outcome.manifest!,
            activeDeckIds: [...new Set([...prev.activeDeckIds, ...brandNewDeckIds])],
            syncMeta: {
              ...prev.syncMeta,
              lastSyncAt: nowIso,
              lastCheckedAt: nowIso,
            },
          };
        });
        setSyncState((prev) => ({
          ...prev,
          lastSyncAt: nowIso,
          lastCheckedAt: nowIso,
          lastError: null,
          status: 'updated',
        }));
        soundEngine.playPoint();
        showNotice(
          `Mazos actualizados (v${outcome.manifest.contentVersion}): +${outcome.diff.addedCards} cartas, +${outcome.diff.addedDecks} mazos.`,
          'success',
        );
      } else {
        setPersisted((prev) => ({
          ...prev,
          syncMeta: { ...prev.syncMeta, lastCheckedAt: nowIso },
        }));
        setSyncState((prev) => ({
          ...prev,
          lastCheckedAt: nowIso,
          lastError: null,
          status: 'up_to_date',
        }));
        if (!silent) {
          showNotice(`Ya tenés la última versión (v${outcome.manifest.contentVersion}).`, 'info');
        }
      }

      return outcome;
    },
    [persisted, showNotice],
  );

  // Auto-sync silencioso al abrir si hay conexión y pasaron > 10 minutos
  const autoSyncedRef = useRef(false);
  useEffect(() => {
    if (autoSyncedRef.current) return;
    autoSyncedRef.current = true;
    const lastChecked = persisted.syncMeta.lastCheckedAt
      ? Date.parse(persisted.syncMeta.lastCheckedAt)
      : 0;
    const tenMinutes = 10 * 60 * 1000;
    if (!Number.isFinite(lastChecked) || Date.now() - lastChecked > tenMinutes) {
      void runSync(true);
    }
  }, [persisted.syncMeta.lastCheckedAt, runSync]);

  // Listen to online/offline transitions
  useEffect(() => {
    const onOffline = () => setSyncState((prev) => ({ ...prev, status: 'offline' }));
    const onOnline = () => {
      setSyncState((prev) => ({ ...prev, status: 'idle' }));
      void runSync(true);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [runSync]);

  const customizationCount =
    persisted.customDecks.length +
    persisted.customCards.length +
    Object.keys(persisted.cardOverrides).length;

  return {
    screen,
    catalog,
    deckCardCounts,
    activeDeckIds: validActiveDeckIds,
    activePoolCards,
    sessionCards,
    currentCard,
    currentIndex,
    roundNonce,
    decksById,
    players: persisted.players,
    soundEnabled: persisted.soundEnabled,
    autoCountdownEnabled: persisted.autoCountdownEnabled,
    syncState,
    lastSyncDiff,
    customizationCount,
    notice,
    toggleDeck,
    startGame,
    backToSetup,
    shuffleSession,
    nextCard,
    prevCard,
    toggleSound,
    toggleAutoCountdown,
    addCustomDeck,
    addCustomCard,
    editCard,
    restoreOriginalCards,
    addPlayer,
    removePlayer,
    addPointToPlayer,
    resetScores,
    setCustomSyncUrl,
    runSync,
    resetAll: () => setPersisted(createDefaultPersistedState()),
  };
}
