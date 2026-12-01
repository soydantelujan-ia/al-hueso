import { loadManifestFromStore } from './_manifestStore.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { manifest } = await loadManifestFromStore();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    if (req.method === 'HEAD') {
      return res.status(200).end();
    }
    return res.status(200).json(manifest);
  } catch (err) {
    console.error('GET /api/decks failed:', err);
    return res.status(500).json({ error: 'No se pudo cargar el catálogo de mazos.' });
  }
}
