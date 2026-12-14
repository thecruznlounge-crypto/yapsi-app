const $ = (x) => document.getElementById(x);
const paths = {
  camera:
    '<rect x="3" y="6" width="18" height="15" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M8 6l2-3h4l2 3"/>',
  video: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
  scan: '<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3"/>',
  chat: '<path d="M21 11a9 9 0 0 1-9 9H3l2-5a9 9 0 1 1 16-4Z"/><path d="M8 11h8"/>',
  book: '<path d="M12 5v16M3 3c4 0 7 0 9 3 2-3 5-3 9-3v16c-4 0-7 0-9 2-2-2-5-2-9-2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
  image:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 4-6 4 5"/>',
  flip: '<path d="M4 9a8 8 0 0 1 14-4l3 3m0-5v5h-5M20 15a8 8 0 0 1-14 4l-3-3m0 5v-5h5"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>',
  users:
    '<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3Zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
  save: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  send: '<path d="m3 3 19 9-19 9 4-9Zm4 9h15"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
};
function icon(k) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[k] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach((b) => {
  b.innerHTML = icon(b.dataset.icon);
  if (b.title) b.setAttribute('aria-label', b.title);
});
function button(k, label, fn) {
  let b = document.createElement('button');
  b.innerHTML = icon(k);
  b.title = label;
  b.setAttribute('aria-label', label);
  b.onclick = fn;
  return b;
}
function node(tag, t) {
  let n = document.createElement(tag);
  n.textContent = t;
  return n;
}
// ---------- storage helpers ----------
function load(k, d) {
  try {
    return JSON.parse(localStorage[k] ?? 'null') ?? d;
  } catch (e) {
    return d;
  }
}
function store(k, v) {
  try {
    localStorage[k] = JSON.stringify(v);
  } catch (e) {}
}
const DAY = 864e5;
const today = () => new Date().toLocaleDateString('en-CA');

// ---------- state ----------
let lang = localStorage.yapsiLang || 'es-US',
  native = localStorage.yapsiNative || 'en-US',
  saved = load('yapsiWords', []),
  mistakes = load('yapsiMistakes', []),
  routesSaved = load('yapsiRoutes', []),
  idCache = load('yapsiIds', {}),
  stream,
  mode = 'camera',
  facing = 'environment',
  current,
  history = [],
  busy = false,
  installEvent;
if (!codes.includes(lang)) lang = 'es-US';
if (!codes.includes(native)) native = 'en-US';
// Invite links: yapsi.app/?lang=fr-FR
{
  const params = new URLSearchParams(location.search),
    q = params.get('lang'),
    o = params.get('open'),
    duel = params.get('duel');
  if (duel) localStorage.yapsiDuelIn = duel.slice(0, 600);
  if (['chat', 'dictionary'].includes(o)) addEventListener('load', () => openPanel(o));
  if (o === 'play') addEventListener('load', () => openPanel('dictionary', 'play'));
  if (codes.includes(q)) {
    lang = q;
    localStorage.yapsiLang = q;
  }
  if (location.search) history_clean();
}
function history_clean() {
  try {
    window.history.replaceState(null, '', location.pathname);
  } catch (e) {}
}
const langName = (l = lang) => names[codes.indexOf(l)];

// ---------- per-language chat memory ----------
function loadChat(l = lang) {
  return load('yapsiChat_' + l, []);
}
function saveChat() {
  if (typeof rp !== 'undefined' && rp) return;
  store('yapsiChat_' + lang, history.slice(-40));
}
history = loadChat();

// ---------- identify cache (by language + English word) ----------
function cacheId(d, l = lang) {
  if (!d?.english || !d.word) return;
  idCache[l + '|' + d.english.toLowerCase()] = { ...d, lang: l };
  const keys = Object.keys(idCache);
  if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete idCache[k]);
  store('yapsiIds', idCache);
}
const cachedId = (english, l = lang) => idCache[l + '|' + (english || '').toLowerCase()];
let anchor = { x: 0.5, y: 0.5 };
function flag() {
  $('flag').textContent = flags[codes.indexOf(lang)];
  $('flag').setAttribute('aria-label', 'Change language: ' + names[codes.indexOf(lang)]);
}
flag();
// ---------- Tags: one or many objects on screen ----------
let tags = []; // [{ d, a: {x, y} }]  (a = screen anchor 0..1)
const MAX_TAGS = 8;
function clearTag() {
  tags = [];
  current = null;
  clearMarks();
  renderTags();
}
function showTag() {
  // Single tag (lookups, lessons, language switch with one item)
  if (!current) return;
  $('panel').hidden = true;
  tags = [{ d: current, a: { ...anchor } }];
  renderTags();
}
function addTags(list) {
  tags = [...tags, ...list].slice(-MAX_TAGS);
  current = list[list.length - 1]?.d || current;
  renderTags();
}
function removeTag(t) {
  tags = tags.filter((x) => x !== t);
  if (current === t.d) current = tags[tags.length - 1]?.d || null;
  renderTags();
}
function renderTags() {
  document.querySelectorAll('.mtag').forEach((x) => x.remove());
  $('tag').hidden = true;
  const placed = [];
  tags.forEach((t) => {
    const d = t.d,
      el = node('div', '');
    el.className = 'mtag';
    const tw = node('span', ''),
      rd = readOf(d),
      nw = nativeWord(d);
    tw.className = 'tw';
    tw.append(document.createTextNode(flags[codes.indexOf(d.lang)] + ' ' + d.word + (rd ? ' · ' + rd : '')));
    if (nw) tw.append(node('small', flags[codes.indexOf(native)] + ' ' + nw));
    if (d.color && typeof colorLine === 'function') tw.append(colorLine(d, true));
    el.append(
      tw,
      button('sound', 'Hear word', () => say(d.word, d.lang)),
      button('chat', 'Open lesson', () => {
        current = d;
        lesson();
      }),
      button('close', 'Dismiss tag', () => removeTag(t)),
    );
    $('stage').append(el);
    const W = el.offsetWidth,
      H = el.offsetHeight,
      right = innerWidth < 700 ? 92 : 8;
    let x = Math.max(8, Math.min(innerWidth - W - right, t.a.x * innerWidth + 24)),
      y = Math.max(76, Math.min(innerHeight - H - (tags.length > 1 ? 140 : 80), t.a.y * innerHeight - H - 12));
    // nudge down/up until it doesn't overlap an earlier tag
    for (let k = 0; k < 12 && placed.some((p) => x < p.x + p.w && x + W > p.x && y < p.y + p.h + 6 && y + H + 6 > p.y); k++)
      y = y + H + 8 > innerHeight - 80 ? 76 + k * (H + 8) : y + H + 8;
    placed.push({ x, y, w: W, h: H });
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  });
  // group actions when several items are tagged
  let bar = $('tagbar');
  if (tags.length >= 1 && (tags.length > 1 || tags.some((t) => t.img))) {
    if (!bar) {
      bar = node('div', '');
      bar.id = 'tagbar';
      $('stage').append(bar);
    }
    bar.replaceChildren(
      ...(tags.length > 1 ? [pill('💬 Use these ' + tags.length + ' together', useTogether)] : []),
      ...(tags.some((t) => t.img) ? [pill('📍 Save place', savePlace)] : []),
      pill('Clear', clearTag),
    );
  } else bar?.remove();
}
function useTogether() {
  const words = tags.map((t) => t.d.word);
  openPanel('chat');
  $('message').value =
    'Using these words together: ' +
    words.join(', ') +
    '. Show me 2 short natural sentences that combine them (with ' +
    langName(native) +
    ' translations), then ask me to make my own and correct me.';
  chat();
}
window.addEventListener('resize', () => tags.length && renderTags());

// numbered markers for multi-tap
function clearMarks() {
  document.querySelectorAll('.mk,#trace path').forEach((x) => x.remove());
  $('marker').hidden = true;
}
function mark(cx, cy, n) {
  const m = node('div', String(n));
  m.className = 'mk';
  m.style.left = cx + 'px';
  m.style.top = cy + 'px';
  $('stage').append(m);
}
function status(t) {
  $('status').textContent = t;
  $('status').hidden = !t;
}
// ---------- voices: best available per language ----------
let voices = [];
const loadVoices = () => (voices = window.speechSynthesis?.getVoices() || []);
loadVoices();
window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);
const REGION_FALLBACK = { 'es-US': ['es-US', 'es-MX', 'es-419', 'es'], 'es-ES': ['es-ES', 'es'], 'pt-BR': ['pt-BR', 'pt'] };
function voiceFor(l) {
  if (!voices.length) loadVoices();
  const norm = (x) => x.replace('_', '-').toLowerCase();
  const prefs = (REGION_FALLBACK[l] || [l, l.split('-')[0]]).map((x) => x.toLowerCase());
  for (const p of prefs) {
    const list = voices.filter((v) => (p.includes('-') ? norm(v.lang) === p : norm(v.lang).split('-')[0] === p));
    if (list.length)
      return (
        list.find((v) => /natural|neural|premium|enhanced|google/i.test(v.name)) ||
        list.find((v) => v.localService) ||
        list[0]
      );
  }
  return null;
}
const warned = {};
function utter(t, l, rate) {
  const u = new SpeechSynthesisUtterance(t);
  u.lang = l;
  u.rate = rate || Number(localStorage.yapsiSpeed || 0.9);
  const v = voiceFor(l);
  if (v) u.voice = v;
  else if (voices.length && !warned[l]) {
    warned[l] = 1;
    status('No ' + langName(l) + ' voice on this device — read the text, or add a voice in your phone’s speech settings.');
  }
  return u;
}
// Speech for Kreyòl is recognised with French; compare both by sound, not spelling.
function soundKey(t, l) {
  if (l !== 'ht-HT') return t;
  return (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/eau|au/g, 'o')
    .replace(/oi/g, 'wa')
    .replace(/ou/g, 'u')
    .replace(/qu|c(?=[aou])|ck/g, 'k')
    .replace(/c(?=[eiy])|ç/g, 's')
    .replace(/ph/g, 'f')
    .replace(/ch|sh/g, 'x')
    .replace(/gu(?=[ei])/g, 'g')
    .replace(/ai|ei|et\b|er\b|ez\b/g, 'e')
    .replace(/ain|ein|in(?![aeiou])|un/g, 'en')
    .replace(/am(?=[bp])|an|em(?=[bp])/g, 'an')
    .replace(/w/g, 'u')
    .replace(/y/g, 'i')
    .replace(/h/g, '')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/([a-z]{2,})[stde]\b/g, '$1');
}
// Haitian Creole: phones have no Kreyòl voice, so the system falls back to another language
// (often Spanish) and mispronounces it. Use a cloud Kreyòl voice (cached for offline replay);
// without one, read it with a French voice after respelling Kreyòl for French rules.
const CLOUD_VOICE = ['ht-HT'];
const needsCloud = (l) => CLOUD_VOICE.includes(l) || (l !== 'en-US' && voices.length && !voiceFor(l) && localStorage.yapsiCloudVoice !== 'off');
let kAudio = null,
  noCloudTTS = false;
function hush() {
  window.speechSynthesis?.cancel();
  if (kAudio) {
    kAudio.onended = kAudio.onerror = null;
    kAudio.pause();
    kAudio = null;
  }
}
// Kreyòl spelling → French spelling so a French voice reads it the Kreyòl way.
function htForFrench(t) {
  return t
    .split(/(\s+|[.,!?;:]+)/)
    .map((w) => {
      if (!/[a-zà-ÿ]/i.test(w)) return w;
      let x = w.toLowerCase();
      x = x.replace(/ò/g, 'o').replace(/g(?=[eiyè])/g, 'gu').replace(/(?<=[aeiouèòy])s(?=[aeiouèòy])/g, 'ss');
      x = x.replace(/e$/, 'é').replace(/e(?=[bcdfgjklmpqrstvz]$)/, 'è');
      x = x.replace(/in$/, 'ine');
      x = x.replace(/([^aeiouèòyéw])$/, (m) => (/[bcdfgkpqtvz]/.test(m) ? m + 'e' : m));
      return x;
    })
    .join('');
}
async function cloudSay(t, l, done, rate) {
  hush();
  const key = '/tts/' + l + '/' + encodeURIComponent(t);
  let url = typeof getURL === 'function' ? await getURL('yapsi-tts', key) : '';
  if (!url && navigator.onLine && !noCloudTTS) {
    try {
      const r = await api({ action: 'tts', text: t, language: langName(l) });
      if (r.audio) {
        const blob = await (await fetch(r.audio)).blob();
        if (typeof putBlob === 'function') putBlob('yapsi-tts', key, blob);
        url = URL.createObjectURL(blob);
      }
    } catch (e) {
      if (/not available|501/i.test(e.message)) noCloudTTS = true;
    }
  }
  if (url) {
    const a = new Audio(url);
    a.playbackRate = Math.max(0.5, Math.min(2, (rate || Number(localStorage.yapsiSpeed || 0.9)) / 0.9));
    a.onended = a.onerror = () => done?.();
    kAudio = a;
    return a.play().catch(() => done?.());
  }
  // offline / no cloud voice: French voice, Kreyòl-respelled
  if (l === 'ht-HT') return say(htForFrench(t), 'fr-FR', done, rate);
  let u = utter(t, l, rate);
  if (done) u.onend = u.onerror = done;
  window.speechSynthesis?.speak(u);
}
function say(t, l = lang, done, rate) {
  if (needsCloud(l)) return cloudSay(t, l, done, rate);
  if (!window.speechSynthesis) {
    status('Speech playback unavailable');
    return done?.();
  }
  if (kAudio) hush();
  let u = utter(t, l, rate);
  if (done) {
    u.onend = done;
    u.onerror = done;
  }
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
function sayAll(list, done) {
  let i = 0,
    next = () => {
      if (i >= list.length) return done?.();
      let [t, l, r] = list[i++];
      if (needsCloud(l || lang)) return cloudSay(t, l || lang, next, r);
      let u = utter(t, l || lang, r);
      u.onend = next;
      u.onerror = next;
      speechSynthesis.speak(u);
    };
  if (!window.speechSynthesis) return done?.();
  speechSynthesis.cancel();
  next();
}
let recog;
function listen(cb, l = lang, miss) {
  let R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return status('Voice input unavailable; use text instead.');
  hush();
  try {
    recog?.abort();
  } catch (e) {}
  let r = (recog = new R()),
    got = false;
  r.lang = l === 'ht-HT' ? 'fr-FR' : l;
  r.onresult = (e) => {
    got = true;
    cb(e.results[0][0].transcript);
  };
  r.onerror = (e) => {
    if (e.error === 'language-not-supported')
      status('Voice input for ' + langName(l) + ' isn’t supported in this browser — type instead.');
    else if (e.error === 'not-allowed') status('Microphone blocked — allow it in your browser settings.');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') status('Microphone: ' + e.error);
  };
  r.onend = () => {
    if (!got) {
      status('');
      miss?.();
    }
  };
  try {
    r.start();
    status('Listening… speak ' + langName(l));
  } catch (e) {
    status(e.message);
  }
}
function stop() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
async function camera(m) {
  mode = m;
  clearTag();
  stop();
  $('panel').hidden = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facing } },
      audio: false,
    });
    $('video').srcObject = stream;
    $('video').hidden = false;
    $('photo').hidden = true;
    $('welcome').hidden = true;
    status(m === 'video' ? 'Video mode · tap an object or use the microphone' : 'Tap any object to learn');
  } catch (e) {
    status('Camera unavailable. Use HTTPS, grant permission or upload a photo.');
  }
}
function flip() {
  facing = facing === 'environment' ? 'user' : 'environment';
  camera(mode);
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else
    $('stage')
      .requestFullscreen?.()
      .catch(() => status('Already using the full viewport'));
}
function frame(marks) {
  let v = $('video').hidden ? $('photo') : $('video'),
    w = v.videoWidth || v.naturalWidth,
    h = v.videoHeight || v.naturalHeight;
  if (!w) return null;
  let c = $('canvas'),
    s = Math.min(1, 1000 / Math.max(w, h));
  c.width = w * s;
  c.height = h * s;
  const g = c.getContext('2d');
  g.drawImage(v, 0, 0, c.width, c.height);
  // Draw the user's selections (numbered yellow dots / traced outlines) so the AI sees exactly what was meant.
  (marks || []).forEach((m, i) => {
    const lw = Math.max(3, c.width / 220),
      W = c.width,
      H = c.height;
    g.lineWidth = lw;
    g.strokeStyle = '#ffd000';
    g.shadowColor = '#000';
    g.shadowBlur = lw;
    g.beginPath();
    if (m.poly) {
      m.poly.forEach(([px, py], k) => (k ? g.lineTo(px * W, py * H) : g.moveTo(px * W, py * H)));
      g.closePath();
    } else g.arc(m.x * W, m.y * H, Math.min(W, H) * 0.035, 0, 7);
    g.stroke();
    const lx = (m.poly ? m.box[0] : m.x) * W,
      ly = (m.poly ? m.box[1] : m.y) * H - lw * 4;
    g.font = 'bold ' + Math.round(lw * 7) + 'px system-ui';
    g.fillStyle = '#ffd000';
    g.fillText(String(i + 1), Math.max(2, lx), Math.max(lw * 7, ly));
    g.shadowBlur = 0;
  });
  return c.toDataURL('image/jpeg', 0.8);
}
$('upload').onchange = (e) => {
  let f = e.target.files[0];
  if (!f) return;
  clearTag();
  stop();
  $('photo').src = URL.createObjectURL(f);
  $('photo').hidden = false;
  $('video').hidden = true;
  $('welcome').hidden = true;
  status('Tap an object in the photo');
};
// Tap one or several objects: taps within ~1s are identified together in one AI call.
let pending = [],
  tapTimer;
function visibleMedia() {
  return $('video').hidden ? $('photo') : $('video');
}
function geom(v) {
  const r = v.getBoundingClientRect(),
    w = v.videoWidth || v.naturalWidth,
    h = v.videoHeight || v.naturalHeight;
  return { r, w, h, s: w ? Math.max(r.width / w, r.height / h) : 0 };
}
function toImage(v, cx, cy) {
  const { r, w, h, s } = geom(v);
  return [(cx - r.left - (r.width - w * s) / 2) / (w * s), (cy - r.top - (r.height - h * s) / 2) / (h * s)];
}
let drag = null;
function traceLayer() {
  let svg = $('trace');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'trace';
    $('stage').append(svg);
  }
  return svg;
}
function drawPath(pts, done) {
  const svg = traceLayer(),
    p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M' + pts.map((q) => q.join(',')).join('L') + (done ? 'Z' : ''));
  p.setAttribute('class', done ? 'done' : 'live');
  svg.append(p);
  return p;
}
function pdown(e) {
  if (!geom(e.currentTarget).w) return;
  $('panel').hidden = true;
  e.currentTarget.setPointerCapture?.(e.pointerId);
  drag = { v: e.currentTarget, pts: [[e.clientX, e.clientY]], path: null };
}
function pmove(e) {
  if (!drag) return;
  const [x0, y0] = drag.pts[drag.pts.length - 1];
  if (Math.hypot(e.clientX - x0, e.clientY - y0) < 4) return;
  drag.pts.push([e.clientX, e.clientY]);
  drag.path?.remove();
  if (drag.pts.length > 3) drag.path = drawPath(drag.pts);
}
function pup(e) {
  if (!drag) return;
  const d = drag;
  drag = null;
  d.path?.remove();
  const xs = d.pts.map((q) => q[0]),
    ys = d.pts.map((q) => q[1]),
    span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  if (pending.length >= 6) return status('Up to 6 at a time');
  if (span < 28) return select(d.v, e.clientX, e.clientY); // a tap
  // a trace: simplify, convert to image coords, keep the outline on screen until identified
  const step = Math.max(1, Math.floor(d.pts.length / 40)),
    scr = d.pts.filter((_, i) => i % step === 0);
  drawPath(scr, true);
  const poly = scr.map(([cx, cy]) => toImage(d.v, cx, cy).map((n) => Math.min(1, Math.max(0, n))));
  const px = poly.map((q) => q[0]),
    py = poly.map((q) => q[1]),
    box = [Math.min(...px), Math.min(...py), Math.max(...px), Math.max(...py)];
  const cx = Math.max(...xs),
    cy = Math.min(...ys);
  queue({ x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, box, poly, a: { x: cx / innerWidth, y: (cy + 30) / innerHeight } }, Math.min(...xs), cy);
}
function select(v, cx, cy) {
  const [x, y] = toImage(v, cx, cy);
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  queue({ x, y, a: { x: cx / innerWidth, y: cy / innerHeight } }, cx, cy);
}
function queue(sel, mx, my) {
  pending.push(sel);
  mark(mx, my, pending.length);
  status(pending.length === 1 ? 'Tap or circle more to add them…' : pending.length + ' selected…');
  clearTimeout(tapTimer);
  tapTimer = setTimeout(flushTaps, 1400);
}
['video', 'photo'].forEach((id) => {
  const v = $(id);
  v.draggable = false;
  v.ondragstart = (e) => e.preventDefault();
  v.oncontextmenu = (e) => e.preventDefault();
  v.onpointerdown = pdown;
  v.onpointermove = pmove;
  v.onpointerup = pup;
  v.onpointercancel = () => {
    drag?.path?.remove();
    drag = null;
  };
});
async function flushTaps() {
  if (busy) return (tapTimer = setTimeout(flushTaps, 500));
  const pts = pending;
  pending = [];
  if (!pts.length) return;
  anchor = pts[pts.length - 1].a;
  await identifyMany(pts);
}
// Scan: find every main object in view
async function scanCenter() {
  if (!frame()) return status('Open the camera or upload a photo first');
  await identifyMany(null);
}
let API = localStorage.yapsiApi || 'api';
async function api(d) {
  if (!navigator.onLine) throw Error('You are offline — AI needs a connection');
  let body = JSON.stringify({
      language: langName(),
      native: langName(native),
      level: localStorage['yapsiLevel_' + lang] || localStorage.yapsiLevel || 'Beginner',
      correct: localStorage.yapsiCorrect !== 'off',
      routes: localStorage.yapsiRoutesOn !== 'off',
      kid: localStorage.yapsiKid === 'on',
      ...d,
    }),
    r,
    j;
  const send = async (u, token) =>
    fetch(u, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Turnstile': token } : {}) },
      body,
    }).catch(() => null);
  for (let u of [API, API === 'api' ? 'api.php' : 'api']) {
    r = await send(u);
    if (r && r.status !== 404 && r.status !== 405) {
      API = localStorage.yapsiApi = u;
      break;
    }
  }
  if (!r) throw Error('AI unavailable');
  j = await r.json().catch(() => ({ error: 'AI unavailable' }));
  // Bot check (only when Turnstile is configured on the server): verify once, then retry.
  if (r.status === 401 && j.sitekey) {
    const token = await turnstileToken(j.sitekey);
    r = await send(API, token);
    j = await r?.json().catch(() => ({ error: 'AI unavailable' }));
    if (!r) throw Error('AI unavailable');
  }
  if (!r.ok || j.error) throw Error(j.error || 'AI unavailable');
  return j;
}
function turnstileToken(sitekey) {
  return new Promise((resolve, reject) => {
    const go = () => {
      let box = $('turnstile');
      if (!box) {
        box = document.createElement('div');
        box.id = 'turnstile';
        box.style.cssText = 'position:fixed;z-index:9;left:50%;top:50%;transform:translate(-50%,-50%)';
        document.body.append(box);
      }
      box.replaceChildren();
      status('Quick check…');
      window.turnstile.render(box, {
        sitekey,
        appearance: 'interaction-only',
        callback: (t) => {
          status('');
          box.replaceChildren();
          resolve(t);
        },
        'error-callback': () => reject(Error('Verification failed — try again')),
      });
    };
    if (window.turnstile) return go();
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.onload = go;
    s.onerror = () => reject(Error('Verification unavailable'));
    document.head.append(s);
  });
}
function localLesson(row) {
  let i = codes.indexOf(lang),
    n = codes.indexOf(native);
  return {
    english: row[0],
    word: row[i],
    sentence: sentence(i, row),
    translation: n === i ? '' : sentence(n, row),
    lang,
    offline: true,
    native_lang: native,
    note: 'Offline vocabulary',
  };
}
async function identify(p) {
  // single point (kept for compatibility)
  return identifyMany([{ ...p, a: { ...anchor } }]);
}
const region = (p) => ({ x: +p.x.toFixed(3), y: +p.y.toFixed(3), ...(p.box ? { box: p.box.map((n) => +n.toFixed(3)), traced: true } : {}) });
async function identifyMany(pts) {
  $('panel').hidden = true;
  if (busy) return;
  const shot = captureShot();
  const media = visibleMedia();
  const tapColors = typeof colorAt === 'function' ? (pts || []).map((p) => colorAt(media, p)) : [];
  const image = frame(pts || []);
  if (!image) return;
  busy = true;
  status(pts ? (pts.length > 1 ? 'Yapsi is looking at ' + pts.length + ' things…' : 'Yapsi is looking…') : 'Finding everything in view…');
  try {
    let items;
    if (pts && pts.length === 1) {
      const d = await api({ action: 'identify', image, marked: true, point: region(pts[0]) });
      items = [{ ...d, x: pts[0].x, y: pts[0].y }];
    } else {
      const r = await api({ action: 'identify', image, ...(pts ? { marked: true, points: pts.map(region) } : { all: true }) });
      items = (r.items || []).filter((d) => d && d.word);
    }
    if (!items.length) throw Error('Nothing clear enough to name — try closer');
    const g = geom(visibleMedia());
    const list = items.map((d, i) => {
      const it = { ...d, lang, native_lang: native };
      if (!it.color && typeof colorAt === 'function') {
        const c = tapColors[i] || (typeof d.x === 'number' ? colorAt(media, d) : null);
        if (c) it.color = c;
      }
      delete it.x;
      delete it.y;
      cacheId(it);
      autoAdd(it);
      // anchor: tap position, or the object's position the AI reported
      let a = pts?.[i]?.a;
      if (!a && g.w && typeof d.x === 'number')
        a = {
          x: (g.r.left + (g.r.width - g.w * g.s) / 2 + d.x * g.w * g.s) / innerWidth,
          y: (g.r.top + (g.r.height - g.h * g.s) / 2 + d.y * g.h * g.s) / innerHeight,
        };
      const img = pts?.[i] ? { x: pts[i].x, y: pts[i].y, ...(pts[i].box ? { box: pts[i].box } : {}) } : typeof d.x === 'number' ? { x: d.x, y: d.y } : null;
      return { d: it, a: a || { x: 0.5, y: 0.3 + 0.1 * i }, img, shot: shot?.id };
    });
    clearMarks();
    if (!pts) tags = [];
    addTags(list);
    onScanned(list, shot, pts);
    if (mode === 'video') sayAll(list.map((t) => [t.d.word, lang]));
    status(list.length > 1 ? list.length + ' objects identified' : 'Object identified');
  } catch (e) {
    clearMarks();
    status('Recognition unavailable: ' + e.message + ' · Tap search for manual lookup.');
  } finally {
    busy = false;
  }
}
function panel(title) {
  $('panel').hidden = false;
  let c = $('content');
  c.replaceChildren(node('h2', title));
  return c;
}
function lesson() {
  let d = current,
    c = panel('Lesson');
  const ns = nativeSentence(d);
  c.append(pairBox(d));
  if (d.color && typeof colorLine === 'function') c.append(colorLine(d));
  c.append(node('p', d.sentence || ''));
  setTimeout(() => c.isConnected && navigator.onLine && c.append(cultureBtn(d)), 0);
  if (ns) c.append(node('small', flags[codes.indexOf(native)] + ' ' + ns));
  c.append(node('p', d.note && d.note !== 'Offline vocabulary' ? d.note : ''));
  autoAdd(d);
  let r = node('div', '');
  r.className = 'row';
  r.append(
    button('sound', 'Hear word', () => say(d.word, d.lang)),
    button('video', 'Hear sentence', () => say(d.sentence, d.lang)),
    button('mic', 'Repeat word — Yapsi will check you', () => practice(d, fb)),
    button('save', 'Save vocabulary', () => {
      if (!addToStudy(d)) status('Already in your study plan');
    }),
    button('chat', 'Practice with Yapsi', () => {
      openPanel('chat');
      $('message').value = 'Practice ' + d.word;
      chat();
    }),
  );
  let fb = node('div', '');
  fb.className = 'fb';
  fb.hidden = true;
  c.append(r, fb);
  c.append(
    button('chat', 'Everyday conversation examples', () => {
      openPanel('chat');
      $('message').value =
        'Teach me three natural everyday conversations using ' +
        d.word +
        ' in different situations, with ' +
        langName(native) +
        ' translations, then practice with me.';
      chat();
    }),
  );
  let match = lex.find((x) => x[0].toLowerCase() === (d.english || '').toLowerCase());
  if (match) {
    let crossButton = button('globe', 'Compare languages', () => {
      cross.hidden = !cross.hidden;
    });
    c.append(crossButton);
    let cross = node('div', '');
    cross.id = 'cross';
    cross.hidden = true;
    match.forEach((t, i) => {
      let a = node('div', '');
      a.append(
        node('small', names[i]),
        node('p', t),
        button('sound', 'Hear ' + names[i], () => say(t, codes[i])),
      );
      cross.append(a);
    });
    c.append(cross);
  }
}
function openPanel(k, tab) {
  let c = panel(
    {
      languages: 'Learning language',
      lookup: 'Explore vocabulary',
      dictionary: 'My dictionary',
      chat: 'Yapsi',
      settings: 'Settings',
      partner: 'Language partner',
    }[k],
  );
  if (k === 'languages') {
    let grid = node('div', '');
    grid.className = 'flaggrid';
    codes.forEach((l, i) => {
      let b = node('button', flags[i]);
      b.append(node('small', names[i]));
      b.setAttribute('aria-label', names[i]);
      if (l === lang) b.classList.add('active');
      b.onclick = async () => {
        const olds = tags.length ? tags : current ? [{ d: current, a: { ...anchor } }] : [];
        lang = l;
        localStorage.yapsiLang = l;
        history = loadChat(l);
        flag();
        $('panel').hidden = true;
        if (olds.length) {
          const out = [];
          for (const t of olds) {
            const en = t.d.english,
              match = rowFor(en),
              hit = cachedId(en, l);
            let d = hit || (match ? localLesson(match) : null);
            if (!d)
              try {
                d = { ...(await api({ action: 'identify', object: en })), lang: l, native_lang: native };
                cacheId(d, l);
              } catch (e) {
                status(e.message);
              }
            if (d) out.push({ d, a: t.a });
          }
          tags = [];
          addTags(out);
        } else status(names[i]);
      };
      grid.append(b);
    });
    c.append(grid);
  }
  if (k === 'dictionary') return dictionary(c, tab || 'learn');
  if (k === 'lookup') {
    let input = node('input', '');
    input.placeholder = 'Search in any language';
    let list = node('div', '');
    c.append(input, list);
    let render = () => {
      list.replaceChildren();
      let q = input.value.toLowerCase();
      let data =
        k === 'lookup'
          ? lex.filter((r) => r.some((t) => t.toLowerCase().includes(q)) || reading(lang, r[0], r[codes.indexOf(lang)]).toLowerCase().includes(q)).map(localLesson)
          : saved.filter((r) => (r.word + ' ' + r.english).toLowerCase().includes(q));
      data.forEach((d) => {
        let a = node('div', '');
        a.className = 'entry';
        let t = node('div', '');
        t.append(node('small', nativeWord(d)), node('p', d.word + (readOf(d) ? '  ·  ' + readOf(d) : '')));
        a.append(
          t,
          button('sound', 'Listen', () => say(d.word, d.lang)),
          button('book', 'Open lesson', () => {
            current = d;
            anchor = { x: 0.5, y: 0.5 };
            lesson();
          }),
        );
        list.append(a);
      });
      if (!data.length) list.append(node('p', 'No matching words'));
    };
    input.oninput = render;
    render();
  }
  if (k === 'chat') {
    let log = node('div', '');
    log.id = 'chatlog';
    c.append(log);
    setTimeout(rpControls, 0);
    history.forEach((h) => {
      if (h.correction) fix(h.correction, false);
      if (h.routes) showRoutes(h.routes, h.from);
      bubble(h.content, h.role === 'user');
    });
    let r = node('div', '');
    r.className = 'row';
    let i = node('input', '');
    i.id = 'message';
    i.placeholder = 'Speak or type';
    i.onkeydown = (e) => {
      if (e.key === 'Enter') chat();
    };
    r.append(
      i,
      button('mic', 'Speak', () =>
        listen((t) => {
          i.value = t;
          chat();
        }),
      ),
      button('send', 'Send', chat),
    );
    let cb = node('button', '');
    cb.id = 'coach';
    cb.className = 'pill';
    cb.title = 'Hands-free: Yapsi listens, replies and corrects you';
    cb.innerHTML = icon('mic') + '<span></span>';
    cb.onclick = toggleCoach;
    const tools = node('div', '');
    tools.className = 'row';
    tools.append(
      cb,
      pill('New chat', () => {
        history = [];
        saveChat();
        openPanel('chat');
      }),
    );
    c.append(r, tools);
    coachBtn();
  }
  if (k === 'settings') {
    let s = node('select', '');
    [0.7, 0.9, 1, 1.2].forEach((x) => s.add(new Option(x + '×', x)));
    s.value = localStorage.yapsiSpeed || 0.9;
    s.onchange = () => (localStorage.yapsiSpeed = s.value);
    let lv = node('select', '');
    ['Beginner', 'Intermediate', 'Advanced'].forEach((x) => lv.add(new Option(x, x)));
    lv.value = localStorage['yapsiLevel_' + lang] || localStorage.yapsiLevel || 'Beginner';
    lv.onchange = () => {
      localStorage.yapsiLevel = localStorage['yapsiLevel_' + lang] = lv.value;
    };
    let aa = node('select', '');
    [
      ['on', 'On — everything I scan or search'],
      ['off', 'Off — only words I save'],
    ].forEach((x) => aa.add(new Option(x[1], x[0])));
    aa.value = localStorage.yapsiAutoAdd || 'on';
    aa.onchange = () => (localStorage.yapsiAutoAdd = aa.value);
    let co = node('select', '');
    [
      ['on', 'On — correct my mistakes'],
      ['off', 'Off — just chat'],
    ].forEach((x) => co.add(new Option(x[1], x[0])));
    co.value = localStorage.yapsiCorrect || 'on';
    co.onchange = () => (localStorage.yapsiCorrect = co.value);
    let ro = node('select', '');
    [
      ['on', 'On — show how locals would say it'],
      ['off', 'Off'],
    ].forEach((x) => ro.add(new Option(x[1], x[0])));
    ro.value = localStorage.yapsiRoutesOn || 'on';
    ro.onchange = () => (localStorage.yapsiRoutesOn = ro.value);
    let nv = node('select', '');
    codes.forEach((l, i) => nv.add(new Option(flags[i] + ' ' + names[i], l)));
    nv.value = native;
    nv.onchange = () => (native = localStorage.yapsiNative = nv.value);
    c.append(
      node('p', 'I speak (explanations & translations)'),
      nv,
      node('p', 'Speech speed'),
      s,
      node('p', 'My level in ' + langName()),
      lv,
      pill('🧪 Test my level', levelTest),
      node('p', 'Add to my study plan'),
      aa,
      node('p', 'Family mode'),
      (() => {
        const k = node('select', '');
        [['off', 'Off'], ['on', 'On — kid-friendly coach & stories']].forEach((x) => k.add(new Option(x[1], x[0])));
        k.value = localStorage.yapsiKid || 'off';
        k.onchange = () => (localStorage.yapsiKid = k.value);
        return k;
      })(),
      node('p', 'Daily practice reminder'),
      reminderSelect(),
      pill('🔔 Send a test reminder', async () => {
        if (window.Notification?.permission !== 'granted' && !(await enableReminders())) return;
        await snapshot();
        (await navigator.serviceWorker.ready).active?.postMessage('test-reminder');
      }),
      node('p', 'AI corrections'),
      co,
      node('p', 'Other ways to say it'),
      ro,
      node('p', 'Install app'),
      button('download', 'Install Yapsi', install),
      node('p', 'Photos and spoken transcripts are sent to AI only when you request analysis.'),
      (() => {
        const a = node('a', 'Privacy policy');
        a.href = 'privacy.html';
        a.style.color = '#f5b942';
        return a;
      })(),
    );
  }
  if (k === 'partner') {
    c.append(
      node('p', 'Invite a speaker to practice with you. Live matching is not connected.'),
      button('users', 'Share invitation', () => {
        const url = 'https://yapsi.app/?lang=' + lang,
          text = 'Practice ' + langName() + ' with me on Yapsi! 📸🗣️';
        if (navigator.share) navigator.share({ title: 'Yapsi', text, url }).catch(() => {});
        else navigator.clipboard?.writeText(text + ' ' + url).then(() => status('Invitation link copied'));
      }),
    );
  }
}
// ---------- Native ⇄ Learning pairs ----------
const rowFor = (english) => lex.find((r) => r[0].toLowerCase() === (english || '').toLowerCase());
function nativeWord(d) {
  if (!d || d.lang === native) return '';
  const r = rowFor(d.english);
  if (r) return r[codes.indexOf(native)];
  if (d.native_word && (d.native_lang || native) === native) return d.native_word;
  return d.english || '';
}
function nativeSentence(d) {
  const r = rowFor(d.english),
    n = codes.indexOf(native);
  if (d.lang === native) return '';
  if (r && d.offline) return sentence(n, r);
  return (d.native_lang || native) === native ? d.translation || '' : '';
}
const readOf = (d) => d.pronunciation || reading(d.lang, d.english, d.word);
function pairBox(d, hideTarget) {
  const box = node('div', '');
  box.className = 'pair';
  const n = node('div', ''),
    t = node('div', '');
  n.className = 'pn';
  t.className = 'pt';
  const nw = nativeWord(d);
  n.append(node('small', flags[codes.indexOf(native)] + ' Native (' + endo[codes.indexOf(native)] + ')'), node('b', nw || '—'));
  const w = node('b', hideTarget ? '?' : d.word);
  w.className = 'word';
  t.append(node('small', flags[codes.indexOf(d.lang)] + ' Learning (' + endo[codes.indexOf(d.lang)] + ')'), w);
  const rd = readOf(d);
  if (rd && !hideTarget) t.append(node('span', rd));
  if (!hideTarget && typeof soundRow === 'function') {
    const sr = soundRow(d, true);
    if (sr) t.append(sr);
  }
  if (d.lang !== native) box.append(n);
  box.append(t);
  return box;
}

// ---------- Study plan: words → sentences → conversations ----------
const BOXES = [0, 1, 3, 7, 14, 30]; // days until next review (Leitner)
const LEARNED = 2; // word box at which it's "known" and its sentence unlocks
const mine = () => saved.filter((w) => w.lang === lang);
function addToStudy(d, quiet) {
  if (!d?.word || !d.lang) return false;
  if (saved.some((x) => x.word === d.word && x.lang === d.lang)) return false;
  saved.unshift({ ...d, native_lang: d.native_lang || native, box: 0, due: Date.now(), sbox: -1, added: today() });
  store('yapsiWords', saved);
  if (!quiet) status('➕ Added to your study plan');
  return true;
}
const autoAdd = (d) => localStorage.yapsiAutoAdd !== 'off' && addToStudy(d);
function addEveryday(n = 5) {
  let added = 0;
  for (const r of lex) {
    if (added >= n) break;
    if (addToStudy(localLesson(r), true)) added++;
  }
  status(added ? '➕ ' + added + ' everyday items added' : 'You’ve added all the everyday starter items 🎉');
  return added;
}
function progress() {
  const w = mine();
  const convos = load('yapsiConvos', {})[lang] || 0;
  return {
    total: w.length,
    words: w.filter((x) => x.box >= LEARNED).length,
    sentOpen: w.filter((x) => x.sbox >= 0).length,
    sentences: w.filter((x) => x.sbox >= LEARNED).length,
    convos,
    convoOpen: w.filter((x) => x.sbox >= 1).length >= 3 || load('yapsiUnlock', {})[lang] >= 3,
  };
}
function dueCards() {
  const now = Date.now(),
    w = mine();
  return [
    ...mistakes.filter((m) => m.lang === lang && (m.due ?? 0) <= now).map((m) => ({ kind: 'fix', item: m })),
    ...w.filter((x) => x.sbox >= 0 && (x.sdue ?? 0) <= now && (x.sentence || '').trim()).map((x) => ({ kind: 'sentence', item: x })),
    ...w.filter((x) => (x.due ?? 0) <= now).map((x) => ({ kind: 'word', item: x })),
  ];
}
function streak() {
  const s = load('yapsiStreak', { last: '', n: 0 });
  const ago = (k) => new Date(Date.now() - k * DAY).toLocaleDateString('en-CA');
  // a 🧊 streak freeze covers one missed day
  if (s.last === today() || s.last === ago(1) || (s.last === ago(2) && Number(localStorage.yapsiFreeze || 0) > 0)) return s;
  return { last: s.last, n: 0 };
}
function bumpStreak() {
  const s = streak();
  if (s.last === today()) return;
  if (s.n && s.last === new Date(Date.now() - 2 * DAY).toLocaleDateString('en-CA')) {
    localStorage.yapsiFreeze = Math.max(0, Number(localStorage.yapsiFreeze || 0) - 1);
    window.toast?.('🧊 Streak freeze used — your streak is safe');
  }
  const n = s.n + 1;
  store('yapsiStreak', { last: today(), n });
  if (n % 7 === 0) {
    localStorage.yapsiFreeze = Math.min(2, Number(localStorage.yapsiFreeze || 0) + 1);
    window.toast?.('🧊 ' + n + '-day streak! You earned a streak freeze');
  }
}
function grade(card, ok) {
  const it = card.item;
  if (card.kind === 'sentence') {
    it.sbox = ok ? Math.min(it.sbox + 1, BOXES.length - 1) : 0;
    it.sdue = Date.now() + (ok ? BOXES[it.sbox] * DAY : 10 * 60e3);
  } else {
    it.box = ok ? Math.min((it.box || 0) + 1, BOXES.length - 1) : 0;
    it.due = Date.now() + (ok ? BOXES[it.box] * DAY : 10 * 60e3);
    if (card.kind === 'word' && it.box >= LEARNED && !(it.sbox >= 0) && (it.sentence || '').trim()) {
      it.sbox = 0;
      it.sdue = Date.now();
      status('🔓 Sentence unlocked for ' + it.word);
    }
  }
  store('yapsiWords', saved);
  store('yapsiMistakes', mistakes);
  bumpStreak();
  snapshot();
  if (ok) award(card.kind === 'sentence' ? 10 : 5, card.kind === 'sentence' ? 'sentences' : 'cards', true);
  if (!dueCards().length) logDay('practiceDone');
}
function pill(label, fn, active) {
  const b = node('button', label);
  b.className = 'pill' + (active ? ' active' : '');
  b.onclick = fn;
  return b;
}
function bar(label, n, of, locked, open) {
  const a = node('div', '');
  a.className = 'stage' + (locked ? ' locked' : '') + (open && !locked ? ' go' : '');
  if (open && !locked) {
    a.onclick = open;
    a.setAttribute('role', 'button');
  }
  const pct = of ? Math.round((100 * Math.min(n, of)) / of) : 0;
  a.append(node('div', label), node('small', locked || n + ' / ' + of));
  const b = node('i', '');
  b.style.setProperty('--p', (locked ? 0 : pct) + '%');
  a.append(b);
  return a;
}

// ---------- My dictionary: Learn · Words · Mistakes ----------
function dictionary(c, tab = 'learn') {
  if (tab === 'learn' && mine().length < 5 && !localStorage['yapsiStarter_' + lang]) {
    addEveryday(5 - mine().length);
    localStorage['yapsiStarter_' + lang] = 1;
  }
  c.replaceChildren(node('h2', 'My dictionary'));
  const due = dueCards().length;
  const tabs = node('div', '');
  tabs.className = 'row';
  tabs.append(
    pill('Learn' + (due ? ' · ' + due : ''), () => dictionary(c, 'learn'), tab === 'learn'),
    pill('🎮 Play', () => dictionary(c, 'play'), tab === 'play'),
    pill('Words ' + mine().length, () => dictionary(c, 'words'), tab === 'words'),
    pill('Mistakes ' + mistakes.filter((m) => m.lang === lang).length, () => dictionary(c, 'mistakes'), tab === 'mistakes'),
    pill('🛣️ Local ways ' + routesSaved.filter((r) => r.lang === lang).length, () => dictionary(c, 'routes'), tab === 'routes'),
  );
  c.append(tabs);
  if (tab === 'learn') return learn(c);
  if (tab === 'play') return playHub(c);
  if (tab === 'review') return review(c);
  if (tab === 'words') {
    let input = node('input', ''),
      list = node('div', '');
    input.placeholder = 'Search your words';
    c.append(input, list);
    const render = () => {
      list.replaceChildren();
      const q = input.value.toLowerCase();
      const data = mine().filter((r) => (r.word + ' ' + r.english + ' ' + nativeWord(r)).toLowerCase().includes(q));
      data.forEach((d) => {
        let a = node('div', '');
        a.className = 'entry';
        const t = node('div', '');
        t.append(node('small', nativeWord(d) + (d.box >= LEARNED ? ' · ✓ learned' : '') + (d.sbox >= LEARNED ? ' · ✓ sentence' : '')));
        t.append(node('p', d.word + (readOf(d) ? '  ·  ' + readOf(d) : '')));
        a.append(
          t,
          button('sound', 'Listen', () => say(d.word, d.lang)),
          button('book', 'Open lesson', () => {
            current = d;
            anchor = { x: 0.5, y: 0.5 };
            lesson();
          }),
          button('close', 'Remove word', () => {
            saved.splice(saved.indexOf(d), 1);
            store('yapsiWords', saved);
            render();
          }),
        );
        list.append(a);
      });
      if (!data.length) list.append(node('p', mine().length ? 'No matching words' : 'Point your camera at something or search a word — it joins your study plan automatically.'));
    };
    input.oninput = render;
    render();
  }
  if (tab === 'routes') {
    const list = routesSaved.filter((r) => r.lang === lang);
    if (!list.length)
      c.append(node('p', 'Like knowing the back roads in your city: when Yapsi shows other ways a local would say something, tap save and they collect here.'));
    list.forEach((r) => {
      let a = node('div', '');
      a.className = 'entry';
      let t = node('div', '');
      let st = node('small', ROUTE_STYLE[r.style] || ROUTE_STYLE.everyday);
      st.className = 'rs ' + (r.style || 'everyday');
      t.append(st, node('p', r.say));
      if (r.note) t.append(node('small', r.note));
      if (r.from) t.append(node('small', 'Same as: ' + r.from));
      a.append(
        t,
        button('sound', 'Hear it', () => say(r.say, r.lang)),
        button('close', 'Remove', () => {
          routesSaved.splice(routesSaved.indexOf(r), 1);
          store('yapsiRoutes', routesSaved);
          dictionary(c, 'routes');
        }),
      );
      c.append(a);
    });
  }
  if (tab === 'mistakes') {
    const list = mistakes.filter((m) => m.lang === lang);
    if (!list.length) c.append(node('p', 'Corrections from your conversations with Yapsi will collect here.'));
    list.forEach((m) => {
      let a = node('div', '');
      a.className = 'entry';
      let t = node('div', '');
      t.append(node('small', 'You said: ' + m.said), node('p', '✎ ' + m.better));
      if (m.why) t.append(node('small', m.why));
      a.append(
        t,
        button('sound', 'Hear correction', () => say(m.better, m.lang)),
        button('close', 'Remove', () => {
          mistakes.splice(mistakes.indexOf(m), 1);
          store('yapsiMistakes', mistakes);
          dictionary(c, 'mistakes');
        }),
      );
      c.append(a);
    });
  }
}
function learn(c) {
  const p = progress(),
    st = streak(),
    due = dueCards().length;
  const head = node('div', '');
  head.className = 'row';
  head.append(
    node('small', '🎓 ' + (localStorage['yapsiLevel_' + lang] || localStorage.yapsiLevel || 'Beginner') + ' · ' + langName()),
  );
  if (st.n) head.append(node('small', '🔥 ' + st.n + '-day streak'));
  c.append(head);
  const lettersN = Object.keys(load('yapsiLetters_' + lang, {})).length,
    lettersT = script().length,
    spelledN = Object.keys(load('yapsiSpelled_' + lang, {})).length,
    conj = load('yapsiConj_' + lang, {}),
    conjN = CONCEPTS.filter((k) => (conj[k] || 0) >= 2).length,
    lvl = localStorage['yapsiLevel_' + lang] || localStorage.yapsiLevel || 'Beginner',
    joinOpen = p.sentences >= 2 || lvl !== 'Beginner' || conjN > 0;
  c.append(
    bar('1 · Letters & sounds — read and trace', lettersN, lettersT, '', () => letters()),
    bar('2 · Words — spell & remember everyday items', p.words + spelledN, Math.max(p.total, 5) + Math.max(spelledN, 5), '', () => letters('combine')),
    bar('3 · Sentences — put words together', p.sentences, Math.max(p.sentOpen, 3), p.sentOpen ? '' : 'Learn your first word to unlock', () => due && dictionary(c, 'review')),
    bar('4 · Joining sentences — and, but, because…', conjN, 5, joinOpen ? '' : 'Build 2 sentences to unlock', () => joining()),
    bar('5 · Conversations — talk with Yapsi', p.convos, Math.max(p.convos, 5), p.convoOpen ? '' : 'Build 3 sentences to unlock', startConversation),
  );
  const go = node('div', '');
  go.className = 'row';
  go.append(
    pill(due ? '▶ Start today’s practice · ' + due : '✓ All caught up today', () => due && dictionary(c, 'review'), !!due),
    pill('➕ 5 everyday items', () => {
      addEveryday(5);
      dictionary(c, 'learn');
    }),
  );
  go.append(pill('👂 Fast ears', fastEars), pill('🎨 Colors', colorsView), pill('💬 Phrases', () => phrasesView()), pill('🗣️ Pronounce', pronounceMenu), pill('🖼️ Photo match', photoMatch));
  if (p.convoOpen) go.append(pill('💬 Start a conversation', startConversation));
  go.append(pill('🧪 Test my level', levelTest));
  c.append(go);
}
function startConversation() {
  const words = mine()
    .filter((x) => x.box >= LEARNED)
    .slice(0, 6)
    .map((x) => x.word);
  const all = load('yapsiConvos', {});
  all[lang] = (all[lang] || 0) + 1;
  award(10, 'convos', true);
  store('yapsiConvos', all);
  openPanel('chat');
  $('message').value =
    'Let’s have a short everyday conversation at my level' +
    (words.length ? ' using these words: ' + words.join(', ') : '') +
    '. Ask me one simple question at a time and correct my mistakes.';
  chat();
}
function tiles(text, l) {
  const noSpace = /^(ja|zh)/.test(l);
  let parts;
  if (noSpace && window.Intl?.Segmenter) {
    parts = [];
    for (const s of new Intl.Segmenter(l, { granularity: 'word' }).segment(text)) {
      if ((!s.isWordLike || /^(ます|ました|ません|です|でした|ている|ています)/.test(s.segment)) && parts.length)
        parts[parts.length - 1] += s.segment;
      else parts.push(s.segment);
    }
  } else parts = text.split(/\s+/);
  return parts.filter((x) => x.trim());
}
function shuffle(src) {
  let a = [...src];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length > 1 && a.every((x, i) => x === src[i])) a.push(a.shift());
  return a;
}
function sentenceBuilder(target, l, onDone) {
  const wrap = node('div', ''),
    built = node('div', ''),
    pool = node('div', '');
  built.className = 'built';
  pool.className = 'tiles';
  const parts = tiles(target, l),
    sep = /^(ja|zh)/.test(l) ? '' : ' ';
  let picked = [];
  const draw = () => {
    built.textContent = picked.map((i) => parts[i]).join(sep) || 'Tap the words in order';
    pool.replaceChildren();
    shuffled.forEach((i) => {
      const b = node('button', parts[i]);
      b.className = 'tile';
      b.disabled = picked.includes(i);
      b.onclick = () => {
        picked.push(i);
        draw();
        if (picked.length === parts.length) {
          const ok = norm(picked.map((k) => parts[k]).join(sep)) === norm(parts.join(sep));
          onDone(ok);
        }
      };
      pool.append(b);
    });
  };
  const shuffled = shuffle(parts.map((_, i) => i));
  built.onclick = () => {
    picked.pop();
    draw();
  };
  wrap.append(built, pool);
  draw();
  return wrap;
}
function review(c) {
  const cards = dueCards();
  const box = node('div', '');
  box.className = 'fb';
  c.append(box);
  if (!cards.length) {
    box.textContent = '✓ All caught up! Come back tomorrow to keep your streak.';
    c.append(pill('← Back to my path', () => dictionary(c, 'learn')));
    return;
  }
  const card = cards[0],
    it = card.item,
    l = it.lang;
  const next = (ok) => {
    grade(card, ok);
    dictionary(c, 'review');
  };
  const grades = () => {
    const r = node('div', '');
    r.className = 'row';
    r.append(pill('Again', () => next(false)), pill('Got it ✓', () => next(true)));
    return r;
  };
  if (card.kind === 'word') {
    box.append(node('small', '1 · Word — how do you say it?'), pairBox(it, true));
    const reveal = node('div', '');
    reveal.hidden = true;
    const fb = node('div', '');
    fb.className = 'fb';
    fb.hidden = true;
    const r = node('div', '');
    r.className = 'row';
    r.append(
      button('sound', 'Hear answer', () => say(it.word, l)),
      button('mic', 'Say it — Yapsi will check you', () => practice(it, fb)),
    );
    reveal.append(r, fb, grades());
    const show = pill('Show answer', () => {
      box.replaceChild(pairBox(it), box.querySelector('.pair'));
      reveal.hidden = false;
      show.remove();
      say(it.word, l);
    });
    box.append(show, reveal);
  } else if (card.kind === 'sentence') {
    const ns = nativeSentence(it);
    box.append(node('small', '2 · Sentence — build it in ' + endo[codes.indexOf(l)]));
    if (ns) box.append(node('p', flags[codes.indexOf(native)] + ' ' + ns));
    box.append(node('small', 'Uses: ' + it.word + (nativeWord(it) ? ' (' + nativeWord(it) + ')' : '')));
    const result = node('div', '');
    box.append(
      sentenceBuilder(it.sentence, l, (ok) => {
        result.replaceChildren(node('p', (ok ? '✓ Perfect! ' : '✎ Correct order: ') + it.sentence));
        result.append(button('sound', 'Hear sentence', () => say(it.sentence, l)));
        say(it.sentence, l);
        const r = node('div', '');
        r.className = 'row';
        r.append(pill(ok ? 'Next ✓' : 'Next', () => next(ok)));
        result.append(r);
      }),
      result,
    );
  } else {
    box.append(node('small', 'Fix this — ' + langName(l)), node('p', it.said));
    const reveal = node('div', '');
    reveal.hidden = true;
    const ans = node('div', it.better);
    ans.className = 'word';
    reveal.append(ans);
    if (it.why) reveal.append(node('p', it.why));
    reveal.append(grades());
    const show = pill('Show answer', () => {
      reveal.hidden = false;
      show.remove();
      say(it.better, l);
    });
    box.append(show, reveal);
  }
  c.append(node('small', cards.length + ' card' + (cards.length > 1 ? 's' : '') + ' left today'));
}

// ---------- Level test: words → sentences → advanced (AI) ----------
async function levelTest() {
  const c = panel('Test my level · ' + langName());
  const li = codes.indexOf(lang),
    ni = codes.indexOf(native === lang ? 'en-US' : native);
  const pool = shuffle(lex.map((_, i) => i));
  const qs = [];
  // Part 1: 4 word questions (learning → native, multiple choice)
  pool.slice(0, 4).forEach((k) => {
    const opts = shuffle([k, ...shuffle(pool.filter((x) => x !== k)).slice(0, 3)]);
    qs.push({ part: 1, q: lex[k][li], read: reading(lang, lex[k][0], lex[k][li]), options: opts.map((o) => lex[o][ni]), answer: opts.indexOf(k), english: lex[k][0] });
  });
  // Part 2: 3 sentence builds
  pool.slice(4, 7).forEach((k) => qs.push({ part: 2, build: sentence(li, lex[k]), prompt: lang === native ? '' : sentence(ni, lex[k]), english: lex[k][0] }));
  // Part 3: AI questions (grammar / meaning), when online
  c.append(node('p', 'Preparing your test…'));
  try {
    const r = await api({ action: 'placement' });
    (r.questions || []).slice(0, 4).forEach((q) => qs.push({ part: 3, q: q.q, options: q.options, answer: q.answer }));
  } catch (e) {}
  const score = { 1: 0, 2: 0, 3: 0 },
    count = { 1: 0, 2: 0, 3: 0 };
  qs.forEach((q) => count[q.part]++);
  let i = 0;
  const ask = () => {
    c.replaceChildren(node('h2', 'Test my level · ' + (i + 1) + '/' + qs.length));
    if (i >= qs.length) return finish();
    const q = qs[i];
    const label = ['', 'Words', 'Sentences', 'Grammar & meaning'][q.part];
    c.append(node('small', 'Part ' + q.part + ' · ' + label));
    const nextQ = (ok) => {
      if (ok) score[q.part]++;
      i++;
      setTimeout(ask, 700);
    };
    if (q.build) {
      if (q.prompt) c.append(node('p', flags[ni] + ' ' + q.prompt));
      c.append(sentenceBuilder(q.build, lang, (ok) => {
        c.append(node('p', ok ? '✓' : '✎ ' + q.build));
        nextQ(ok);
      }));
    } else {
      const w = node('div', q.q);
      w.className = q.part === 1 ? 'word' : '';
      c.append(w);
      if (q.read) c.append(node('small', q.read));
      if (q.part === 1) c.append(button('sound', 'Hear it', () => say(q.q, lang)));
      q.options.forEach((o, k) => {
        const b = pill(o, () => {
          [...c.querySelectorAll('.opt')].forEach((x) => (x.disabled = true));
          b.classList.add(k === q.answer ? 'right' : 'wrong');
          c.querySelectorAll('.opt')[q.answer].classList.add('right');
          nextQ(k === q.answer);
        });
        b.classList.add('opt');
        c.append(b);
      });
    }
  };
  const finish = () => {
    const p1 = score[1] / (count[1] || 1),
      p2 = score[2] / (count[2] || 1),
      p3 = count[3] ? score[3] / count[3] : 0;
    let level = 'Beginner',
      stage = 1;
    if (p1 >= 0.75 && p2 >= 0.66) {
      level = 'Intermediate';
      stage = 2;
      if (count[3] && p3 >= 0.75) {
        level = 'Advanced';
        stage = 3;
      }
    }
    localStorage['yapsiLevel_' + lang] = level;
    localStorage.yapsiLevel = level;
    const un = load('yapsiUnlock', {});
    un[lang] = stage;
    store('yapsiUnlock', un);
    // Place them on the path: tested words count as known; skip ahead when they test higher.
    qs.filter((q) => q.english).forEach((q) => {
      const r = rowFor(q.english);
      addToStudy(localLesson(r), true);
    });
    if (stage >= 2)
      mine().forEach((w) => {
        if (w.box < LEARNED) {
          w.box = LEARNED;
          w.due = Date.now() + BOXES[LEARNED] * DAY;
        }
        if (!(w.sbox >= 0) && w.sentence) {
          w.sbox = 0;
          w.sdue = Date.now();
        }
      });
    store('yapsiWords', saved);
    c.replaceChildren(node('h2', 'Your level: ' + level));
    c.append(
      node('p', 'Words ' + score[1] + '/' + count[1] + ' · Sentences ' + score[2] + '/' + count[2] + (count[3] ? ' · Grammar ' + score[3] + '/' + count[3] : '')),
      node('p', ['', 'Start with everyday words — you’ll unlock sentences as you go.', 'You’re ready for sentences. Words you know are marked learned.', 'Jump straight into conversations — Yapsi will push you.'][stage]),
      pill('Go to my path →', () => openPanel('dictionary')),
    );
  };
  ask();
}
function bubble(t, m) {
  let log = $('chatlog');
  if (!log) return;
  let b = node('div', t);
  b.className = 'bubble' + (m ? ' mine' : '');
  if (!m) b.append(button('sound', 'Hear reply', () => say(t)));
  log.append(b);
  log.scrollTop = log.scrollHeight;
}
async function chat(scene = false) {
  scene = scene === true;
  let i = $('message'),
    t = i?.value.trim();
  if (!t || busy) return;
  busy = true;
  i.value = '';
  bubble(t, true);
  status('Yapsi is thinking…');
  try {
    let d = await api({
      action: 'chat',
      message: t,
      history: history.slice(-10).map((h) => ({ role: h.role, content: h.content })),
      words: saved
        .filter((w) => w.lang === lang)
        .map((w) => w.word)
        .slice(0, 15),
      image: scene ? frame() : null,
    });
    let c = d.correction?.better ? d.correction : null;
    let rt = localStorage.yapsiRoutesOn !== 'off' && Array.isArray(d.routes) ? d.routes.filter((r) => r?.say).slice(0, 3) : [];
    history.push(
      { role: 'user', content: t },
      { role: 'assistant', content: d.reply, ...(c ? { correction: c } : {}), ...(rt.length ? { routes: rt, from: c?.better || t } : {}) },
    );
    saveChat();
    award(3, 'chat', true);
    if (c) fix(c);
    if (rt.length) showRoutes(rt, c?.better || t);
    bubble(d.reply, false);
    status('');
    busy = false;
    sayAll(
      c && c.better
        ? [
            [c.better, lang],
            [d.reply, lang],
          ]
        : [[d.reply, lang]],
      () => {
        if (coachOn()) setTimeout(coachListen, 250);
      },
    );
  } catch (e) {
    status(e.message);
    if ($('message')) $('message').value = t;
    coach = false;
    coachBtn();
  } finally {
    busy = false;
  }
}
// Other routes: like a local who knows several roads to the same place,
// show 2-3 other natural ways a native speaker would say what the learner meant.
const ROUTE_STYLE = { casual: '😎 Casual', everyday: '🙂 Everyday', formal: '🎩 Formal' };
function showRoutes(list, from) {
  let log = $('chatlog');
  if (!log || !list?.length) return;
  let b = node('div', '');
  b.className = 'bubble routes';
  b.append(node('b', '🛣️ Other ways a local would say it'));
  list.forEach((r) => {
    let row = node('div', '');
    row.className = 'route';
    let t = node('div', '');
    let st = node('small', ROUTE_STYLE[r.style] || ROUTE_STYLE.everyday);
    st.className = 'rs ' + (r.style || 'everyday');
    t.append(st, node('p', r.say));
    if (r.note) t.append(node('small', r.note));
    let sv = button('save', 'Save this way to say it', () => {
      if (!routesSaved.some((x) => x.say === r.say && x.lang === lang)) {
        routesSaved.unshift({ say: r.say, style: r.style || 'everyday', note: r.note || '', from: from || '', lang });
        routesSaved = routesSaved.slice(0, 300);
        store('yapsiRoutes', routesSaved);
        if (typeof award === 'function') award(1, 'route', true);
      }
      sv.classList.add('active');
      if (typeof toast === 'function') toast('🛣️ Saved to Local ways');
    });
    if (routesSaved.some((x) => x.say === r.say && x.lang === lang)) sv.classList.add('active');
    row.append(t, button('sound', 'Hear it', () => say(r.say)), sv);
    b.append(row);
  });
  log.append(b);
  log.scrollTop = log.scrollHeight;
}
function fix(c, log_it = true) {
  if (log_it) {
    mistakes.unshift({ said: c.said || '', better: c.better, why: c.why || '', lang, box: 0, due: Date.now() });
    mistakes = mistakes.slice(0, 200);
    store('yapsiMistakes', mistakes);
  }
  let log = $('chatlog');
  if (!log) return;
  let b = node('div', '');
  b.className = 'bubble fix';
  let h = node('b', '✎ Try saying: ');
  b.append(h, document.createTextNode(c.better));
  if (c.why) b.append(node('p', c.why));
  b.append(button('sound', 'Hear correction', () => say(c.better)));
  log.append(b);
  log.scrollTop = log.scrollHeight;
}
let coach = false,
  misses = 0;
function coachOn() {
  return coach && !$('panel').hidden && !!$('chatlog');
}
function coachBtn() {
  let b = $('coach');
  if (b) {
    b.classList.toggle('active', coach);
    b.querySelector('span').textContent = coach ? 'Coach on' : 'Live coach';
  }
}
function coachListen() {
  if (!coachOn()) {
    coach = false;
    coachBtn();
    return;
  }
  listen(
    (t) => {
      misses = 0;
      $('message').value = t;
      chat();
    },
    lang,
    () => {
      if (coachOn() && ++misses < 3) setTimeout(coachListen, 300);
      else {
        coach = false;
        coachBtn();
        status('Coach paused — tap Live coach to resume');
      }
    },
  );
}
function toggleCoach() {
  coach = !coach;
  misses = 0;
  coachBtn();
  if (coach) {
    if (!history.length) {
      $('message').value = 'Start a simple conversation with me and correct my mistakes.';
      chat();
    } else coachListen();
  } else {
    try {
      recog?.abort();
    } catch (e) {}
    speechSynthesis.cancel();
    status('');
  }
}
function norm(t) {
  return (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function sim(a, b) {
  if (a === b) return 1;
  let m = a.length,
    n = b.length,
    d = [...Array(n + 1).keys()];
  for (let i = 1; i <= m; i++) {
    let p = d[0];
    d[0] = i;
    for (let j = 1; j <= n; j++) {
      let t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = t;
    }
  }
  return 1 - d[n] / Math.max(m, n, 1);
}
function practice(d, fb) {
  fb.hidden = false;
  fb.className = 'fb';
  fb.textContent = 'Say: ' + d.word;
  listen(
    async (t) => {
      let a = norm(soundKey(t, d.lang)),
        w = norm(soundKey(d.word, d.lang)),
        core = w.split(' ').pop(),
        score = Math.max(sim(a, w), sim(a, core), a.includes(core) ? 1 : 0);
      if (score >= 0.8) {
        fb.className = 'fb ok';
        fb.textContent = '✓ Great! Heard “' + t + '”';
        return;
      }
      fb.className = 'fb no';
      fb.textContent = 'Heard “' + t + '” — not quite. Listen and try again.';
      say(d.word, d.lang, null, 0.65);
      try {
        let r = await api({
          action: 'check',
          target: d.word,
          heard: t,
          language: langName(d.lang),
        });
        fb.className = 'fb ' + (r.ok ? 'ok' : 'no');
        fb.textContent = (r.ok ? '✓ ' : '') + r.feedback + (r.tip ? '\n💡 ' + r.tip : '');
        fb.style.whiteSpace = 'pre-wrap';
      } catch (e) {}
    },
    d.lang,
    () => {
      fb.textContent = 'Didn’t catch that — tap the mic and try again.';
    },
  );
}
function voiceScene() {
  openPanel('chat');
  listen((t) => {
    $('message').value = t;
    chat(true);
  });
}
const ios =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function showInstall(on) {
  ['install', 'install2'].forEach((id) => {
    let b = $(id);
    b.innerHTML = icon('download') + '<span>' + (id === 'install' ? 'Install' : 'Install Yapsi') + '</span>';
    b.hidden = !on || standalone();
  });
}
async function install() {
  if (installEvent) {
    installEvent.prompt();
    let r = await installEvent.userChoice.catch(() => ({}));
    installEvent = null;
    if (r.outcome === 'accepted') showInstall(false);
  } else if (standalone()) status('Yapsi is already installed');
  else if (ios) {
    let c = panel('Install Yapsi');
    c.append(
      node('p', '1. Tap the Share button in Safari.'),
      node('p', '2. Choose “Add to Home Screen”.'),
      node('p', '3. Tap Add — Yapsi opens full-screen and works offline.'),
    );
  } else status('Use your browser menu → Install app / Add to Home screen');
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
  showInstall(true);
});
window.addEventListener('appinstalled', () => {
  installEvent = null;
  showInstall(false);
  status('Yapsi installed');
});
showInstall(ios);
setTimeout(() => {
  const n = dueCards().length;
  if (n && $('status').hidden) {
    status('📚 ' + n + ' card' + (n > 1 ? 's' : '') + ' in today’s practice — open My dictionary');
    setTimeout(() => status(''), 5000);
  }
}, 1500);
window.addEventListener('pagehide', stop);
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});


// ---------- Reminders: work offline via the service worker ----------
// The page saves a small snapshot (due cards, streak, reminder time) to Cache Storage;
// the service worker reads it on a periodic background sync and shows the reminder — no network needed.
async function snapshot() {
  try {
    const st = streak(),
      due = dueCards().length;
    const c = await caches.open('yapsi-state');
    await c.put(
      '/__state',
      new Response(
        JSON.stringify({
          on: localStorage.yapsiRemind && localStorage.yapsiRemind !== 'off',
          hour: Number(localStorage.yapsiRemind) || 19,
          due,
          streak: st.n,
          practicedToday: st.last === today(),
          lang: endo[codes.indexOf(lang)],
          flag: flags[codes.indexOf(lang)],
          last: (await (await c.match('/__state'))?.json().catch(() => ({})))?.last || '',
        }),
        { headers: { 'Content-Type': 'application/json' } },
      ),
    );
  } catch (e) {}
}
function reminderSelect() {
  const sel = node('select', '');
  [['off', 'Off'], ['8', 'Mornings (8 am)'], ['12', 'Midday (12 pm)'], ['19', 'Evenings (7 pm)'], ['21', 'Night (9 pm)']].forEach((x) =>
    sel.add(new Option(x[1], x[0])),
  );
  sel.value = localStorage.yapsiRemind || 'off';
  sel.onchange = async () => {
    if (sel.value !== 'off') {
      const ok = await enableReminders();
      if (!ok) {
        sel.value = 'off';
        return;
      }
    }
    localStorage.yapsiRemind = sel.value;
    snapshot();
    status(sel.value === 'off' ? 'Reminders off' : 'Reminder set ✓');
  };
  return sel;
}
async function enableReminders() {
  if (!('Notification' in window) || !navigator.serviceWorker) {
    status('Notifications aren’t supported in this browser');
    return false;
  }
  if ((await Notification.requestPermission()) !== 'granted') {
    status('Allow notifications for Yapsi in your browser settings');
    return false;
  }
  const reg = await navigator.serviceWorker.ready;
  try {
    if ('periodicSync' in reg) await reg.periodicSync.register('yapsi-daily', { minInterval: 6 * 3600e3 });
  } catch (e) {}
  if (!('periodicSync' in reg) || !standalone())
    status('Reminders run best when Yapsi is installed — tap Install');
  reg.showNotification('Yapsi reminders are on', {
    body: 'We’ll nudge you once a day — even when you’re offline.',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    tag: 'yapsi-setup',
  }).catch(() => {});
  return true;
}
document.addEventListener('visibilitychange', () => document.hidden && snapshot());
addEventListener('load', () => setTimeout(snapshot, 2000));
// One-time "works offline" notice once the app is cached (only if notifications are already allowed).
navigator.serviceWorker?.ready.then((reg) => {
  if (window.Notification?.permission === 'granted' && !localStorage.yapsiOfflineReady) {
    localStorage.yapsiOfflineReady = 1;
    reg.showNotification('Yapsi is ready offline', {
      body: 'Your words, letters, tracing and review all work without a connection.',
      icon: 'icon-192.png',
      badge: 'badge-96.png',
      tag: 'yapsi-offline',
    }).catch(() => {});
  }
});
