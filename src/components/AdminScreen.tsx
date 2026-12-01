import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Database,
  FileUp,
  FolderPlus,
  Layers,
  Lock,
  LogOut,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { CUSTOM_DECK_ICONS, DECK_COLORS, DECK_COLOR_LIST } from '../config/theme';
import type { Card, DeckColor, DeckManifest } from '../types/game';

interface AdminScreenProps {
  onBackToGame: () => void;
}

const SESSION_KEY = 'al-hueso:admin-pass:v1';
const PAGE_SIZE = 50;

function normalizeKey(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
}

export function AdminScreen({ onBackToGame }: AdminScreenProps) {
  const [password, setPassword] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [passInput, setPassInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [manifest, setManifest] = useState<DeckManifest | null>(null);
  const [blobConfigured, setBlobConfigured] = useState(false);
  const [source, setSource] = useState<'blob' | 'bundled' | null>(null);

  const [tab, setTab] = useState<'bulk' | 'category' | 'manage'>('bulk');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Tab 1: Bulk upload
  const [bulkMode, setBulkMode] = useState<'lines' | 'csv'>('lines');
  const [bulkDeckId, setBulkDeckId] = useState('clasico');
  const [bulkDefaultColor, setBulkDefaultColor] = useState<DeckColor>('amber');
  const [bulkText, setBulkText] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');

  // Tab 2: New category
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('🎯');
  const [catColor, setCatColor] = useState<DeckColor>('sage');
  const [catInitialLines, setCatInitialLines] = useState('');

  // Tab 3: Manage cards
  const [filterDeckId, setFilterDeckId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [editText, setEditText] = useState('');
  const [editDeckId, setEditDeckId] = useState('');

  const fetchAdminCatalog = useCallback(async (pwd: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/decks', {
        headers: { 'x-admin-password': pwd },
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        manifest?: DeckManifest;
        blobConfigured?: boolean;
        source?: 'blob' | 'bundled';
        error?: string;
      };

      if (!res.ok || !data.manifest) {
        if (res.status === 401) {
          window.sessionStorage.removeItem(SESSION_KEY);
          setPassword('');
        }
        setAuthError(data.error ?? 'No se pudo validar el acceso.');
        return false;
      }

      setManifest(data.manifest);
      setBlobConfigured(Boolean(data.blobConfigured));
      setSource(data.source ?? null);
      setPassword(pwd);
      window.sessionStorage.setItem(SESSION_KEY, pwd);
      if (data.manifest.decks[0]) {
        setBulkDeckId((prev) =>
          data.manifest!.decks.some((d) => d.id === prev) ? prev : data.manifest!.decks[0].id,
        );
      }
      return true;
    } catch {
      setAuthError('Error de conexión con Vercel API.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (password && !manifest) {
      void fetchAdminCatalog(password);
    }
  }, [password, manifest, fetchAdminCatalog]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!passInput.trim()) return;
    await fetchAdminCatalog(passInput.trim());
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setPassword('');
    setPassInput('');
    setManifest(null);
  };

  const runAdminAction = async (payload: Record<string, unknown>, onSuccessMessage: (data: Record<string, unknown>) => string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/decks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        manifest?: DeckManifest;
        summary?: Record<string, unknown>;
        error?: string;
      };

      if (!res.ok || !data.manifest) {
        setFeedback({ tone: 'error', text: data.error ?? 'No se pudo guardar en Vercel.' });
        return false;
      }

      setManifest(data.manifest);
      setSource('blob');
      setFeedback({ tone: 'success', text: onSuccessMessage(data.summary ?? {}) });
      return true;
    } catch {
      setFeedback({ tone: 'error', text: 'Error de red al comunicarse con Vercel.' });
      return false;
    } finally {
      setBusy(false);
    }
  };

  // Live preview of bulk paste/file
  const bulkPreview = useMemo(() => {
    const existingKeys = new Set((manifest?.cards ?? []).map((c) => normalizeKey(c.text)));
    const lines = parseLines(bulkText);
    const seenInBatch = new Set<string>();
    const newItems: string[] = [];
    let duplicates = 0;

    if (bulkMode === 'lines') {
      for (const line of lines) {
        const key = normalizeKey(line);
        if (existingKeys.has(key) || seenInBatch.has(key)) {
          duplicates += 1;
        } else {
          seenInBatch.add(key);
          newItems.push(line);
        }
      }
    } else {
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const sep = line.includes(';') && !line.includes(',') ? ';' : ',';
        const idx = line.indexOf(sep);
        if (idx <= 0) continue;
        const deckCol = line.slice(0, idx).trim();
        const textCol = line.slice(idx + 1).replace(/^"(.*)"$/, '$1').trim();
        if (
          i === 0 &&
          /^(mazo|deck|categoria|categoría)$/i.test(deckCol) &&
          /^(pregunta|text|afirmacion|afirmación|carta)$/i.test(textCol)
        ) {
          continue;
        }
        const key = normalizeKey(textCol);
        if (!textCol || existingKeys.has(key) || seenInBatch.has(key)) {
          duplicates += 1;
        } else {
          seenInBatch.add(key);
          newItems.push(`[${deckCol}] ${textCol}`);
        }
      }
    }

    return {
      totalDetected: lines.length,
      newCount: newItems.length,
      duplicates,
      sample: newItems.slice(0, 5),
    };
  }, [bulkText, bulkMode, manifest?.cards]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.csv')) {
      setBulkMode('csv');
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBulkText(reader.result);
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleBulkSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) return;

    if (bulkMode === 'lines') {
      const ok = await runAdminAction(
        {
          action: 'bulk_add_cards',
          deckId: bulkDeckId,
          lines: parseLines(bulkText),
          releaseNotes: releaseNotes.trim(),
        },
        (s) =>
          `Publicado para todos: +${s.addedCount} preguntas nuevas${Number(s.skippedDuplicates) > 0 ? ` (${s.skippedDuplicates} duplicadas omitidas)` : ''}.`,
      );
      if (ok) {
        setBulkText('');
        setReleaseNotes('');
      }
    } else {
      const ok = await runAdminAction(
        {
          action: 'bulk_import_csv',
          csvText: bulkText,
          defaultColor: bulkDefaultColor,
          releaseNotes: releaseNotes.trim(),
        },
        (s) =>
          `CSV publicado: +${s.addedCount} preguntas${Number(s.createdDecks) > 0 ? ` y +${s.createdDecks} categorías nuevas` : ''}${Number(s.skippedDuplicates) > 0 ? ` (${s.skippedDuplicates} duplicadas omitidas)` : ''}.`,
      );
      if (ok) {
        setBulkText('');
        setReleaseNotes('');
      }
    }
  };

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const ok = await runAdminAction(
      {
        action: 'create_deck',
        name: catName,
        description: catDesc,
        icon: catIcon,
        color: catColor,
        initialLines: catInitialLines,
      },
      (s) =>
        `Categoría "${catName.trim()}" publicada${Number(s.addedCount) > 0 ? ` con ${s.addedCount} preguntas` : ''}.`,
    );
    if (ok) {
      setCatName('');
      setCatDesc('');
      setCatInitialLines('');
    }
  };

  const filteredCards = useMemo(() => {
    if (!manifest) return [];
    const q = searchQuery.trim().toLowerCase();
    return manifest.cards.filter((c) => {
      if (filterDeckId !== 'all' && c.deckId !== filterDeckId) return false;
      if (q && !c.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [manifest, filterDeckId, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleCards = filteredCards.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const decksMap = useMemo(
    () => new Map((manifest?.decks ?? []).map((d) => [d.id, d])),
    [manifest?.decks],
  );

  // Pantalla de Login Admin
  if (!manifest) {
    return (
      <div className="min-h-dvh bg-[#FAF3E8] text-[#2C2621] flex flex-col justify-center px-4 py-10">
        <div className="max-w-md w-full mx-auto bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl p-6 shadow-md space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#5F8D6B] text-white text-xl flex items-center justify-center">
                🦴
              </span>
              <div>
                <h1 className="text-lg font-black leading-none">Al hueso • Admin</h1>
                <p className="text-xs font-semibold text-[#6E6359] mt-0.5">
                  Carga masiva de mazos y preguntas
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onBackToGame}
              className="h-9 px-3 rounded-full bg-[#F5EBD9] text-xs font-extrabold text-[#4A4139] flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Juego</span>
            </button>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-3">
            <label htmlFor="admin-pass" className="block text-xs font-extrabold text-[#4A4139]">
              Clave de administrador
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8A7C6E] absolute left-3.5 top-3.5" />
              <input
                id="admin-pass"
                type="password"
                autoFocus
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Ingresá la clave admin..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold focus:outline-none focus:border-[#5F8D6B]"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-[#FAEDE8] border border-[#E5B8A8] text-xs font-bold text-[#8C3D26]">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-11 rounded-xl bg-[#5F8D6B] hover:bg-[#4F7B5B] disabled:opacity-60 text-white font-black text-sm transition"
            >
              {authLoading ? 'Verificando...' : 'Entrar al panel admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#FAF3E8] text-[#2C2621] pb-16">
      {/* Header Admin */}
      <header className="sticky top-0 z-20 bg-[#FAF3E8]/95 backdrop-blur-sm border-b border-[#E5D7C3]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#5F8D6B] text-white text-lg flex items-center justify-center">
              🦴
            </span>
            <div>
              <div className="font-black text-base leading-none">Panel Admin • Al hueso</div>
              <div className="text-[11px] font-bold text-[#6E6359] mt-0.5">
                v{manifest.contentVersion} • {manifest.decks.length} mazos • {manifest.cards.length}{' '}
                preguntas
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                blobConfigured
                  ? 'bg-[#E9F3EC] text-[#355A40]'
                  : 'bg-[#FAEDE8] text-[#8C3D26]'
              }`}
            >
              <Database className="w-3 h-3" />
              <span>{blobConfigured ? (source === 'blob' ? 'Blob Activo' : 'Blob Listo') : 'Sin Blob'}</span>
            </span>

            <button
              type="button"
              onClick={onBackToGame}
              className="h-9 px-3 rounded-full bg-[#FFFDF9] border border-[#DFD0BC] hover:bg-[#F5EBD9] text-xs font-extrabold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al juego</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="w-9 h-9 rounded-full bg-[#F5EBD9] hover:bg-[#EBDDCA] text-[#5A5047] flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {feedback && (
          <div
            role="status"
            className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-extrabold flex items-center gap-2 ${
              feedback.tone === 'success'
                ? 'bg-[#E9F3EC] border-[#5F8D6B] text-[#284730]'
                : 'bg-[#FAEDE8] border-[#E5B8A8] text-[#8C3D26]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Navegación por pestañas */}
        <div className="grid grid-cols-3 gap-2 bg-[#F2E6D3] p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setTab('bulk')}
            className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
              tab === 'bulk' ? 'bg-[#FFFDF9] text-[#2C2621] shadow-xs' : 'text-[#6E6359]'
            }`}
          >
            <CloudUpload className="w-4 h-4" />
            <span>Carga Masiva</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('category')}
            className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
              tab === 'category' ? 'bg-[#FFFDF9] text-[#2C2621] shadow-xs' : 'text-[#6E6359]'
            }`}
          >
            <FolderPlus className="w-4 h-4" />
            <span>Nueva Categoría</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('manage')}
            className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition ${
              tab === 'manage' ? 'bg-[#FFFDF9] text-[#2C2621] shadow-xs' : 'text-[#6E6359]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Cartas ({manifest.cards.length})</span>
          </button>
        </div>

        {/* TAB 1: CARGA MASIVA */}
        {tab === 'bulk' && (
          <section className="bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-black">Subir 50, 500 o 1.100+ preguntas de una vez</h2>
                <p className="text-xs font-semibold text-[#6E6359]">
                  Se publican al instante en Vercel y sincronizan en la Webapp y todas las APK Android.
                </p>
              </div>

              <label className="cursor-pointer h-9 px-3.5 rounded-full bg-[#F2E6D3] hover:bg-[#E7D8C0] text-xs font-extrabold text-[#2C2621] inline-flex items-center gap-1.5">
                <FileUp className="w-3.5 h-3.5" />
                <span>Subir .txt / .csv</span>
                <input
                  type="file"
                  accept=".txt,.csv,text/plain,text/csv"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBulkMode('lines')}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-extrabold ${
                  bulkMode === 'lines'
                    ? 'bg-[#E9F3EC] border-[#5F8D6B] text-[#2E5238]'
                    : 'bg-[#FAF3E8] border-[#DECDB6] text-[#6E6359]'
                }`}
              >
                1 pregunta por línea (a un mazo)
              </button>
              <button
                type="button"
                onClick={() => setBulkMode('csv')}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-extrabold ${
                  bulkMode === 'csv'
                    ? 'bg-[#E9F3EC] border-[#5F8D6B] text-[#2E5238]'
                    : 'bg-[#FAF3E8] border-[#DECDB6] text-[#6E6359]'
                }`}
              >
                CSV multi-mazo (mazo,pregunta)
              </button>
            </div>

            <form onSubmit={(e) => void handleBulkSubmit(e)} className="space-y-4">
              {bulkMode === 'lines' ? (
                <div>
                  <label htmlFor="bulk-deck" className="block text-xs font-extrabold text-[#4A4139] mb-1">
                    Mazo destino
                  </label>
                  <select
                    id="bulk-deck"
                    value={bulkDeckId}
                    onChange={(e) => setBulkDeckId(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold"
                  >
                    {manifest.decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.icon} {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FAF3E8] border border-[#DECDB6] p-3 text-xs font-semibold text-[#5A5047] space-y-2">
                  <div>
                    Formato: <code>nombre_mazo,Texto de la pregunta</code> (si el mazo no existe, se
                    crea automáticamente).
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Color si crea mazos nuevos:</span>
                    <select
                      value={bulkDefaultColor}
                      onChange={(e) => setBulkDefaultColor(e.target.value as DeckColor)}
                      className="h-8 px-2 rounded-lg bg-white border border-[#DECDB6] font-bold"
                    >
                      {DECK_COLOR_LIST.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="bulk-text" className="block text-xs font-extrabold text-[#4A4139] mb-1">
                  Pegá acá tus preguntas ({bulkPreview.totalDetected} líneas detectadas)
                </label>
                <textarea
                  id="bulk-text"
                  rows={10}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={
                    bulkMode === 'lines'
                      ? 'Pegá 50, 500 o 1100+ preguntas (una por línea)...'
                      : 'clasico,Es mejor llegar 10 minutos tarde que llegar muy temprano.\nFutbol,Messi ya superó a Maradona en todo.'
                  }
                  className="w-full p-3.5 rounded-2xl bg-[#FAF3E8] border border-[#DECDB6] text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#5F8D6B]"
                />
              </div>

              {bulkPreview.totalDetected > 0 && (
                <div className="rounded-2xl bg-[#F5EBD9] p-3.5 text-xs space-y-1.5">
                  <div className="font-black text-[#2C2621]">
                    Vista previa: {bulkPreview.newCount} nuevas para publicar •{' '}
                    {bulkPreview.duplicates} duplicadas omitidas
                  </div>
                  {bulkPreview.sample.length > 0 && (
                    <ul className="list-disc pl-4 text-[#5A5047] space-y-0.5">
                      {bulkPreview.sample.map((item, idx) => (
                        <li key={idx} className="truncate">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <input
                type="text"
                value={releaseNotes}
                onChange={(e) => setReleaseNotes(e.target.value)}
                placeholder="Nota breve opcional (ej: Tanda de 1.100 preguntas de previa)"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-xs font-semibold"
              />

              <button
                type="submit"
                disabled={busy || bulkPreview.newCount === 0}
                className="w-full h-12 rounded-2xl bg-[#5F8D6B] hover:bg-[#4F7B5B] disabled:opacity-50 text-white font-black text-sm sm:text-base transition"
              >
                {busy
                  ? 'Publicando en Vercel...'
                  : `Publicar ${bulkPreview.newCount} preguntas para todos`}
              </button>
            </form>
          </section>
        )}

        {/* TAB 2: NUEVA CATEGORÍA */}
        {tab === 'category' && (
          <section className="bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs">
            <h2 className="text-lg font-black">Crear nueva categoría oficial</h2>
            <form onSubmit={(e) => void handleCreateCategory(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-cat-name" className="block text-xs font-extrabold mb-1">
                    Nombre de la categoría
                  </label>
                  <input
                    id="admin-cat-name"
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Ej: Fútbol, Laburo, Viajes..."
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold"
                  />
                </div>
                <div>
                  <label htmlFor="admin-cat-desc" className="block text-xs font-extrabold mb-1">
                    Descripción breve (opcional)
                  </label>
                  <input
                    id="admin-cat-desc"
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Debates de vestuario y potrero..."
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-semibold"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold mb-1.5">Ícono</div>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_DECK_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setCatIcon(ic)}
                      className={`w-10 h-10 rounded-xl text-xl border-2 ${
                        catIcon === ic
                          ? 'border-[#5F8D6B] bg-[#E9F3EC]'
                          : 'border-[#E5D7C3] bg-[#FAF3E8]'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold mb-1.5">Color</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DECK_COLOR_LIST.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCatColor(c.id)}
                      className={`px-3 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center gap-2 ${
                        catColor === c.id
                          ? `${c.borderActive} ${c.cardBgActive}`
                          : 'border-[#E5D7C3] bg-[#FAF3E8]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: c.swatch }}
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="admin-cat-lines" className="block text-xs font-extrabold mb-1">
                  Preguntas iniciales (opcional, 1 por línea)
                </label>
                <textarea
                  id="admin-cat-lines"
                  rows={5}
                  value={catInitialLines}
                  onChange={(e) => setCatInitialLines(e.target.value)}
                  placeholder="Pegá acá las preguntas iniciales para esta categoría..."
                  className="w-full p-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-xs sm:text-sm font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#5F8D6B] hover:bg-[#4F7B5B] text-white font-black text-sm"
              >
                {busy ? 'Guardando...' : 'Crear y publicar categoría'}
              </button>
            </form>
          </section>
        )}

        {/* TAB 3: GESTIONAR CARTAS */}
        {tab === 'manage' && (
          <section className="bg-[#FFFDF9] border border-[#E5D7C3] rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A7C6E] absolute left-3 top-3.5" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Buscar pregunta..."
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-semibold"
                />
              </div>

              <select
                value={filterDeckId}
                onChange={(e) => {
                  setFilterDeckId(e.target.value);
                  setPage(0);
                }}
                className="h-11 px-3 rounded-xl bg-[#FAF3E8] border border-[#DECDB6] text-sm font-bold"
              >
                <option value="all">Todos los mazos ({manifest.cards.length})</option>
                {manifest.decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.icon} {d.name}
                  </option>
                ))}
              </select>
            </div>

            {editingCard && (
              <div className="rounded-2xl bg-[#F5EBD9] border border-[#DECDB6] p-4 space-y-3">
                <div className="text-xs font-black uppercase text-[#5A5047]">Editando carta</div>
                <textarea
                  rows={3}
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-[#DECDB6] text-sm font-bold"
                />
                <div className="flex flex-wrap gap-2">
                  <select
                    value={editDeckId}
                    onChange={(e) => setEditDeckId(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#DECDB6] text-xs font-bold"
                  >
                    {manifest.decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.icon} {d.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setEditingCard(null)}
                    className="h-10 px-3 rounded-xl bg-white text-xs font-extrabold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const ok = await runAdminAction(
                        {
                          action: 'edit_card',
                          cardId: editingCard.id,
                          text: editText,
                          deckId: editDeckId,
                        },
                        () => 'Carta actualizada para todos.',
                      );
                      if (ok) setEditingCard(null);
                    }}
                    className="h-10 px-4 rounded-xl bg-[#5F8D6B] text-white text-xs font-black"
                  >
                    Guardar
                  </button>
                </div>
              </div>
            )}

            <div className="divide-y divide-[#EFE3D2]">
              {visibleCards.map((card) => {
                const deck = decksMap.get(card.deckId);
                const style = deck ? DECK_COLORS[deck.color] ?? DECK_COLORS.sage : DECK_COLORS.sage;
                return (
                  <div key={card.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${style.pillBg} ${style.pillText}`}
                      >
                        <span>{deck?.icon ?? '🦴'}</span>
                        <span>{deck?.name ?? card.deckId}</span>
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-[#2C2621]">{card.text}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Editar carta"
                        onClick={() => {
                          setEditingCard(card);
                          setEditText(card.text);
                          setEditDeckId(card.deckId);
                        }}
                        className="w-8 h-8 rounded-full bg-[#F5EBD9] hover:bg-[#EBDDCA] flex items-center justify-center text-[#5A5047]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Eliminar carta"
                        disabled={busy}
                        onClick={() => {
                          if (!window.confirm('¿Eliminar esta carta oficial para todos?')) return;
                          void runAdminAction(
                            { action: 'delete_card', cardId: card.id },
                            () => 'Carta eliminada del catálogo oficial.',
                          );
                        }}
                        className="w-8 h-8 rounded-full bg-[#FAEDE8] hover:bg-[#F5DFD7] flex items-center justify-center text-[#8C3D26]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs font-extrabold">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-xl bg-[#F2E6D3] disabled:opacity-40"
                >
                  ← Anterior
                </button>
                <span>
                  Página {safePage + 1} de {totalPages} ({filteredCards.length} cartas)
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="px-3 py-1.5 rounded-xl bg-[#F2E6D3] disabled:opacity-40"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
