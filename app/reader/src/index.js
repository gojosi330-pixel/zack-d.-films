// The clinic app's paper reader: passes a picture to Cloudflare Workers AI and returns the answer. It stores and logs nothing.
// Only the clinic's founder and admins may use it: the caller's sign-in token must be able to read a place in the clinic's database that only they can read.
const DB = 'https://dubai-clinic-e7488-default-rtdb.europe-west1.firebasedatabase.app';
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400', 'cache-control': 'no-store' };
const out = (status, o) => Response.json(o, { status, headers: H });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
    if (req.method !== 'POST') return out(405, { error: 'dubai-clinic-reader' });
    const t = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t)) return out(401, { error: 'auth' });
    let s = 0;
    try { s = (await fetch(`${DB}/files/aikey/t.json?auth=${t}`)).status; } catch {}
    if (s !== 200) return out(s === 401 || s === 403 ? 401 : 502, { error: 'auth' });
    let q;
    try { q = await req.json(); } catch { return out(400, { error: 'body' }); }
    if (q.ping) return out(200, { ok: 1, ai: !!env.AI });
    // open models only, so that this can never call a paid one
    if (!/^@cf\/(qwen|google|mistralai|meta)\/[\w.-]+$/.test(q.model || '') || !Array.isArray(q.messages)) return out(400, { error: 'body' });
    try {
      const r = await env.AI.run(q.model, { messages: q.messages, max_completion_tokens: 6000, temperature: 0, ...(q.effort ? { reasoning_effort: q.effort } : {}) });
      const text = r?.choices?.[0]?.message?.content ?? r?.response ?? '';
      return out(200, { text: typeof text === 'string' ? text : JSON.stringify(text) });
    } catch (e) {
      const m = String(e?.message || e);
      return out(/4006|3036|neurons|allocation/i.test(m) ? 429 : 500, { error: m.slice(0, 200) });
    }
  },
};
