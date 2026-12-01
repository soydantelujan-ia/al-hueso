import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');
const decksDir = path.join(dataDir, 'decks');

const VALID_COLORS = new Set(['sage', 'terracotta', 'amber', 'coral', 'sky', 'lavender']);

function deterministicCardId(deckId, text) {
  const digest = createHash('sha256').update(`${deckId}::${text}`).digest('hex').slice(0, 8);
  return `${deckId}-${digest}`;
}

async function main() {
  const catalogRaw = await readFile(path.join(dataDir, 'catalog.json'), 'utf8');
  const catalog = JSON.parse(catalogRaw);

  if (typeof catalog.schemaVersion !== 'number' || !catalog.contentVersion) {
    throw new Error('data/catalog.json debe definir schemaVersion (número) y contentVersion (string).');
  }

  const files = (await readdir(decksDir))
    .filter((file) => file.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    throw new Error('No se encontraron archivos de mazos en data/decks/*.json');
  }

  const seenDeckIds = new Set();
  const seenCardIds = new Set();
  const decks = [];
  const cards = [];

  for (const file of files) {
    const filePath = path.join(decksDir, file);
    const raw = await readFile(filePath, 'utf8');
    const deckData = JSON.parse(raw);

    if (!deckData.id || !deckData.name || !deckData.icon) {
      throw new Error(`El mazo ${file} debe tener id, name e icon.`);
    }
    if (seenDeckIds.has(deckData.id)) {
      throw new Error(`ID de mazo duplicado: "${deckData.id}" en ${file}.`);
    }
    seenDeckIds.add(deckData.id);

    const color = VALID_COLORS.has(deckData.color) ? deckData.color : 'sage';
    const order = typeof deckData.order === 'number' ? deckData.order : decks.length + 1;
    const rawCards = Array.isArray(deckData.cards) ? deckData.cards : [];

    decks.push({
      id: String(deckData.id),
      name: String(deckData.name).trim(),
      description: deckData.description ? String(deckData.description).trim() : '',
      icon: String(deckData.icon),
      color,
      order,
    });

    for (const entry of rawCards) {
      const text = typeof entry === 'string' ? entry.trim() : String(entry?.text ?? '').trim();
      if (!text) {
        throw new Error(`Carta vacía detectada en ${file}.`);
      }

      const cardId =
        typeof entry === 'object' && entry !== null && entry.id
          ? String(entry.id).trim()
          : deterministicCardId(deckData.id, text);

      if (seenCardIds.has(cardId)) {
        throw new Error(`ID de carta duplicado: "${cardId}" en ${file}.`);
      }
      seenCardIds.add(cardId);

      cards.push({
        id: cardId,
        deckId: String(deckData.id),
        text,
      });
    }
  }

  decks.sort((a, b) => a.order - b.order);

  const hashPayload = JSON.stringify({ decks, cards });
  const contentHash = createHash('sha256').update(hashPayload).digest('hex').slice(0, 12);

  const manifest = {
    schemaVersion: catalog.schemaVersion,
    contentVersion: String(catalog.contentVersion),
    updatedAt: String(catalog.updatedAt || new Date().toISOString()),
    releaseNotes: String(catalog.releaseNotes || ''),
    contentHash,
    decks,
    cards,
  };

  const formatted = `${JSON.stringify(manifest, null, 2)}\n`;

  await mkdir(path.join(rootDir, 'public', 'decks'), { recursive: true });
  await mkdir(path.join(rootDir, 'src', 'data'), { recursive: true });

  await writeFile(path.join(rootDir, 'public', 'decks', 'manifest.json'), formatted, 'utf8');
  await writeFile(path.join(rootDir, 'src', 'data', 'bundledManifest.json'), formatted, 'utf8');

  console.log(
    `Built ${decks.length} decks, ${cards.length} cards, version ${manifest.contentVersion}, hash ${manifest.contentHash}`,
  );
}

main().catch((err) => {
  console.error('Error compilando mazos:', err);
  process.exit(1);
});
