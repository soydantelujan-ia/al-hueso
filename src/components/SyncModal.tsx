import { useState, type FormEvent } from 'react';
import { CheckCircle2, CloudDownload, RefreshCw, WifiOff } from 'lucide-react';
import type { DeckManifest, SyncDiff, SyncState } from '../types/game';
import { ModalDialog } from './ModalDialog';

interface SyncModalProps {
  open: boolean;
  onClose: () => void;
  manifest: DeckManifest;
  syncState: SyncState;
  lastSyncDiff: SyncDiff | null;
  onSyncNow: () => Promise<unknown>;
  onSaveCustomUrl: (url: string) => void;
}

function formatDate(iso: string | null): string {
  if (!iso) return 'Todavía sin chequeo remoto (usando base embebida)';
  try {
    return new Date(iso).toLocaleString('es-AR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function SyncModal({
  open,
  onClose,
  manifest,
  syncState,
  lastSyncDiff,
  onSyncNow,
  onSaveCustomUrl,
}: SyncModalProps) {
  const [urlInput, setUrlInput] = useState(syncState.customSyncUrl);

  const handleSaveUrl = (e: FormEvent) => {
    e.preventDefault();
    onSaveCustomUrl(urlInput);
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="🔄 Sincronización de mazos">
      <div className="space-y-4 text-sm">
        <div className="rounded-2xl bg-[#FAF3E8] border border-[#E5D7C3] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-[#6E6359]">
              Base local instalada
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#5F8D6B] text-white text-xs font-black">
              v{manifest.contentVersion}
            </span>
          </div>

          <div className="text-xs font-semibold text-[#4A4139] space-y-1">
            <div>
              <strong>Mazos oficiales:</strong> {manifest.decks.length} ({manifest.cards.length} cartas)
            </div>
            <div>
              <strong>Última verificación:</strong> {formatDate(syncState.lastCheckedAt)}
            </div>
            {manifest.releaseNotes && (
              <div className="text-[#6E6359]">
                <strong>Notas:</strong> {manifest.releaseNotes}
              </div>
            )}
          </div>
        </div>

        {syncState.status === 'offline' && (
          <div className="rounded-2xl bg-[#FDF7EB] border border-[#E5C98B] p-3 text-xs font-bold text-[#7A5113] flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Estás offline. Podés jugar sin internet con todas tus cartas guardadas.</span>
          </div>
        )}

        {syncState.lastError && syncState.status !== 'offline' && (
          <div className="rounded-2xl bg-[#FAEDE8] border border-[#E5B8A8] p-3 text-xs font-bold text-[#8C3D26]">
            {syncState.lastError}
          </div>
        )}

        {lastSyncDiff && syncState.status === 'updated' && (
          <div className="rounded-2xl bg-[#E9F3EC] border border-[#5F8D6B] p-3 text-xs font-bold text-[#2E5238] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Actualizado a v{lastSyncDiff.nextVersion}: +{lastSyncDiff.addedDecks} mazos nuevos, +
              {lastSyncDiff.addedCards} preguntas nuevas, {lastSyncDiff.updatedCards} corregidas. Tus
              cartas propias se mantuvieron intactas.
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={syncState.status === 'syncing'}
          onClick={() => void onSyncNow()}
          className="w-full h-12 rounded-2xl bg-[#5F8D6B] hover:bg-[#4F7B5B] disabled:opacity-60 text-white font-black flex items-center justify-center gap-2 transition"
        >
          {syncState.status === 'syncing' ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Buscando actualizaciones...</span>
            </>
          ) : (
            <>
              <CloudDownload className="w-4 h-4" />
              <span>Buscar nuevos mazos ahora</span>
            </>
          )}
        </button>

        <details className="ah-accordion rounded-2xl border border-[#E5D7C3] bg-[#FFFDF9] p-3">
          <summary className="text-xs font-extrabold text-[#5A5047]">
            Configuración avanzada de origen (Vercel / custom URL)
          </summary>
          <form onSubmit={handleSaveUrl} className="mt-3 space-y-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://tu-app.vercel.app/decks/manifest.json"
              className="w-full h-10 px-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-xs font-semibold text-[#2C2621]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[#2C2621] text-white text-xs font-extrabold"
            >
              Guardar URL
            </button>
          </form>
        </details>
      </div>
    </ModalDialog>
  );
}
