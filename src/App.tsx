import { useEffect, useState } from 'react';
import { AdminScreen } from './components/AdminScreen';
import { ConfirmRestoreModal } from './components/ConfirmRestoreModal';
import { EditCardModal } from './components/EditCardModal';
import { GameScreen } from './components/GameScreen';
import { Header } from './components/Header';
import { NewCategoryModal } from './components/NewCategoryModal';
import { SetupScreen } from './components/SetupScreen';
import { SyncModal } from './components/SyncModal';
import { useGameStore } from './hooks/useGameStore';
import type { Card } from './types/game';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export function App() {
  const store = useGameStore();
  const [adminMode, setAdminMode] = useState<boolean>(() => isAdminRoute());
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);

  useEffect(() => {
    const onPopState = () => setAdminMode(isAdminRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (adminMode) {
    return (
      <AdminScreen
        onBackToGame={() => {
          window.history.pushState({}, '', '/');
          setAdminMode(false);
          void store.runSync(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-[#FAF3E8] text-[#2C2621]">
      <Header
        activeCardCount={store.activePoolCards.length}
        soundEnabled={store.soundEnabled}
        autoCountdownEnabled={store.autoCountdownEnabled}
        syncState={store.syncState}
        onToggleSound={store.toggleSound}
        onToggleAutoCountdown={store.toggleAutoCountdown}
        onOpenSync={() => setSyncOpen(true)}
      />

      {store.notice && (
        <div className="fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none flex justify-center">
          <div
            role="status"
            aria-live="polite"
            className={`px-4 py-2.5 rounded-2xl shadow-lg text-xs sm:text-sm font-extrabold border animate-pop ${
              store.notice.tone === 'success'
                ? 'bg-[#284730] text-white border-[#5F8D6B]'
                : store.notice.tone === 'warning'
                  ? 'bg-[#8C3D26] text-white border-[#C86D51]'
                  : 'bg-[#2C2621] text-white border-[#4A4139]'
            }`}
          >
            {store.notice.text}
          </div>
        </div>
      )}

      {store.screen === 'setup' ? (
        <SetupScreen
          decks={store.catalog.decks}
          deckCardCounts={store.deckCardCounts}
          activeDeckIds={store.activeDeckIds}
          activePoolCount={store.activePoolCards.length}
          players={store.players}
          customizationCount={store.customizationCount}
          contentVersion={store.catalog.baseManifest.contentVersion}
          onToggleDeck={store.toggleDeck}
          onStartGame={store.startGame}
          onOpenNewCategory={() => setNewCategoryOpen(true)}
          onAddPlayer={store.addPlayer}
          onRemovePlayer={store.removePlayer}
          onResetScores={store.resetScores}
          onAddCustomCard={store.addCustomCard}
          onOpenConfirmRestore={() => setRestoreOpen(true)}
        />
      ) : (
        <GameScreen
          currentCard={store.currentCard}
          currentDeck={
            store.currentCard ? store.decksById.get(store.currentCard.deckId) : undefined
          }
          currentIndex={store.currentIndex}
          totalCards={store.sessionCards.length}
          roundNonce={store.roundNonce}
          autoCountdownEnabled={store.autoCountdownEnabled}
          isPaused={Boolean(editingCard) || syncOpen}
          players={store.players}
          onBackToSetup={store.backToSetup}
          onShuffle={store.shuffleSession}
          onPrev={store.prevCard}
          onNext={store.nextCard}
          onEditCard={(card) => setEditingCard(card)}
          onAddPoint={store.addPointToPlayer}
        />
      )}

      <NewCategoryModal
        open={newCategoryOpen}
        onClose={() => setNewCategoryOpen(false)}
        onSave={store.addCustomDeck}
      />

      <EditCardModal
        card={editingCard}
        decks={store.catalog.decks}
        onClose={() => setEditingCard(null)}
        onSave={store.editCard}
      />

      <SyncModal
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        manifest={store.catalog.baseManifest}
        syncState={store.syncState}
        lastSyncDiff={store.lastSyncDiff}
        onSyncNow={() => store.runSync(false)}
        onSaveCustomUrl={store.setCustomSyncUrl}
      />

      <ConfirmRestoreModal
        open={restoreOpen}
        onClose={() => setRestoreOpen(false)}
        onConfirm={store.restoreOriginalCards}
      />
    </div>
  );
}

export default App;
