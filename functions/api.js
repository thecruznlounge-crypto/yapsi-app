// Yapsi AI endpoint — runs at /api on Cloudflare (Worker via worker.js, or Pages Functions).
//
// Secrets / variables (Cloudflare → your project → Settings → Variables and Secrets):
//   ANTHROPIC_API_KEY  (preferred)  or  OPENAI_API_KEY        — required
//   YAPSI_MODEL                                                 — optional model override
//   TURNSTILE_SITEKEY + TURNSTILE_SECRET                        — optional bot check (recommended)
//   ALLOWED_ORIGINS    comma list, e.g. "https://yapsi.app"     — optional, defaults below
// Bindings (wrangler.jsonc): RL rate limiter (per IP / minute); optional KV "USAGE" for a daily cap.

const DEFAULT_ORIGINS = [
  'https://yapsi.app',
  'https://www.yapsi.app',
  'https://yapsi-app.mypwastore.workers.dev',
  'http://localhost:8765',
];
const DAILY_CAP = 150; // AI calls per IP per day (only enforced when a USAGE KV namespace is bound)

const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
const fail = (m, s = 400, extra) => json({ error: m }, s, extra);
const clip = (v, n) => String(v ?? '').slice(0, n);
const IMG = /^data:image\/(jpeg|png|webp);base64,/;

// ---------- abuse protection ----------
const hits = new Map();
function memThrottle(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => t > now - 60000);
  if (list.length >= 12) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
async function throttled(env, ip) {
  if (env.RL?.limit) {
    try {
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return true;
    } catch (e) {}
  }
  return memThrottle(ip);
}
async function overDailyCap(env, ip) {
  if (!env.USAGE) return false;
  const key = 'u:' + new Date().toISOString().slice(0, 10) + ':' + ip;
  const n = Number((await env.USAGE.get(key)) || 0);
  if (n >= DAILY_CAP) return true;
  await env.USAGE.put(key, String(n + 1), { expirationTtl: 90000 });
  return false;
}
function originOk(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const allowed = env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()) : DEFAULT_ORIGINS;
  return allowed.includes(origin) || origin === new URL(request.url).origin;
}

// Signed "verified human" cookie so Turnstile runs once per 12h, not on every call.
const enc = new TextEncoder();
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]);
}
async function passOk(request, env) {
  const m = (request.headers.get('cookie') || '').match(/yapsi_pass=(\d+)\.([\w-]+)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return (await hmac(env.TURNSTILE_SECRET, m[1])) === m[2];
}
async function verifyTurnstile(env, token, ip) {
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  return (await r.json().catch(() => ({}))).success === true;
}
async function passCookie(env) {
  const exp = String(Date.now() + 12 * 3600e3);
  return `yapsi_pass=${exp}.${await hmac(env.TURNSTILE_SECRET, exp)}; Path=/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict`;
}

// ---------- prompts ----------
const MARKS = (d) =>
  d.marked
    ? `The user marked what they mean on the image with yellow numbered marks: a small circle = that spot; a traced outline = exactly the region inside it. Name precisely what is marked at that scale: if an outline surrounds only PART of an object (e.g. a car door, a shoe lace, a cup handle), name that part, not the whole object; if it surrounds the whole object, name the whole object. Ignore the marks themselves. `
    : '';
const CHARS = (lang) =>
  /mandarin|chinese/i.test(lang)
    ? `chars (array of [character, its pinyin with tone mark] for every Chinese character of word, in order), `
    : /japanese/i.test(lang)
      ? `chars (array of [kanji or kanji group, its reading in romaji] for each kanji in word, in order; [] if no kanji), `
      : '';
const COLOR_SET = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black', 'white', 'gray'];
const COLORS_ASK = (lang, native) =>
  `color (the object's main color, exactly one of: ${COLOR_SET.join(', ')}; "" if it has no single main color), ` +
  `color_phrase (the object together with its color in ${lang}, natural word order and agreement, e.g. Spanish "la taza roja"; "" if no color), ` +
  `color_native (that same phrase in ${native}), `;
function cleanColor(o) {
  if (!o || typeof o !== 'object') return;
  if (!COLOR_SET.includes(o.color)) {
    delete o.color;
    delete o.color_phrase;
    delete o.color_native;
  } else {
    o.color_phrase = clip(o.color_phrase, 160);
    o.color_native = clip(o.color_native, 160);
  }
}
function buildPrompt(d) {
  const lang = clip(d.language || 'Spanish', 80);
  const native = clip(d.native || 'English', 80);
  const level = clip(d.level || 'Beginner', 30);
  const KID = d.kid ? ' The learner may be a child: keep everything simple, playful, warm and age-appropriate; never mature topics.' : '';

  if (d.action === 'identify') {
    const multi = d.all === true || (Array.isArray(d.points) && d.points.length > 1);
    if (multi) {
      const pts = (d.points || []).slice(0, 6).map((p) => ({ x: +p.x || 0, y: +p.y || 0, ...(Array.isArray(p.box) ? { box: p.box.slice(0, 4).map(Number), traced: true } : {}) }));
      return {
        system: 'You are a precise, friendly language teacher. Reply with ONE JSON object only, no markdown.',
        text:
          `Target language: ${lang}. Learner's own language: ${native}. ` +
          (d.all
            ? `Find up to 6 distinct, clearly visible everyday objects in the image (most prominent first). `
            : MARKS(d) + `Identify what is marked by EACH numbered mark, in number order (normalized centers/boxes, origin top-left): ${JSON.stringify(pts)}. `) +
          `Never invent objects you cannot see. For each object return: word (${lang}, with article if appropriate), ` +
          `english (lowercase English name, used as an ID), native_word (name in ${native}), pronunciation (easy respelling for a ${native} speaker), ${CHARS(lang)}${COLORS_ASK(lang, native)}` +
          `sentence (short natural ${lang} sentence using it), translation (sentence in ${native}), note (one short tip in ${native}), ` +
          `category (one of: kitchen, home, outside, food, clothes, animal, nature, other), x and y (normalized center of the object, 0-1). Return {"items": [ ... ]} in the same order${d.all ? '' : ' as the points'}.`,
        image: d.image,
        valid: (o) => Array.isArray(o.items) && o.items.length > 0 && o.items.every((i) => i && typeof i.word === 'string'),
      };
    }
    return {
      system: 'You are a precise, friendly language teacher. Reply with ONE JSON object only, no markdown.',
      text:
        `Target language: ${lang}. Learner's own language: ${native}. ` +
        MARKS(d) +
        `Identify the object (or part) at the selection below (normalized, origin top-left; a box means a traced region), or teach the supplied object. ` +
        `If unclear say so in "note"; never invent. Return JSON keys: word (${lang}, include article if appropriate), ` +
        `english (the object's name in English, lowercase, used as an ID), pronunciation (easy respelling for a ${native} speaker), ${CHARS(lang)}${d.image ? COLORS_ASK(lang, native) : ''}` +
        `sentence (short natural everyday ${lang} sentence using the word), translation (that sentence in ${native}), ` +
        `native_word (the object's name in ${native}, with article if natural), category (one of: kitchen, home, outside, food, clothes, animal, nature, other), note (one short grammar/usage tip written in ${native}). ` +
        `Selection: ${JSON.stringify(d.point ?? null)} Object: ${clip(d.object, 200)}`,
      image: d.image,
      key: 'word',
    };
  }

  if (d.action === 'chat') {
    const correct = d.correct !== false;
    const routes = d.routes !== false;
    return {
      system:
        `You are Yapsi, a warm, encouraging ${lang} conversation tutor. The learner's own language is ${native}. Level: ${level}.${KID} ` +
        `Keep replies short and natural (1-3 sentences in ${lang}), then a brief ${native} gloss in parentheses. ` +
        `Saved words you may reuse: ${clip(JSON.stringify(d.words || []), 1500)}. ` +
        (correct
          ? `LISTEN CAREFULLY to the learner's latest message (it may be a speech transcript, so ignore missing punctuation/capitals). ` +
            `If it contains a real mistake in grammar, word choice, gender/agreement, conjugation, or is in ${native} when ${lang} was expected, ` +
            `set "correction" to {"said": what they said, "better": the natural corrected ${lang} sentence, "why": one short friendly explanation in ${native}}. ` +
            `If it is fine, set "correction" to null. Never nitpick acceptable variants. `
          : `Do not correct the learner; set "correction" to null. `) +
        (routes
          ? `OTHER ROUTES: like a local who knows several roads to the same place, set "routes" to 2-3 OTHER natural ways a native ${lang} speaker ` +
            `would say what the learner meant (build on the corrected version if there was a mistake), ordered from casual to formal: ` +
            `[{"say": the ${lang} phrase, "style": "casual"|"everyday"|"formal", "note": a very short ${native} hint on when locals use it}]. ` +
            `Each must really differ from the learner's sentence and from "better", sound like real everyday speech (not textbook), and suit a ${level} learner. ` +
            `If the learner's message is too short to vary (e.g. "ok", "yes", one word), set "routes" to []. `
          : `Set "routes" to []. `) +
        `Reply with ONE JSON object only: {"reply": string, "correction": object|null, "routes": array}.`,
      max: routes ? 900 : 600,
      history: (Array.isArray(d.history) ? d.history : [])
        .slice(-10)
        .filter((h) => h && (h.role === 'user' || h.role === 'assistant'))
        .map((h) => ({ role: h.role, content: clip(h.content, 2000) })),
      text: clip(d.message, 2000),
      image: d.image,
      key: 'reply',
    };
  }

  if (d.action === 'check') {
    return {
      system: 'You are a supportive pronunciation coach. Reply with ONE JSON object only, no markdown.',
      text:
        `Target language: ${lang}. The learner speaks ${native}. They tried to say: "${clip(d.target, 300)}". ` +
        `Speech recognition heard: "${clip(d.heard, 300)}". Speech recognition is imperfect, so judge leniently on punctuation/accents. ` +
        `Return JSON: {"ok": boolean (true if close enough), "feedback": short encouraging sentence in ${native}, ` +
        `"tip": one concrete pronunciation tip in ${native} (may include a simple respelling) or empty string}.`,
      key: 'feedback',
    };
  }
  if (d.action === 'story') {
    const words = (Array.isArray(d.words) ? d.words : []).slice(0, 6).map((w) => clip(w, 40));
    return {
      system: 'You write short, fun graded-reader stories for language learners. Reply with ONE JSON object only, no markdown.' + KID,
      text:
        `Write a short, funny, warm story in ${lang} for a ${level} learner, starring these objects as characters or props: ${words.join(', ') || 'everyday objects'}. ` +
        `6 to 8 short lines, simple grammar for the level, use each object word at least once. ` +
        `Return {"title": string (${lang}), "lines": [{"t": line in ${lang}, "tr": translation in ${native}}]}.`,
      valid: (o) => typeof o.title === 'string' && Array.isArray(o.lines) && o.lines.length > 0,
    };
  }
  if (d.action === 'culture') {
    return {
      system: 'You share accurate, friendly cultural notes for language learners. Reply with ONE JSON object only, no markdown.' + KID,
      text:
        `Learning ${lang}. Word: "${clip(d.word, 80)}" (${clip(d.english, 80)}). Give one short, true, interesting cultural note about this thing ` +
        `where ${lang} is spoken (customs, etiquette, everyday life), written in ${native}, plus one useful related phrase in ${lang} with its ${native} meaning. ` +
        `Avoid stereotypes. Return {"fact": string, "phrase": string, "meaning": string}.`,
      key: 'fact',
    };
  }
  if (d.action === 'grade') {
    return {
      system: 'You are a kind, honest language coach grading a role-play. Reply with ONE JSON object only, no markdown.' + KID,
      text:
        `Scene: ${clip(d.scene, 120)}. Target language ${lang}, learner level ${level}. Transcript (learner = user): ` +
        `${clip(JSON.stringify((Array.isArray(d.history) ? d.history : []).slice(-16)), 6000)}. ` +
        `Grade how well the learner handled the scene. Return {"score": 1-5 integer, "good": one encouraging sentence in ${native}, ` +
        `"improve": one specific tip in ${native}, "phrases": [up to 3 useful ${lang} phrases for this scene]}.`,
      valid: (o) => Number.isFinite(+o.score) && typeof o.good === 'string',
    };
  }
  if (d.action === 'conjunctions') {
    return {
      system: 'You are a friendly language teacher. Reply with ONE JSON object only, no markdown.',
      text:
        `Level: ${level}. Write 5 short everyday ${lang} sentences that join two ideas with a conjunction ` +
        `(use and, but, because, so, or — one each — in natural ${lang}). Split each as a = first part, c = the joining word exactly as written, b = second part ` +
        `(so that a + c + b reads as the full sentence). Add concept (and|but|because|so|or) and translation (full sentence in ${native}). ` +
        `Return {"items":[{"a":string,"c":string,"b":string,"concept":string,"translation":string}]}.`,
      valid: (o) => Array.isArray(o.items) && o.items.length > 0 && o.items.every((i) => i && typeof i.c === 'string' && typeof i.a === 'string'),
    };
  }
  if (d.action === 'placement') {
    return {
      system: 'You write fair language placement tests. Reply with ONE JSON object only, no markdown.',
      text:
        `Write 4 multiple-choice questions testing ${lang} for a ${native} speaker, getting harder: ` +
        `1 beginner-intermediate (common verb conjugation), 1 intermediate (past tense or agreement in context), ` +
        `1 upper-intermediate (natural phrasing / idiom), 1 advanced (reading a short ${lang} sentence and choosing its meaning). ` +
        `Write instructions in ${native}; put the tested material in ${lang}. Exactly 4 short options each, one clearly correct. ` +
        `Return {"questions":[{"q": string, "options": [4 strings], "answer": index 0-3}]}.`,
      valid: (o) =>
        Array.isArray(o.questions) &&
        o.questions.every((q) => typeof q.q === 'string' && Array.isArray(q.options) && q.options.length === 4 && q.answer >= 0 && q.answer < 4),
    };
  }
  return null;
}

// ---------- providers ----------
async function callAnthropic(env, p) {
  const content = [];
  if (p.image && IMG.test(p.image)) {
    const [, type, data] = p.image.match(/^data:image\/(jpeg|png|webp);base64,(.*)$/s);
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/' + type, data } });
  }
  content.push({ type: 'text', text: p.text || '…' });
  const messages = [...(p.history || []), { role: 'user', content }];
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.YAPSI_MODEL || 'claude-haiku-5-5', max_tokens: p.max || 600, system: p.system, messages }),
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
    body: JSON.stringify({ model: env.YAPSI_MODEL || 'gpt-4o-mini', messages, response_format: { type: 'json_object' }, max_tokens: p.max || 600 }),
  });
  if (!r.ok) throw new Error('provider ' + r.status);
  const j = await r.json();
  return j.choices?.[0]?.message?.content || '';
}
function parse(text) {
  try {
    return JSON.parse(text);
  } catch {}
  const m = text.match(/\{[\s\S]*\}/);
  if (m)
    try {
      return JSON.parse(m[0]);
    } catch {}
  return null;
}

// ---------- natural voice for languages phones can't speak (Haitian Creole) ----------
async function tts(env, d, ip) {
  if (!env.OPENAI_API_KEY) return fail('Cloud voice not available', 501);
  const text = clip(d.text, 400);
  const language = clip(d.language || 'Haitian Creole', 60);
  if (!text) return fail('Nothing to say');
  if (await throttled(env, ip)) return fail('Slow down a little — try again in a minute', 429);
  const r = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: env.YAPSI_TTS_MODEL || 'gpt-4o-mini-tts',
      voice: env.YAPSI_TTS_VOICE || 'coral',
      input: text,
      response_format: 'mp3',
      instructions:
        `Speak ONLY in ${language}, as a native speaker from ${/haitian/i.test(language) ? 'Port-au-Prince, Haiti' : 'the region where it is spoken'} would. ` +
        (/haitian/i.test(language)
          ? 'This is Haitian Creole (Kreyòl ayisyen), not Spanish and not French: read every word by Kreyòl spelling. ' +
            'Every written letter is pronounced: final consonants are said (lòt, pat, konnen), e is always "ay" as in café, è is "eh", ò is "aw", ou is "oo", ' +
            'an/en/on are nasal, g is always hard, s is always "s", ch is "sh", j is "zh", r is soft. Warm, clear, unhurried classroom pace.'
          : 'Clear, natural, unhurried classroom pace.'),
    }),
  });
  if (!r.ok) return fail('Voice unavailable right now', 502);
  const buf = new Uint8Array(await r.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return json({ audio: 'data:audio/mpeg;base64,' + btoa(bin) });
}

// ---------- handler ----------
export async function onRequestPost({ request, env }) {
  if (!originOk(request, env)) return fail('Forbidden', 403);
  if (Number(request.headers.get('content-length') || 0) > 3_000_000) return fail('Image too large', 413);
  if (!env.ANTHROPIC_API_KEY && !env.OPENAI_API_KEY) return fail('AI server is not configured', 503);
  const ip = request.headers.get('cf-connecting-ip') || 'anon';

  // Optional Turnstile bot check
  let setCookie;
  if (env.TURNSTILE_SECRET && env.TURNSTILE_SITEKEY && !(await passOk(request, env))) {
    const token = request.headers.get('x-turnstile');
    if (!token || !(await verifyTurnstile(env, token, ip)))
      return json({ error: 'Verification required', sitekey: env.TURNSTILE_SITEKEY }, 401);
    setCookie = await passCookie(env);
  }

  let d;
  try {
    d = await request.json();
  } catch {
    return fail('Invalid request');
  }
  if (!d || typeof d !== 'object') return fail('Invalid request');
  if (d.image && !IMG.test(d.image)) return fail('Invalid image');
  if (d.action === 'tts') return tts(env, d, ip);
  const p = buildPrompt(d);
  if (!p) return fail('Unknown action');
  if (await throttled(env, ip)) return fail('Slow down a little — try again in a minute', 429);
  if (await overDailyCap(env, ip)) return fail('Daily AI limit reached — offline words still work. Back tomorrow!', 429);

  const extra = setCookie ? { 'Set-Cookie': setCookie } : {};
  try {
    const raw = env.ANTHROPIC_API_KEY ? await callAnthropic(env, p) : await callOpenAI(env, p);
    const out = parse(raw);
    if (!out || (p.valid ? !p.valid(out) : typeof out[p.key] !== 'string')) return fail('Invalid AI response', 502, extra);
    if (d.action === 'chat' && out.correction && (typeof out.correction !== 'object' || !out.correction.better))
      out.correction = null;
    if (d.action === 'identify') {
      cleanColor(out);
      (Array.isArray(out.items) ? out.items : []).forEach(cleanColor);
    }
    if (d.action === 'chat') {
      const STYLES = ['casual', 'everyday', 'formal'];
      out.routes = (Array.isArray(out.routes) ? out.routes : [])
        .filter((r) => r && typeof r.say === 'string' && r.say.trim())
        .slice(0, 3)
        .map((r) => ({ say: clip(r.say, 200), style: STYLES.includes(r.style) ? r.style : 'everyday', note: clip(r.note, 160) }));
    }
    return json(out, 200, extra);
  } catch (e) {
    return fail('AI provider unavailable; check server configuration', 502, extra);
  }
}

export const onRequestGet = () => json({ ok: true, service: 'yapsi-api' });
