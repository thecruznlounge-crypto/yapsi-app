// Yapsi AI endpoint for Cloudflare Pages Functions → served at /api
// Set ONE secret in Cloudflare Pages → Settings → Variables and Secrets:
//   ANTHROPIC_API_KEY (preferred)  or  OPENAI_API_KEY
// Optional: YAPSI_MODEL to override the default model.

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
const fail = (m, s = 400) => json({ error: m }, s);
const clip = (v, n) => String(v ?? '').slice(0, n);

// Light per-isolate throttle (12 calls / minute / IP). Add real auth + quotas before a big public launch.
const hits = new Map();
function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => t > now - 60000);
  if (list.length >= 12) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const IMG = /^data:image\/(jpeg|png|webp);base64,/;

function buildPrompt(d) {
  const lang = clip(d.language || 'Spanish', 80);
  const level = clip(d.level || 'Beginner', 30);
  const action = d.action;

  if (action === 'identify') {
    return {
      system: 'You are a precise, friendly language teacher. Reply with ONE JSON object only, no markdown.',
      text:
        `Target language: ${lang}. Identify the object at normalized coordinates x,y (origin top-left) in the image, or teach the supplied English object. ` +
        `If unclear say so in "note"; never invent. Return JSON keys: word (include article if appropriate), english, pronunciation, sentence, translation (English), note (short English grammar tip). ` +
        `Selection: ${JSON.stringify(d.point ?? null)} Object: ${clip(d.object, 200)}`,
      image: d.image,
      key: 'word',
    };
  }

  if (action === 'chat') {
    const correct = d.correct !== false;
    return {
      system:
        `You are Yapsi, a warm, encouraging ${lang} conversation tutor. Learner level: ${level}. ` +
        `Keep replies short and natural (1-3 sentences in ${lang}), then a brief English gloss in parentheses. ` +
        `Saved words you may reuse: ${clip(JSON.stringify(d.words || []), 1500)}. ` +
        (correct
          ? `LISTEN CAREFULLY to the learner's latest message (it may be a speech transcript, so ignore missing punctuation/capitals). ` +
            `If it contains a real mistake in grammar, word choice, gender/agreement, conjugation, or is in English when ${lang} was expected, ` +
            `set "correction" to {"said": what they said, "better": the natural corrected ${lang} sentence, "why": one short friendly English explanation}. ` +
            `If it is fine, set "correction" to null. Never nitpick acceptable variants. `
          : `Do not correct the learner; set "correction" to null. `) +
        `Reply with ONE JSON object only: {"reply": string, "correction": object|null}.`,
      history: (Array.isArray(d.history) ? d.history : []).slice(-10)
        .filter((h) => h && (h.role === 'user' || h.role === 'assistant'))
        .map((h) => ({ role: h.role, content: clip(h.content, 2000) })),
      text: clip(d.message, 2000),
      image: d.image,
      key: 'reply',
    };
  }

  if (action === 'check') {
    return {
      system: 'You are a supportive pronunciation coach. Reply with ONE JSON object only, no markdown.',
      text:
        `Target language: ${lang}. The learner tried to say: "${clip(d.target, 300)}". ` +
        `Speech recognition heard: "${clip(d.heard, 300)}". Speech recognition is imperfect, so judge leniently on punctuation/accents in the transcript. ` +
        `Return JSON: {"ok": boolean (true if close enough), "feedback": short encouraging English sentence, "tip": one concrete pronunciation tip for the sounds they likely missed (English, may include a simple phonetic respelling) or empty string}.`,
      key: 'feedback',
    };
  }
  return null;
}

async function callAnthropic(env, p) {
  const content = [];
  if (p.image && IMG.test(p.image)) {
    const [, type, data] = p.image.match(/^data:image\/(jpeg|png|webp);base64,(.*)$/s);
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/' + type, data } });
  }
  content.push({ type: 'text', text: p.text || '…' });
  const messages = [...(p.history || []), { role: 'user', content }];
  // Anthropic requires the first message to be from the user
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.YAPSI_MODEL || 'claude-haiku-5-5', max_tokens: 600, system: p.system, messages }),
  });
  if (!r.ok) throw new Error('provider ' + r.status);
  const j = await r.json();
  return (j.content || []).map((c) => c.text || '').join('');
}

async function callOpenAI(env, p) {
  const content = [{ type: 'text', text: p.text || '…' }];
  if (p.image && IMG.test(p.image)) content.push({ type: 'image_url', image_url: { url: p.image } });
  const messages = [{ role: 'system', content: p.system }, ...(p.history || []), { role: 'user', content }];
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: env.YAPSI_MODEL || 'gpt-4o-mini', messages, response_format: { type: 'json_object' }, max_tokens: 600 }),
  });
  if (!r.ok) throw new Error('provider ' + r.status);
  const j = await r.json();
  return j.choices?.[0]?.message?.content || '';
}

function parse(text) {
  try { return JSON.parse(text); } catch {}
  const m = text.match(/\{[\s\S]*\}/);
  if (m) try { return JSON.parse(m[0]); } catch {}
  return null;
}

export async function onRequestPost({ request, env }) {
  if (Number(request.headers.get('content-length') || 0) > 5_000_000) return fail('Image too large', 413);
  if (!env.ANTHROPIC_API_KEY && !env.OPENAI_API_KEY) return fail('AI server is not configured', 503);
  let d;
  try { d = await request.json(); } catch { return fail('Invalid request'); }
  if (!d || typeof d !== 'object') return fail('Invalid request');
  if (d.image && !IMG.test(d.image)) return fail('Invalid image');
  const p = buildPrompt(d);
  if (!p) return fail('Unknown action');
  if (throttled(request.headers.get('cf-connecting-ip') || 'anon')) return fail('Please wait before another request', 429);
  try {
    const raw = env.ANTHROPIC_API_KEY ? await callAnthropic(env, p) : await callOpenAI(env, p);
    const out = parse(raw);
    if (!out || typeof out[p.key] !== 'string') return fail('Invalid AI response', 502);
    if (d.action === 'chat' && out.correction && (typeof out.correction !== 'object' || !out.correction.better)) out.correction = null;
    return json(out);
  } catch (e) {
    return fail('AI provider unavailable; check server configuration', 502);
  }
}

export const onRequestGet = () => json({ ok: true, service: 'yapsi-api' });
