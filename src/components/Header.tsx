import { Maximize2, Minimize2, RefreshCw, Volume2, VolumeX, WifiOff, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SyncState } from '../types/game';

interface HeaderProps {
  activeCardCount: number;
  soundEnabled: boolean;
  autoCountdownEnabled: boolean;
  syncState: SyncState;
  onToggleSound: () => void;
  onToggleAutoCountdown: () => void;
  onOpenSync: () => void;
}

export function Header({
  activeCardCount,
  soundEnabled,
  autoCountdownEnabled,
  syncState,
  onToggleSound,
  onToggleAutoCountdown,
  onOpenSync,
}: HeaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen =
    typeof document !== 'undefined' && Boolean(document.documentElement?.requestFullscreen);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in WebViews
    }
  };

  return (
    <header
      role="banner"
      className="sticky top-0 z-20 bg-[#FAF3E8]/95 backdrop-blur-sm border-b border-[#E5D7C3]"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="max-w-2xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-2xl bg-[#5F8D6B] text-white text-xl flex items-center justify-center shadow-sm shrink-0"
          >
            🦴
          </span>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-[#2C2621] leading-none">
              Al hueso
            </h1>
            <p className="text-xs font-semibold text-[#6E6359] truncate mt-0.5">
              Debate sin vueltas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <span className="hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full bg-[#F2E6D3] border border-[#E2D3BE] text-xs font-extrabold text-[#4A4139]">
            Mazo: {activeCardCount}
          </span>

          <button
            type="button"
            onClick={onOpenSync}
            title="Sincronizar mazos y actualizaciones"
            aria-label="Sincronizar mazos y actualizaciones"
            className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-full border text-xs font-bold flex items-center gap-1 transition active:scale-95 ${
              syncState.status === 'offline'
                ? 'bg-[#F5EBD9] border-[#DECDB6] text-[#856A4B]'
                : syncState.status === 'updated'
                  ? 'bg-[#E9F3EC] border-[#5F8D6B] text-[#355A40]'
                  : 'bg-[#FFFDF9] border-[#DFD0BC] text-[#4A4139] hover:bg-[#F5EBD9]'
            }`}
          >
            {syncState.status === 'offline' ? (
              <WifiOff className="w-3.5 h-3.5" />
            ) : (
              <RefreshCw
                className={`w-3.5 h-3.5 ${syncState.status === 'syncing' ? 'animate-spin' : ''}`}
              />
            )}
            <span className="hidden sm:inline">
              {syncState.status === 'offline' ? 'Offline' : 'Sync'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoCountdown}
            aria-pressed={autoCountdownEnabled}
            aria-label={
              autoCountdownEnabled
                ? 'Desactivar cuenta regresiva automática'
                : 'Activar cuenta regresiva automática a los 7 segundos'
            }
            title="Modo automático: inicia 3-2-1 a los 7 segundos de cada pregunta"
            className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-extrabold flex items-center gap-1 transition active:scale-95 shadow-xs ${
              autoCountdownEnabled
                ? 'bg-[#C98A2C] text-white hover:bg-[#B47820]'
                : 'bg-[#FFFDF9] border border-[#DFD0BC] text-[#5B5046] hover:bg-[#F5EBD9]'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${autoCountdownEnabled ? 'fill-current' : ''}`} />
            <span>Auto</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            className={`h-8 sm:h-9 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-extrabold flex items-center gap-1 transition active:scale-95 shadow-xs ${
              soundEnabled
                ? 'bg-[#5F8D6B] text-white hover:bg-[#4F7A5B]'
                : 'bg-[#E7DAC7] text-[#5B5046] hover:bg-[#DDD0BC]'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Sonido ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Silencio</span>
              </>
            )}
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FFFDF9] border border-[#DFD0BC] hover:bg-[#F5EBD9] text-[#4A4139] flex items-center justify-center transition active:scale-95"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
