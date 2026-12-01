export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'no-store');
  res.redirect(
    302,
    'https://github.com/soydantelujan-ia/al-hueso/releases/download/latest-apk/al-hueso-offline.apk',
  );
}
