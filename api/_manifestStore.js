import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { list, put } from '@vercel/blob';

const BLOB_PATHNAME = 'al-hueso/manifest.json';
const VALID_COLORS = new Set(['sage', 'terracotta', 'amber', 'coral', 'sky', 'lavender']);

export function normalizeTextKey(text) {
  return String(text ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function slugify(value, fallback = 'mazo') {
  const clean = String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return clean || fallback;
}

export function bumpPatchVersion(version) {
  const parts = String(version || '1.0.0')
    .split('.')
    .map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n) || n < 0)) {
    return '1.0.1';
  }
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

export function recomputeManifest(manifest, releaseNotes) {
  const decks = [...manifest.decks].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const cards = manifest.cards.map((c) => ({
    id: String(c.id),
    deckId: String(c.deckId),
    text: String(c.text).trim(),
  }));

  const contentHash = createHash('sha256')
    .update(JSON.stringify({ decks, cards }))
    .digest('hex')
    .slice(0, 12);

  return {
    schemaVersion: manifest.schemaVersion ?? 1,
    contentVersion: bumpPatchVersion(manifest.contentVersion),
    updatedAt: new Date().toISOString(),
    releaseNotes: releaseNotes?.trim() || manifest.releaseNotes || '',
    contentHash,
    decks,
    cards,
  };
}

function makeUniqueCardId(deckId, text, seenIds) {
  const baseHash = createHash('sha256').update(`${deckId}::${text}`).digest('hex').slice(0, 8);
  let candidate = `${deckId}-${baseHash}`;
  let suffix = 2;
  while (seenIds.has(candidate)) {
    candidate = `${deckId}-${baseHash}-${suffix}`;
    suffix += 1;
  }
  seenIds.add(candidate);
  return candidate;
}

function makeUniqueDeckId(name, existingIds) {
  const base = slugify(name, 'categoria');
  let candidate = base;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function parseRawLines(rawText) {
  return String(rawText ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));
}

export function applyBulkAddCards(manifest, { deckId, lines, releaseNotes }) {
  const targetDeck = manifest.decks.find((d) => d.id === deckId);
  if (!targetDeck) {
    throw new Error(`El mazo "${deckId}" no existe.`);
  }

  const parsed = Array.isArray(lines)
    ? lines
        .map((l) => String(l ?? '').trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'))
    : parseRawLines(lines);

  if (parsed.length === 0) {
    throw new Error('No se detectaron preguntas válidas para agregar.');
  }

  const seenCardIds = new Set(manifest.cards.map((c) => c.id));
  const seenTextKeys = new Set(manifest.cards.map((c) => normalizeTextKey(c.text)));

  const addedCards = [];
  let skippedDuplicates = 0;

  for (const rawLine of parsed) {
    const cleanText = rawLine.replace(/\s+/g, ' ').trim();
    const key = normalizeTextKey(cleanText);
    if (!cleanText || seenTextKeys.has(key)) {
      skippedDuplicates += 1;
      continue;
    }
    seenTextKeys.add(key);
    addedCards.push({
      id: makeUniqueCardId(deckId, cleanText, seenCardIds),
      deckId,
      text: cleanText,
    });
  }

  if (addedCards.length === 0) {
    throw new Error(
      `Todas las preguntas (${skippedDuplicates}) ya existían en la base de datos.`,
    );
  }

  const nextManifest = recomputeManifest(
    { ...manifest, cards: [...manifest.cards, ...addedCards] },
    releaseNotes || `Carga masiva: +${addedCards.length} preguntas en ${targetDeck.name}.`,
  );

  return {
    manifest: nextManifest,
    addedCount: addedCards.length,
    skippedDuplicates,
  };
}

function splitCsvLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Support quoted CSV or semicolon/comma separated `deck,question`
  const sep = trimmed.includes(';') && !trimmed.includes(',') ? ';' : ',';
  const idx = trimmed.indexOf(sep);
  if (idx <= 0) return null;

  const stripQuotes = (s) => s.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim();
  const deckCol = stripQuotes(trimmed.slice(0, idx));
  const textCol = stripQuotes(trimmed.slice(idx + 1));
  if (!deckCol || !textCol) return null;
  return { deckCol, textCol };
}

export function applyBulkImportCsv(manifest, { csvText, defaultColor = 'amber', releaseNotes }) {
  const rawLines = parseRawLines(csvText);
  if (rawLines.length === 0) {
    throw new Error('El contenido CSV está vacío.');
  }

  // Skip optional header row (`mazo,pregunta` or `deck,text`)
  const firstParsed = splitCsvLine(rawLines[0]);
  const startIdx =
    firstParsed &&
    /^(mazo|deck|categoria|categoría)$/i.test(firstParsed.deckCol) &&
    /^(pregunta|text|afirmacion|afirmación|carta)$/i.test(firstParsed.textCol)
      ? 1
      : 0;

  const decks = [...manifest.decks];
  const deckIdSet = new Set(decks.map((d) => d.id));
  const lookupByNameOrId = new Map();
  for (const d of decks) {
    lookupByNameOrId.set(d.id.toLowerCase(), d.id);
    lookupByNameOrId.set(normalizeTextKey(d.name), d.id);
    lookupByNameOrId.set(slugify(d.name), d.id);
  }

  const seenCardIds = new Set(manifest.cards.map((c) => c.id));
  const seenTextKeys = new Set(manifest.cards.map((c) => normalizeTextKey(c.text)));

  const addedCards = [];
  let createdDecks = 0;
  let skippedDuplicates = 0;
  let invalidRows = 0;

  for (let i = startIdx; i < rawLines.length; i += 1) {
    const row = splitCsvLine(rawLines[i]);
    if (!row) {
      invalidRows += 1;
      continue;
    }

    const deckKey = normalizeTextKey(row.deckCol);
    const deckSlug = slugify(row.deckCol);
    let targetDeckId = lookupByNameOrId.get(deckKey) || lookupByNameOrId.get(deckSlug);

    if (!targetDeckId) {
      targetDeckId = makeUniqueDeckId(row.deckCol, deckIdSet);
      deckIdSet.add(targetDeckId);
      const newDeck = {
        id: targetDeckId,
        name: row.deckCol,
        description: '',
        icon: '🎯',
        color: VALID_COLORS.has(defaultColor) ? defaultColor : 'amber',
        order: decks.length + 1,
      };
      decks.push(newDeck);
      lookupByNameOrId.set(targetDeckId.toLowerCase(), targetDeckId);
      lookupByNameOrId.set(deckKey, targetDeckId);
      lookupByNameOrId.set(deckSlug, targetDeckId);
      createdDecks += 1;
    }

    const cleanText = row.textCol.replace(/\s+/g, ' ').trim();
    const textKey = normalizeTextKey(cleanText);
    if (!cleanText || seenTextKeys.has(textKey)) {
      skippedDuplicates += 1;
      continue;
    }

    seenTextKeys.add(textKey);
    addedCards.push({
      id: makeUniqueCardId(targetDeckId, cleanText, seenCardIds),
      deckId: targetDeckId,
      text: cleanText,
    });
  }

  if (addedCards.length === 0) {
    throw new Error(
      `No se agregaron preguntas nuevas (duplicadas: ${skippedDuplicates}, filas inválidas: ${invalidRows}).`,
    );
  }

  const nextManifest = recomputeManifest(
    { ...manifest, decks, cards: [...manifest.cards, ...addedCards] },
    releaseNotes ||
      `Importación masiva CSV: +${addedCards.length} preguntas${createdDecks ? ` y +${createdDecks} categorías` : ''}.`,
  );

  return {
    manifest: nextManifest,
    addedCount: addedCards.length,
    createdDecks,
    skippedDuplicates,
    invalidRows,
  };
}

export function applyCreateDeck(manifest, { name, description = '', icon = '🎯', color = 'sage', initialLines = '' }) {
  const cleanName = String(name ?? '').trim();
  if (!cleanName) {
    throw new Error('El nombre de la categoría es obligatorio.');
  }

  const duplicate = manifest.decks.find(
    (d) => normalizeTextKey(d.name) === normalizeTextKey(cleanName),
  );
  if (duplicate) {
    throw new Error(`Ya existe una categoría llamada "${duplicate.name}".`);
  }

  const existingIds = new Set(manifest.decks.map((d) => d.id));
  const id = makeUniqueDeckId(cleanName, existingIds);

  const newDeck = {
    id,
    name: cleanName,
    description: String(description ?? '').trim(),
    icon: String(icon || '🎯'),
    color: VALID_COLORS.has(color) ? color : 'sage',
    order: manifest.decks.length + 1,
  };

  let nextManifest = {
    ...manifest,
    decks: [...manifest.decks, newDeck],
  };

  const lines = parseRawLines(initialLines);
  let addedCount = 0;
  let skippedDuplicates = 0;

  if (lines.length > 0) {
    const res = applyBulkAddCards(nextManifest, {
      deckId: id,
      lines,
      releaseNotes: `Nueva categoría "${cleanName}" con ${lines.length} preguntas.`,
    });
    nextManifest = res.manifest;
    addedCount = res.addedCount;
    skippedDuplicates = res.skippedDuplicates;
  } else {
    nextManifest = recomputeManifest(nextManifest, `Nueva categoría creada: ${cleanName}.`);
  }

  return {
    manifest: nextManifest,
    deck: newDeck,
    addedCount,
    skippedDuplicates,
  };
}

export function applyEditCard(manifest, { cardId, text, deckId }) {
  const cleanText = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!cleanText) {
    throw new Error('El texto de la carta no puede quedar vacío.');
  }
  const targetDeck = manifest.decks.find((d) => d.id === deckId);
  if (!targetDeck) {
    throw new Error('La categoría seleccionada no existe.');
  }

  let found = false;
  const nextCards = manifest.cards.map((c) => {
    if (c.id !== cardId) return c;
    found = true;
    return { ...c, text: cleanText, deckId };
  });

  if (!found) {
    throw new Error('No se encontró la carta a editar.');
  }

  return recomputeManifest({ ...manifest, cards: nextCards }, 'Actualización de carta oficial.');
}

export function applyDeleteCard(manifest, { cardId }) {
  const nextCards = manifest.cards.filter((c) => c.id !== cardId);
  if (nextCards.length === manifest.cards.length) {
    throw new Error('No se encontró la carta a eliminar.');
  }
  return recomputeManifest({ ...manifest, cards: nextCards }, 'Carta eliminada del catálogo.');
}

export function applyDeleteDeck(manifest, { deckId }) {
  if (manifest.decks.length <= 1) {
    throw new Error('No podés eliminar el último mazo del catálogo.');
  }
  const nextDecks = manifest.decks.filter((d) => d.id !== deckId);
  if (nextDecks.length === manifest.decks.length) {
    throw new Error('No se encontró el mazo a eliminar.');
  }
  const nextCards = manifest.cards.filter((c) => c.deckId !== deckId);
  return recomputeManifest(
    { ...manifest, decks: nextDecks, cards: nextCards },
    'Categoría eliminada del catálogo.',
  );
}

export async function loadBundledManifest() {
  const candidates = [
    new URL('../src/data/bundledManifest.json', import.meta.url),
    path.join(process.cwd(), 'src', 'data', 'bundledManifest.json'),
    path.join(process.cwd(), 'public', 'decks', 'manifest.json'),
  ];

  for (const target of candidates) {
    try {
      const raw = await readFile(target, 'utf8');
      return JSON.parse(raw);
    } catch {
      // Try next fallback path
    }
  }
  throw new Error('No se encontró el manifiesto base embebido.');
}

export function isBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function loadManifestFromStore() {
  if (isBlobConfigured()) {
    try {
      const result = await list({ prefix: BLOB_PATHNAME, limit: 1 });
      const blob = result.blobs.find((b) => b.pathname === BLOB_PATHNAME) ?? result.blobs[0];
      if (blob?.url) {
        const res = await fetch(`${blob.url}?ts=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.decks) && Array.isArray(data.cards)) {
            return { manifest: data, source: 'blob' };
          }
        }
      }
    } catch (err) {
      console.error('Error leyendo Vercel Blob, usando fallback embebido:', err);
    }
  }

  const bundled = await loadBundledManifest();
  return { manifest: bundled, source: 'bundled' };
}

export async function saveManifestToStore(manifest) {
  if (!isBlobConfigured()) {
    throw new Error(
      'Falta BLOB_READ_WRITE_TOKEN en Vercel. Conectá Vercel Blob al proyecto para guardar cambios.',
    );
  }

  const serialized = `${JSON.stringify(manifest, null, 2)}\n`;
  const uploaded = await put(BLOB_PATHNAME, serialized, {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: 10,
  });

  return uploaded.url;
}
