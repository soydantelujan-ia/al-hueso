import { timingSafeEqual } from 'node:crypto';
import {
  applyBulkAddCards,
  applyBulkImportCsv,
  applyCreateDeck,
  applyDeleteCard,
  applyDeleteDeck,
  applyEditCard,
  isBlobConfigured,
  loadManifestFromStore,
  saveManifestToStore,
} from '../_manifestStore.js';

function verifyAdminPassword(req) {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) {
    return { ok: false, status: 503, error: 'ADMIN_PASSWORD no está configurada en Vercel.' };
  }

  const provided = String(req.headers['x-admin-password'] ?? '');
  if (!provided) {
    return { ok: false, status: 401, error: 'Falta la clave de administrador.' };
  }

  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: 'Clave de administrador incorrecta.' };
  }

  return { ok: true };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const auth = verifyAdminPassword(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    if (req.method === 'GET') {
      const { manifest, source } = await loadManifestFromStore();
      return res.status(200).json({
        manifest,
        source,
        blobConfigured: isBlobConfigured(),
      });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { manifest } = await loadManifestFromStore();

    let nextManifest = manifest;
    let summary = {};

    switch (body.action) {
      case 'bulk_add_cards': {
        const result = applyBulkAddCards(manifest, {
          deckId: body.deckId,
          lines: body.lines,
          releaseNotes: body.releaseNotes,
        });
        nextManifest = result.manifest;
        summary = {
          addedCount: result.addedCount,
          skippedDuplicates: result.skippedDuplicates,
        };
        break;
      }

      case 'bulk_import_csv': {
        const result = applyBulkImportCsv(manifest, {
          csvText: body.csvText,
          defaultColor: body.defaultColor,
          releaseNotes: body.releaseNotes,
        });
        nextManifest = result.manifest;
        summary = {
          addedCount: result.addedCount,
          createdDecks: result.createdDecks,
          skippedDuplicates: result.skippedDuplicates,
          invalidRows: result.invalidRows,
        };
        break;
      }

      case 'create_deck': {
        const result = applyCreateDeck(manifest, {
          name: body.name,
          description: body.description,
          icon: body.icon,
          color: body.color,
          initialLines: body.initialLines,
        });
        nextManifest = result.manifest;
        summary = {
          deck: result.deck,
          addedCount: result.addedCount,
          skippedDuplicates: result.skippedDuplicates,
        };
        break;
      }

      case 'edit_card': {
        nextManifest = applyEditCard(manifest, {
          cardId: body.cardId,
          text: body.text,
          deckId: body.deckId,
        });
        break;
      }

      case 'delete_card': {
        nextManifest = applyDeleteCard(manifest, { cardId: body.cardId });
        break;
      }

      case 'delete_deck': {
        nextManifest = applyDeleteDeck(manifest, { deckId: body.deckId });
        break;
      }

      default:
        return res.status(400).json({ error: `Acción no soportada: ${String(body.action)}` });
    }

    const blobUrl = await saveManifestToStore(nextManifest);

    return res.status(200).json({
      ok: true,
      manifest: nextManifest,
      summary,
      blobUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error procesando solicitud admin.';
    return res.status(400).json({ error: message });
  }
}
