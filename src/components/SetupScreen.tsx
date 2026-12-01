import { useState, type FormEvent } from 'react';
import { Check, ChevronDown, Flame, Plus, RotateCcw, Trash2, Users } from 'lucide-react';
import { DECK_COLORS } from '../config/theme';
import type { Deck, Player } from '../types/game';

interface SetupScreenProps {
  decks: Deck[];
  deckCardCounts: Record<string, number>;
  activeDeckIds: string[];
  activePoolCount: number;
  players: Player[];
  customizationCount: number;
  contentVersion: string;
  onToggleDeck: (deckId: string) => void;
  onStartGame: () => void;
  onOpenNewCategory: () => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (playerId: string) => void;
  onResetScores: () => void;
  onAddCustomCard: (text: string, deckId: string) => void;
  onOpenConfirmRestore: () => void;
}

export function SetupScreen({
  decks,
  deckCardCounts,
  activeDeckIds,
  activePoolCount,
  players,
  customizationCount,
  contentVersion,
  onToggleDeck,
  onStartGame,
  onOpenNewCategory,
  onAddPlayer,
  onRemovePlayer,
  onResetScores,
  onAddCustomCard,
  onOpenConfirmRestore,
}: SetupScreenProps) {
  const [playerInput, setPlayerInput] = useState('');
  const [cardInput, setCardInput] = useState('');
  const [selectedDeckForCard, setSelectedDeckForCard] = useState<string>(decks[0]?.id ?? 'clasico');

  const handlePlayerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!playerInput.trim()) return;
    onAddPlayer(playerInput);
    setPlayerInput('');
  };

  const handleCardSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cardInput.trim()) return;
    const targetDeckId = decks.some((d) => d.id === selectedDeckForCard)
      ? selectedDeckForCard
      : (decks[0]?.id ?? 'clasico');
    onAddCustomCard(cardInput, targetDeckId);
    setCardInput('');
  };

  return (
    <main className="max-w-2xl mx-auto px-4 pt-5 pb-14 space-y-5">
      {/* PASO 1: ELEGÍ LOS MAZOS */}
      <section className="bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-black tracking-wider uppercase text-[#5F8D6B]">
              PASO 1 • ELEGÍ LOS MAZOS
            </span>
            <h2 className="text-xl font-black text-[#2C2621] mt-0.5">
              ¿Qué temas entran a la mesa?
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenNewCategory}
            className="h-9 px-3.5 rounded-full bg-[#F2E6D3] hover:bg-[#E9DAC3] active:scale-95 text-xs font-extrabold text-[#3B332C] flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva categoría</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {decks.map((deck) => {
            const isActive = activeDeckIds.includes(deck.id);
            const count = deckCardCounts[deck.id] ?? 0;
            const style = DECK_COLORS[deck.color] ?? DECK_COLORS.sage;

            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => onToggleDeck(deck.id)}
                aria-pressed={isActive}
                className={`text-left rounded-2xl p-3.5 border-2 transition active:scale-[0.98] flex items-start justify-between gap-3 ${
                  isActive
                    ? `${style.borderActive} ${style.cardBgActive} shadow-xs`
                    : 'border-[#EAE0D0] bg-[#FAF6EE] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 rounded-xl bg-white/90 border border-black/5 text-xl flex items-center justify-center shrink-0 shadow-2xs"
                  >
                    {deck.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#2C2621] text-sm sm:text-base leading-snug truncate">
                      {deck.name}
                    </div>
                    <div className="text-xs font-semibold text-[#6E6359] mt-0.5">
                      {count} {count === 1 ? 'pregunta' : 'preguntas'}
                      {deck.custom ? ' • Propio' : ''}
                    </div>
                  </div>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide flex items-center gap-1 ${
                    isActive
                      ? `${style.badgeBg} text-white`
                      : 'bg-[#E6DAC7] text-[#6E6359]'
                  }`}
                >
                  {isActive ? (
                    <>
                      <span>ACTIVO</span>
                      <Check className="w-3 h-3 stroke-[3]" />
                    </>
                  ) : (
                    <span>SUMAR</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onStartGame}
          className="w-full py-4 px-5 rounded-2xl bg-[#5F8D6B] hover:bg-[#4F7B5B] active:scale-[0.99] text-white font-black text-base sm:text-lg shadow-md shadow-[#5F8D6B]/20 flex items-center justify-center gap-2 transition"
        >
          <span>¡Empezar a jugar! ({activePoolCount} cartas)</span>
          <Flame className="w-5 h-5 fill-current" />
        </button>
      </section>

      {/* PASO 2: OPCIONAL - JUGADORES */}
      <details className="ah-accordion bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl shadow-xs">
        <summary className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#EAF3F7] text-[#2D5569] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[11px] font-black tracking-wider uppercase text-[#6E6359]">
                PASO 2 • OPCIONAL
              </div>
              <div className="text-sm sm:text-base font-extrabold text-[#2C2621]">
                Jugadores de la mesa ({players.length})
              </div>
            </div>
          </div>
          <ChevronDown className="ah-chevron w-5 h-5 text-[#6E6359] shrink-0" />
        </summary>

        <div className="px-4 sm:px-6 pb-5 pt-1 space-y-3 border-t border-[#F2E6D3]">
          <p className="text-xs font-semibold text-[#6E6359]">
            Agregá nombres para sortear quién arranca hablando, Abogado del Diablo o sumar puntos.
          </p>

          <form onSubmit={handlePlayerSubmit} className="flex gap-2">
            <input
              type="text"
              value={playerInput}
              onChange={(e) => setPlayerInput(e.target.value)}
              placeholder="Nombre del amigo/a..."
              maxLength={28}
              className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-semibold text-[#2C2621] placeholder:text-[#9B8E80] focus:outline-none focus:border-[#5F8D6B]"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-[#2C2621] hover:bg-[#413932] active:scale-95 text-white text-xs sm:text-sm font-extrabold shrink-0 transition"
            >
              + Agregar
            </button>
          </form>

          {players.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap gap-2">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-[#F5EBD9] border border-[#E2D3BE] text-xs font-bold text-[#2C2621]"
                  >
                    <span>{p.name}</span>
                    {p.score > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#5F8D6B] text-white text-[10px] font-black">
                        {p.score} pts
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemovePlayer(p.id)}
                      aria-label={`Quitar a ${p.name}`}
                      className="w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center text-[#7B6D60]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              {players.some((p) => p.score > 0) && (
                <button
                  type="button"
                  onClick={onResetScores}
                  className="text-xs font-bold text-[#6E6359] underline hover:text-[#2C2621]"
                >
                  Reiniciar puntajes a 0
                </button>
              )}
            </div>
          )}
        </div>
      </details>

      {/* PASO 3: PERSONALIZACIÓN */}
      <details className="ah-accordion bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl shadow-xs">
        <summary className="px-4 sm:px-6 py-4 flex items-center justify-between gap-3 select-none">
          <div>
            <div className="text-[11px] font-black tracking-wider uppercase text-[#6E6359]">
              PASO 3 • PERSONALIZACIÓN
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#2C2621]">
              Sumar pregunta propia o gestionar cartas
            </div>
          </div>
          <ChevronDown className="ah-chevron w-5 h-5 text-[#6E6359] shrink-0" />
        </summary>

        <div className="px-4 sm:px-6 pb-5 pt-3 space-y-4 border-t border-[#F2E6D3]">
          <form onSubmit={handleCardSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="new-card-text"
                className="block text-xs font-extrabold text-[#4A4139] mb-1"
              >
                Nueva afirmación para debatir
              </label>
              <textarea
                id="new-card-text"
                rows={2}
                value={cardInput}
                onChange={(e) => setCardInput(e.target.value)}
                placeholder="Ej: Es mejor irse de vacaciones con amigos que en pareja..."
                maxLength={220}
                className="w-full p-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-semibold text-[#2C2621] placeholder:text-[#9B8E80] focus:outline-none focus:border-[#5F8D6B]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                aria-label="Elegir mazo para la nueva pregunta"
                value={selectedDeckForCard}
                onChange={(e) => setSelectedDeckForCard(e.target.value)}
                className="flex-1 h-11 px-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold text-[#2C2621] focus:outline-none focus:border-[#5F8D6B]"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.icon} {d.name}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#5F8D6B] hover:bg-[#4F7B5B] active:scale-95 text-white text-sm font-extrabold shrink-0 transition"
              >
                + Guardar pregunta
              </button>
            </div>
          </form>

          <div className="pt-2 border-t border-[#F2E6D3] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#6E6359]">
              Catálogo oficial v{contentVersion}
              {customizationCount > 0 ? ` • ${customizationCount} cambio(s) locales` : ''}
            </span>
            <button
              type="button"
              onClick={onOpenConfirmRestore}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9A422B] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar cartas originales</span>
            </button>
          </div>
        </div>
      </details>
    </main>
  );
}
