import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Dices,
  Flame,
  Pencil,
  Plus,
  Shuffle,
  Timer,
  Zap,
} from 'lucide-react';
import { DECK_COLORS } from '../config/theme';
import { soundEngine } from '../services/soundEngine';
import type { Card, Deck, Player } from '../types/game';

interface GameScreenProps {
  currentCard: Card | null;
  currentDeck: Deck | undefined;
  currentIndex: number;
  totalCards: number;
  roundNonce: number;
  autoCountdownEnabled: boolean;
  isPaused: boolean;
  players: Player[];
  onBackToSetup: () => void;
  onShuffle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEditCard: (card: Card) => void;
  onAddPoint: (playerId: string) => void;
}

type CountdownPhase = null | 3 | 2 | 1 | 'GO';

interface RoundHighlight {
  kind: 'starter' | 'devil';
  title: string;
  subtitle: string;
}

const NO_PLAYER_FALLBACKS = [
  'Arranca quien tenga el celular con menos batería.',
  'Arranca la persona que esté más cerca de la puerta.',
  'Arranca quien haya tomado el último mate o trago.',
  'Arranca quien haya dicho la última palabra antes de leer esta carta.',
];

export function GameScreen({
  currentCard,
  currentDeck,
  currentIndex,
  totalCards,
  roundNonce,
  autoCountdownEnabled,
  isPaused,
  players,
  onBackToSetup,
  onShuffle,
  onPrev,
  onNext,
  onEditCard,
  onAddPoint,
}: GameScreenProps) {
  const [countdown, setCountdown] = useState<CountdownPhase>(null);
  const [autoDelaySeconds, setAutoDelaySeconds] = useState<number | null>(null);
  const [postThumbsWait, setPostThumbsWait] = useState<number | null>(null);
  const [preTimerWait, setPreTimerWait] = useState<number | null>(null);
  const [highlight, setHighlight] = useState<RoundHighlight | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  // Temporizador de debate (60s / 90s / 120s)
  const [timerOpen, setTimerOpen] = useState(false);
  const [preferredTimerDuration, setPreferredTimerDuration] = useState<60 | 90 | 120>(90);
  const [timerSeconds, setTimerSeconds] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  const timersRef = useRef<number[]>([]);
  const touchStartXRef = useRef<number | null>(null);

  const clearRoundTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearRoundTimers();
  }, [clearRoundTimers]);

  // Reset transient round states when card changes
  useEffect(() => {
    clearRoundTimers();
    setCountdown(null);
    setPostThumbsWait(null);
    setPreTimerWait(null);
    setHighlight(null);
    setIsSpinning(false);
    setTimerRunning(false);
    setTimerSeconds(preferredTimerDuration);
  }, [currentCard?.id, roundNonce, clearRoundTimers, preferredTimerDuration]);

  // Reinicia la espera de 7s al cambiar de carta/ronda si Auto está activo
  useEffect(() => {
    if (!autoCountdownEnabled || !currentCard) {
      setAutoDelaySeconds(null);
      return;
    }
    setAutoDelaySeconds(7);
  }, [autoCountdownEnabled, currentCard?.id, roundNonce]);

  const vibrateShort = useCallback((pattern: number | number[]) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }, []);

  const runPlayerRoulette = useCallback(
    (kind: 'starter' | 'devil') => {
      clearRoundTimers();
      setAutoDelaySeconds(null);
      setPostThumbsWait(null);
      setPreTimerWait(null);
      setCountdown(null);

      if (players.length === 0) {
        if (kind === 'starter') {
          soundEngine.playRouletteWinner();
          const fallback =
            NO_PLAYER_FALLBACKS[Math.floor(Math.random() * NO_PLAYER_FALLBACKS.length)];
          setHighlight({
            kind: 'starter',
            title: '🎙️ Quién arranca el debate',
            subtitle: `${fallback} (Podés sumar nombres desde ← Mazos).`,
          });
        } else {
          soundEngine.playDevilsAdvocate();
          setHighlight({
            kind: 'devil',
            title: '😈 ¡Abogado del Diablo!',
            subtitle:
              'El dueño del teléfono (o el de su derecha) tiene que defender la postura contraria aunque no piense así.',
          });
        }
        setPreTimerWait(3);
        return;
      }

      setIsSpinning(true);
      let step = 0;
      const totalSteps = 12;

      const interval = window.setInterval(() => {
        const candidate = players[step % players.length];
        soundEngine.playRouletteTick(step);
        vibrateShort(18);
        setHighlight({
          kind,
          title:
            kind === 'starter' ? 'Sorteando quién arranca...' : 'Eligiendo Abogado del Diablo...',
          subtitle: candidate.name,
        });
        step += 1;

        if (step >= totalSteps) {
          window.clearInterval(interval);
          const winner = players[Math.floor(Math.random() * players.length)];
          setIsSpinning(false);
          vibrateShort([70, 40, 90]);
          if (kind === 'starter') {
            soundEngine.playRouletteWinner();
            setHighlight({
              kind: 'starter',
              title: `🎙️ Arranca ${winner.name}`,
              subtitle: 'Defendé tu pulgar sin vueltas.',
            });
          } else {
            soundEngine.playDevilsAdvocate();
            setHighlight({
              kind: 'devil',
              title: `😈 Abogado del Diablo: ${winner.name}`,
              subtitle: '¡Todos votaron igual! Te toca defender la postura opuesta a muerte.',
            });
          }
          setPreTimerWait(3);
        }
      }, 85);

      timersRef.current.push(interval);
    },
    [clearRoundTimers, players, vibrateShort],
  );

  const startThumbsCountdown = useCallback(() => {
    clearRoundTimers();
    setAutoDelaySeconds(null);
    setPostThumbsWait(null);
    setPreTimerWait(null);
    setHighlight(null);
    setCountdown(3);
    soundEngine.playCountdownTick(3);
    vibrateShort(45);

    timersRef.current.push(
      window.setTimeout(() => {
        setCountdown(2);
        soundEngine.playCountdownTick(2);
        vibrateShort(45);
      }, 780),
      window.setTimeout(() => {
        setCountdown(1);
        soundEngine.playCountdownTick(1);
        vibrateShort(45);
      }, 1560),
      window.setTimeout(() => {
        setCountdown('GO');
        soundEngine.playThumbsGo();
        vibrateShort([90, 45, 120]);
        setPostThumbsWait(5);
      }, 2340),
    );
  }, [clearRoundTimers, vibrateShort]);

  // Temporizador automático de 7 segundos antes de disparar 3-2-1 ¡Pulgares!
  useEffect(() => {
    if (autoDelaySeconds === null || isPaused) return;
    if (autoDelaySeconds <= 0) {
      setAutoDelaySeconds(null);
      startThumbsCountdown();
      return;
    }

    const timer = window.setTimeout(() => {
      setAutoDelaySeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [autoDelaySeconds, isPaused, startThumbsCountdown]);

  // Espera de 5 segundos tras ¡PULGARES YA! antes de sortear quién arranca
  useEffect(() => {
    if (postThumbsWait === null || isPaused) return;
    if (postThumbsWait <= 0) {
      setPostThumbsWait(null);
      setCountdown(null);
      runPlayerRoulette('starter');
      return;
    }

    const timer = window.setTimeout(() => {
      setPostThumbsWait((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [postThumbsWait, isPaused, runPlayerRoulette]);

  // Espera de 3 segundos tras anunciar quién arranca antes de iniciar el cronómetro
  useEffect(() => {
    if (preTimerWait === null || isPaused) return;
    if (preTimerWait <= 0) {
      setPreTimerWait(null);
      setTimerSeconds(preferredTimerDuration);
      setTimerRunning(true);
      soundEngine.playTap();
      return;
    }

    const timer = window.setTimeout(() => {
      setPreTimerWait((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [preTimerWait, isPaused, preferredTimerDuration]);

  // Debate timer interval
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          soundEngine.playTimerDone();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 55) {
      if (delta < 0) onNext();
      else onPrev();
    }
  };

  const deckStyle = currentDeck ? DECK_COLORS[currentDeck.color] ?? DECK_COLORS.sage : DECK_COLORS.sage;
  const formattedTimer = `${Math.floor(timerSeconds / 60)}:${String(timerSeconds % 60).padStart(2, '0')}`;

  return (
    <main className="max-w-2xl mx-auto px-4 pt-4 pb-12 space-y-4">
      {/* Barra superior de partida */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToSetup}
          className="h-10 px-3.5 rounded-full bg-[#FFFDF9] border border-[#DFD0BC] hover:bg-[#F2E6D3] active:scale-95 text-xs sm:text-sm font-extrabold text-[#3B332C] flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Mazos</span>
        </button>

        <span className="px-3 py-1.5 rounded-full bg-[#F2E6D3] text-xs font-black text-[#4A4139]">
          Carta {totalCards > 0 ? currentIndex + 1 : 0} de {totalCards}
        </span>

        <button
          type="button"
          onClick={onShuffle}
          className="h-10 px-3.5 rounded-full bg-[#FFFDF9] border border-[#DFD0BC] hover:bg-[#F2E6D3] active:scale-95 text-xs sm:text-sm font-extrabold text-[#3B332C] flex items-center gap-1.5 transition"
        >
          <Shuffle className="w-4 h-4" />
          <span className="hidden xs:inline">Mezclar mazo</span>
          <span className="xs:hidden">Mezclar</span>
        </button>
      </div>

      {/* Carta central */}
      {currentCard && (
        <article
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative bg-[#FFFDF9] border-2 border-[#E3D3BE] rounded-[2rem] p-5 sm:p-8 min-h-[16.5rem] flex flex-col justify-between shadow-md shadow-[#2C2621]/5 select-none"
        >
          <div className="flex items-start justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold ${deckStyle.pillBg} ${deckStyle.pillText}`}
            >
              <span>{currentDeck?.icon ?? '🦴'}</span>
              <span>{currentDeck?.name ?? 'Al hueso'}</span>
              {currentCard.edited && <span className="opacity-75">• Editada</span>}
            </span>

            <button
              type="button"
              onClick={() => onEditCard(currentCard)}
              aria-label="Editar pregunta"
              title="Editar pregunta"
              className="w-9 h-9 rounded-full bg-[#F5EBD9] hover:bg-[#EBDDCA] active:scale-95 text-[#5A5047] flex items-center justify-center transition shrink-0"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>

          <div key={currentCard.id} className="my-6 text-center animate-pop">
            <p className="text-xl sm:text-2xl font-black text-[#2C2621] leading-snug tracking-tight">
              “{currentCard.text}”
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="text-[11px] font-bold text-[#9A8C7E]">
              👍 A favor • 👎 En contra
            </span>

            <button
              type="button"
              onClick={() => onEditCard(currentCard)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF3E8] hover:bg-[#F2E6D3] border border-[#E5D7C3] text-xs font-extrabold text-[#5A5047] transition"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Editar pregunta</span>
            </button>
          </div>
        </article>
      )}

      {/* Banner dinámico de cuenta regresiva o sorteo */}
      {countdown !== null && (
        <div
          role="status"
          aria-live="assertive"
          className={`rounded-3xl p-5 text-center border-2 animate-pop shadow-sm ${
            countdown === 'GO'
              ? 'bg-[#5F8D6B] border-[#487253] text-white'
              : 'bg-[#FFFDF9] border-[#5F8D6B] text-[#2C2621]'
          }`}
        >
          {countdown === 'GO' ? (
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black tracking-tight">
                👍 ¡PULGARES YA! 👎
              </div>
              <p className="text-xs sm:text-sm font-bold opacity-95">
                {postThumbsWait !== null
                  ? `Miren los pulgares • Quién arranca en ${postThumbsWait}s...`
                  : 'Todos muestran la mano al mismo tiempo'}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-xs font-black uppercase tracking-widest text-[#5F8D6B]">
                Preparando pulgares...
              </div>
              <div className="text-5xl font-black">{countdown}</div>
            </div>
          )}
        </div>
      )}

      {highlight && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-3xl p-4 border-2 animate-pop ${
            highlight.kind === 'devil'
              ? 'bg-[#FAEDE8] border-[#C86D51] text-[#6E2A16]'
              : 'bg-[#E9F3EC] border-[#5F8D6B] text-[#284730]'
          }`}
        >
          <div className="font-black text-base sm:text-lg">{highlight.title}</div>
          <div className={`text-sm font-bold mt-0.5 ${isSpinning ? 'text-lg' : ''}`}>
            {highlight.subtitle}
          </div>
          {!isSpinning && preTimerWait !== null && (
            <div className="text-xs font-extrabold opacity-85 mt-1.5">
              ⏱️ El cronómetro arranca en {preTimerWait}s...
            </div>
          )}
        </div>
      )}

      {/* Herramientas de ronda */}
      <section className="space-y-2.5">
        <button
          type="button"
          onClick={startThumbsCountdown}
          className="w-full py-3.5 px-4 rounded-2xl bg-[#5F8D6B] hover:bg-[#4F7B5B] active:scale-[0.99] text-white font-black text-sm sm:text-base shadow-sm flex items-center justify-center gap-2 transition"
        >
          {autoDelaySeconds !== null ? (
            <>
              <Zap className="w-5 h-5 fill-current text-[#FDE68A]" />
              <span>Auto: 3-2-1 en {autoDelaySeconds}s (tocar para ya)</span>
            </>
          ) : (
            <>
              <Timer className="w-5 h-5" />
              <span>Cuenta regresiva (3-2-1 ¡Pulgares!)</span>
            </>
          )}
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => runPlayerRoulette('starter')}
            className="py-3 px-4 rounded-2xl bg-[#FFFDF9] border border-[#DECDB6] hover:bg-[#F5EBD9] active:scale-[0.98] text-[#2C2621] font-extrabold text-sm flex items-center justify-center gap-2 transition"
          >
            <Dices className="w-4 h-4 text-[#4E8098]" />
            <span>Quién arranca</span>
          </button>

          <button
            type="button"
            onClick={() => runPlayerRoulette('devil')}
            className="py-3 px-4 rounded-2xl bg-[#FAEDE8] border border-[#E5B8A8] hover:bg-[#F5DFD7] active:scale-[0.98] text-[#8C3D26] font-extrabold text-sm flex items-center justify-center gap-2 transition"
          >
            <Flame className="w-4 h-4" />
            <span>¡Todos votaron igual! (Abogado del Diablo)</span>
          </button>
        </div>

        {/* Cronómetro de debate */}
        <div
          className={`rounded-2xl p-3 border transition ${
            timerRunning
              ? 'bg-[#EEF5F0] border-2 border-[#5F8D6B] shadow-xs'
              : 'bg-[#FFFDF9] border-[#E5D7C3]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTimerOpen((v) => !v);
              }}
              className={`flex items-center gap-1.5 font-extrabold ${
                timerRunning
                  ? 'text-sm sm:text-base text-[#284730] font-black'
                  : 'text-xs text-[#5A5047]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Cronómetro de debate ({formattedTimer})</span>
            </button>

            <div className="flex items-center gap-1.5">
              {timerOpen &&
                ([60, 90, 120] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setPreTimerWait(null);
                      setTimerRunning(false);
                      setPreferredTimerDuration(sec);
                      setTimerSeconds(sec);
                    }}
                    className={`px-2 py-1 rounded-lg text-[11px] font-extrabold ${
                      preferredTimerDuration === sec && !timerRunning
                        ? 'bg-[#5F8D6B] text-white'
                        : 'bg-[#F2E6D3] text-[#4A4139]'
                    }`}
                  >
                    {sec === 60 ? '1:00' : sec === 90 ? '1:30' : '2:00'}
                  </button>
                ))}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setPreTimerWait(null);
                  if (timerSeconds === 0) setTimerSeconds(preferredTimerDuration);
                  setTimerRunning((r) => !r);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-black transition ${
                  timerRunning
                    ? 'bg-[#C86D51] text-white'
                    : 'bg-[#2C2621] text-white hover:bg-[#413932]'
                }`}
              >
                {timerRunning ? 'Pausar' : 'Iniciar'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Marcador rápido de jugadores */}
      {players.length > 0 && (
        <section className="bg-[#FFFDF9] border border-[#E5D7C3] rounded-2xl p-3.5 space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-[#6E6359]">
            Mejor argumento de la ronda (+1 punto)
          </div>
          <div className="flex flex-wrap gap-2">
            {players.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onAddPoint(p.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF3E8] hover:bg-[#E9F3EC] border border-[#DECDB6] hover:border-[#5F8D6B] active:scale-95 text-xs font-extrabold text-[#2C2621] transition"
              >
                <span>{p.name}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#5F8D6B] text-white text-[10px] font-black">
                  {p.score}
                </span>
                <Plus className="w-3 h-3 text-[#5F8D6B]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Navegación inferior */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={onPrev}
          className="h-13 rounded-2xl bg-[#FFFDF9] border-2 border-[#DFD0BC] hover:bg-[#F5EBD9] active:scale-[0.98] font-black text-sm sm:text-base text-[#2C2621] flex items-center justify-center gap-2 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="h-13 rounded-2xl bg-[#2C2621] hover:bg-[#413932] active:scale-[0.98] font-black text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-sm transition"
        >
          <span>Siguiente carta</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </main>
  );
}
