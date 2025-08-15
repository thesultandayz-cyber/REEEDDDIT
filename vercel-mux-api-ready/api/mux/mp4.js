
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });

  let body = '';
  for await (const chunk of req) body += chunk;
  let payload;
  try { payload = JSON.parse(body || '{}'); } catch {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  const { assetId } = payload;
  if (!assetId) return res.status(400).json({ error: 'assetId is required' });

  const tokenId = process.env.MUX_TOKEN_ID;
  const tokenSecret = process.env.MUX_TOKEN_SECRET;
  if (!tokenId || !tokenSecret) return res.status(500).json({ error: 'MUX env vars missing' });

  const resp = await fetch(`https://api.mux.com/video/v1/assets/${assetId}/static-renditions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Basic ' + Buffer.from(`${tokenId}:${tokenSecret}`).toString('base64')
    },
    body: JSON.stringify({ resolution: 'highest' })
  });
  const data = await resp.json();
  if (!resp.ok) return res.status(resp.status).json({ error: data?.error || data });

  res.status(200).json({ ok: true });
}
