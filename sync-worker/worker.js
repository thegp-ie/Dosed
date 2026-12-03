// Dosed family sync - Cloudflare Worker (D1 database bound as DB).
// Stores encrypted items for a "room". The phone derives the room id and the
// encryption key from the family passcode, so this server only sees
// random-looking ids and ciphertext.
//   GET  /v1/health
//   GET  /v1/rooms/:room/pull?since=SEQ           -> { items:[{id,seq,blob}], last, more }
//   POST /v1/rooms/:room/push  {items:[{id,blob}]} -> { last }
// Line comments only: the dashboard editor auto-closes block comments when pasting.
const ALLOWED_ORIGINS = [
  'https://thegp-ie.github.io',
  'http://localhost:8765', 'http://localhost:8790' // local testing
];
const MAX_ITEMS_PER_PUSH = 50;
const MAX_BLOB = 1_500_000;          // ~1.1 MB of record incl. a photo
const MAX_BODY = 8_000_000;
const MAX_ITEMS_PER_ROOM = 50_000;
const PULL_LIMIT = 200;
const ROOM_RE = /^[0-9a-f]{64}$/;
const ID_RE = /^[A-Za-z0-9:_-]{1,120}$/;

function cors(req) {
  const origin = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
function json(req, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(req) }
  });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    const url = new URL(req.url);
    const parts = url.pathname.split('/').filter(Boolean); // v1 rooms :room action
    try {
      if (parts[0] === 'v1' && parts[1] === 'health') return json(req, { ok: true });
      if (parts[0] !== 'v1' || parts[1] !== 'rooms' || parts.length !== 4) return json(req, { error: 'not found' }, 404);
      const room = parts[2];
      if (!ROOM_RE.test(room)) return json(req, { error: 'bad room' }, 400);

      if (parts[3] === 'pull' && req.method === 'GET') {
        const since = Math.max(0, parseInt(url.searchParams.get('since') || '0', 10) || 0);
        const { results } = await env.DB.prepare(
          'SELECT id, seq, blob FROM items WHERE room = ?1 AND seq > ?2 ORDER BY seq LIMIT ?3'
        ).bind(room, since, PULL_LIMIT + 1).all();
        const more = results.length > PULL_LIMIT;
        const items = more ? results.slice(0, PULL_LIMIT) : results;
        const last = items.length ? items[items.length - 1].seq : since;
        return json(req, { items, last, more });
      }

      if (parts[3] === 'push' && req.method === 'POST') {
        const len = parseInt(req.headers.get('Content-Length') || '0', 10);
        if (len > MAX_BODY) return json(req, { error: 'too large' }, 413);
        const body = await req.json().catch(() => null);
        const items = body && Array.isArray(body.items) ? body.items : null;
        if (!items || !items.length || items.length > MAX_ITEMS_PER_PUSH) return json(req, { error: 'bad items' }, 400);
        for (const it of items) {
          if (!it || !ID_RE.test(String(it.id)) || typeof it.blob !== 'string' || it.blob.length > MAX_BLOB) {
            return json(req, { error: 'bad item' }, 400);
          }
        }
        const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM items WHERE room = ?1').bind(room).first();
        if (count && count.n + items.length > MAX_ITEMS_PER_ROOM) return json(req, { error: 'room full' }, 507);
        // One atomic batch: each item gets the next sequence number for the room
        const stmts = [env.DB.prepare('INSERT INTO rooms (room, seq) VALUES (?1, 0) ON CONFLICT(room) DO NOTHING').bind(room)];
        for (const it of items) {
          stmts.push(env.DB.prepare('UPDATE rooms SET seq = seq + 1 WHERE room = ?1').bind(room));
          stmts.push(env.DB.prepare(
            `INSERT INTO items (room, id, seq, blob) VALUES (?1, ?2, (SELECT seq FROM rooms WHERE room = ?1), ?3)
             ON CONFLICT(room, id) DO UPDATE SET seq = excluded.seq, blob = excluded.blob`
          ).bind(room, String(it.id), it.blob));
        }
        await env.DB.batch(stmts);
        const row = await env.DB.prepare('SELECT seq FROM rooms WHERE room = ?1').bind(room).first();
        return json(req, { last: row ? row.seq : 0 });
      }
      return json(req, { error: 'not found' }, 404);
    } catch (e) {
      return json(req, { error: 'server error' }, 500);
    }
  }
};
