
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET' });

  const url = new URL(req.url, 'http://localhost');
  const id = url.searchParams.get('id');
  if (!id) return res.status(400).json({ error: 'id is required' });

  const tokenId = process.env.MUX_TOKEN_ID;
  const tokenSecret = process.env.MUX_TOKEN_SECRET;
  if (!tokenId || !tokenSecret) return res.status(500).json({ error: 'MUX env vars missing' });

  const resp = await fetch('https://api.mux.com/video/v1/assets/' + id, {
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${tokenId}:${tokenSecret}`).toString('base64')
    }
  });
  const data = await resp.json();
  if (!resp.ok) return res.status(resp.status).json({ error: data?.error || data });

  const asset = data.data;
  const playbackId = asset?.playback_ids?.[0]?.id || null;
  const hls = playbackId ? `https://stream.mux.com/${playbackId}.m3u8` : null;

  let mp4 = null, staticStatus = 'disabled';
  const sr = asset.static_renditions;
  if (Array.isArray(sr)) {
    const ready = sr.find(r => r.ext === 'mp4' && r.status === 'ready');
    staticStatus = ready ? 'ready' : (sr.find(r => r.ext === 'mp4')?.status || 'preparing');
    if (ready && playbackId) mp4 = `https://stream.mux.com/${playbackId}/${ready.name}`;
  } else if (sr && typeof sr === 'object') {
    staticStatus = sr.status || 'preparing';
    if (sr.status === 'ready' && playbackId) mp4 = `https://stream.mux.com/${playbackId}/capped-1080p.mp4`;
  }

  res.status(200).json({
    status: asset.status,
    assetId: asset.id,
    playbackId, hls,
    static_renditions_status: staticStatus,
    mp4
  });
}
