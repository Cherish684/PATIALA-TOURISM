// Patiala Tourism – small Node server for Render
// Hides the Groq API key, proxies Google News RSS (no CORS issues) and serves the website from /public.
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({ limit: '20kb' }));

const GROQ_KEY = process.env.GROQ_API_KEY;                       // set in Render → Environment
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

// ---- tiny per-IP rate limit (20 requests / minute) ----
const hits = new Map();
function limit(req, res, next) {
  const ip = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 20) return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
  recent.push(now); hits.set(ip, recent); next();
}
setInterval(() => hits.clear(), 10 * 60 * 1000).unref();

async function groq(messages, { temperature = 0.4, max_tokens = 700 } = {}) {
  if (!GROQ_KEY) throw new Error('GROQ_API_KEY is not set');
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + GROQ_KEY },
    body: JSON.stringify({ model: MODEL, messages, temperature, max_tokens }),
  });
  if (!r.ok) throw new Error('Groq error ' + r.status);
  const d = await r.json();
  return (d.choices?.[0]?.message?.content || '').trim();
}

const SYSTEM = `You are "Patiala Guide", a friendly assistant on a Patiala (Punjab, India) tourism website.
Help with Patiala places (Qila Mubarak, Sheesh Mahal, Bahadurgarh Fort, Moti Bagh, Dukh Niwaran Sahib, Kali Mata Mandir), food, shopping (phulkari, juttis, Patiala salwar), festivals, transport, stays, weather, culture, Punjabi phrases and short itineraries.
Keep answers short (under 150 words) and practical. Use simple English; reply in Hindi or Punjabi if the user writes in it.
If you are unsure about timings, prices or phone numbers, say so and suggest checking locally. For emergencies tell the user to call 112.
Politely decline questions unrelated to Patiala, Punjab or travel.`;

app.post('/api/chat', limit, async (req, res) => {
  try {
    const msgs = (Array.isArray(req.body.messages) ? req.body.messages : [])
      .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .slice(-10).map(m => ({ role: m.role, content: m.content.slice(0, 1000) }));
    if (!msgs.length) return res.status(400).json({ error: 'No message' });
    const reply = await groq([{ role: 'system', content: SYSTEM }, ...msgs]);
    res.json({ reply });
  } catch (e) { console.error(e.message); res.status(502).json({ error: 'AI service unavailable' }); }
});

const LANG = { en: 'English', hi: 'Hindi (Devanagari script)', pa: 'Punjabi (Gurmukhi script)' };
app.post('/api/translate', limit, async (req, res) => {
  try {
    const { text, from, to } = req.body || {};
    if (typeof text !== 'string' || !text.trim() || !LANG[from] || !LANG[to]) return res.status(400).json({ error: 'Bad request' });
    const out = await groq([
      { role: 'system', content: `You are a professional translator. Translate the user's text from ${LANG[from]} to ${LANG[to]}. Use natural, everyday spoken language suitable for a tourist talking to locals. Output ONLY the translation, with no quotes, notes or romanization.` },
      { role: 'user', content: text.slice(0, 1500) },
    ], { temperature: 0, max_tokens: 800 });
    res.json({ translation: out });
  } catch (e) { console.error(e.message); res.status(502).json({ error: 'Translation unavailable' }); }
});

// ---- Google News RSS (cached 5 min per query) ----
const newsCache = new Map();
const decode = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return m ? decode(m[1]) : ''; };
app.get('/api/news', limit, async (req, res) => {
  const q = String(req.query.q || 'Patiala').slice(0, 150);
  const hit = newsCache.get(q);
  if (hit && Date.now() - hit.t < 5 * 60 * 1000) return res.json({ items: hit.items });
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:30d')}&hl=en-IN&gl=IN&ceid=IN:en`;
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 PatialaTourism' } });
    if (!r.ok) throw new Error('RSS ' + r.status);
    const xml = await r.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 20).map(m => {
      const x = m[1], source = tag(x, 'source') || 'Google News';
      return { title: tag(x, 'title').replace(new RegExp(' - ' + source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), ''), link: tag(x, 'link'), source, date: tag(x, 'pubDate') };
    });
    newsCache.set(q, { t: Date.now(), items });
    res.json({ items });
  } catch (e) { console.error(e.message); res.status(502).json({ items: [], error: 'News unavailable' }); }
});

app.use(express.static(path.join(__dirname, 'public')));
app.listen(process.env.PORT || 3000, () => console.log('Patiala Tourism running'));