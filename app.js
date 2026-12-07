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
    o = params.get('open');
  if (['chat', 'dictionary'].includes(o)) addEventListener('load', () => openPanel(o));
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
function clearTag() {
  $('tag').hidden = true;
  $('marker').hidden = true;
  current = null;
}
function showTag() {
  if (!current) return;
  $('panel').hidden = true;
  $('tagword').textContent = flags[codes.indexOf(current.lang)] + ' ' + current.word;
  $('tag').hidden = false;
  let t = $('tag'),
    x = anchor.x * innerWidth,
    y = anchor.y * innerHeight;
  t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, x + 24)) + 'px';
  t.style.top = Math.max(76, Math.min(innerHeight - t.offsetHeight - 80, y - t.offsetHeight - 12)) + 'px';
}
window.addEventListener('resize', () => {
  if (!$('tag').hidden) showTag();
});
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
function say(t, l = lang, done, rate) {
  if (!window.speechSynthesis) {
    status('Speech playback unavailable');
    return done?.();
  }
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
  speechSynthesis.cancel();
  try {
    recog?.abort();
  } catch (e) {}
  let r = (recog = new R()),
    got = false;
  r.lang = l;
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
function frame() {
  let v = $('video').hidden ? $('photo') : $('video'),
    w = v.videoWidth || v.naturalWidth,
    h = v.videoHeight || v.naturalHeight;
  if (!w) return null;
  let c = $('canvas'),
    s = Math.min(1, 1000 / Math.max(w, h));
  c.width = w * s;
  c.height = h * s;
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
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
function point(e) {
  $('panel').hidden = true;
  let v = e.currentTarget,
    r = v.getBoundingClientRect(),
    w = v.videoWidth || v.naturalWidth,
    h = v.videoHeight || v.naturalHeight;
  if (!w) return;
  let s = Math.max(r.width / w, r.height / h),
    x = (e.clientX - r.left - (r.width - w * s) / 2) / (w * s),
    y = (e.clientY - r.top - (r.height - h * s) / 2) / (h * s);
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  anchor = { x: e.clientX / innerWidth, y: e.clientY / innerHeight };
  $('marker').hidden = false;
  $('marker').style.left = e.clientX + 'px';
  $('marker').style.top = e.clientY + 'px';
  identify({ x, y });
}
$('video').onclick = point;
$('photo').onclick = point;
function scanCenter() {
  anchor = { x: 0.5, y: 0.5 };
  if (frame()) identify({ x: 0.5, y: 0.5 });
  else status('Open the camera or upload a photo first');
}
let API = localStorage.yapsiApi || 'api';
async function api(d) {
  if (!navigator.onLine) throw Error('You are offline — AI needs a connection');
  let body = JSON.stringify({
      language: langName(),
      native: langName(native),
      level: localStorage.yapsiLevel || 'Beginner',
      correct: localStorage.yapsiCorrect !== 'off',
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
    note: 'Offline vocabulary',
  };
}
async function identify(p) {
  $('panel').hidden = true;
  if (busy) return;
  $('tag').hidden = true;
  let image = frame();
  if (!image) return;
  busy = true;
  status('Yapsi is looking…');
  try {
    let d = await api({ action: 'identify', image, point: p });
    current = { ...d, lang };
    cacheId(current);
    showTag();
    if (mode === 'video') say(d.word + '. ' + d.sentence);
    status('Object identified');
  } catch (e) {
    clearTag();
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
    c = panel(d.english || 'Object');
  let w = node('div', d.word);
  w.className = 'word';
  c.append(
    w,
    node('p', d.pronunciation || ''),
    node('p', d.sentence || ''),
    node('p', d.translation || ''),
    node('p', d.note || ''),
  );
  let r = node('div', '');
  r.className = 'row';
  r.append(
    button('sound', 'Hear word', () => say(d.word, d.lang)),
    button('video', 'Hear sentence', () => say(d.sentence, d.lang)),
    button('mic', 'Repeat word — Yapsi will check you', () => practice(d, fb)),
    button('save', 'Save vocabulary', () => {
      if (!saved.some((x) => x.word === d.word && x.lang === d.lang))
        saved.unshift({ ...d, box: 0, due: Date.now() });
      store('yapsiWords', saved);
      status('Saved — it’s in your daily review');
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
function openPanel(k) {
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
        let old = current;
        lang = l;
        localStorage.yapsiLang = l;
        history = loadChat(l);
        flag();
        $('panel').hidden = true;
        if (old) {
          let match = lex.find((r) => r[0].toLowerCase() === (old.english || '').toLowerCase()),
            hit = cachedId(old.english, l);
          if (hit) {
            current = hit;
            showTag();
          } else if (match) {
            current = localLesson(match);
            showTag();
          } else {
            clearTag();
            try {
              let d = await api({ action: 'identify', object: old.english });
              current = { ...d, lang: l };
              cacheId(current, l);
              showTag();
            } catch (e) {
              status(e.message);
            }
          }
        } else status(names[i]);
      };
      grid.append(b);
    });
    c.append(grid);
  }
  if (k === 'dictionary') return dictionary(c, 'words');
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
          ? lex.filter((r) => r.some((t) => t.toLowerCase().includes(q))).map(localLesson)
          : saved.filter((r) => (r.word + ' ' + r.english).toLowerCase().includes(q));
      data.forEach((d) => {
        let a = node('div', '');
        a.className = 'entry';
        let t = node('div', d.word + ' · ' + d.english);
        a.append(
          t,
          button('sound', 'Listen', () => say(d.word, d.lang)),
          button('book', 'Open lesson', () => {
            current = d;
            anchor = { x: 0.5, y: 0.5 };
            showTag();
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
    history.forEach((h) => {
      if (h.correction) fix(h.correction, false);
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
    lv.value = localStorage.yapsiLevel || 'Beginner';
    lv.onchange = () => {
      localStorage.yapsiLevel = lv.value;
    };
    let co = node('select', '');
    [
      ['on', 'On — correct my mistakes'],
      ['off', 'Off — just chat'],
    ].forEach((x) => co.add(new Option(x[1], x[0])));
    co.value = localStorage.yapsiCorrect || 'on';
    co.onchange = () => (localStorage.yapsiCorrect = co.value);
    let nv = node('select', '');
    codes.forEach((l, i) => nv.add(new Option(flags[i] + ' ' + names[i], l)));
    nv.value = native;
    nv.onchange = () => (native = localStorage.yapsiNative = nv.value);
    c.append(
      node('p', 'I speak (explanations & translations)'),
      nv,
      node('p', 'Speech speed'),
      s,
      node('p', 'My level'),
      lv,
      node('p', 'AI corrections'),
      co,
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
// ---------- My dictionary: Words · Mistakes · Review ----------
const BOXES = [0, 1, 3, 7, 14, 30]; // days until next review per Leitner box
function dueCards() {
  const now = Date.now();
  return [
    ...saved.filter((w) => (w.due ?? 0) <= now).map((w) => ({ kind: 'word', item: w })),
    ...mistakes.filter((m) => (m.due ?? 0) <= now).map((m) => ({ kind: 'fix', item: m })),
  ];
}
function streak() {
  const s = load('yapsiStreak', { last: '', n: 0 });
  const yest = new Date(Date.now() - DAY).toLocaleDateString('en-CA');
  return s.last === today() || s.last === yest ? s : { last: s.last, n: 0 };
}
function bumpStreak() {
  const s = streak();
  if (s.last !== today()) store('yapsiStreak', { last: today(), n: s.n + 1 });
}
function grade(card, ok) {
  const it = card.item;
  it.box = ok ? Math.min((it.box || 0) + 1, BOXES.length - 1) : 0;
  it.due = Date.now() + (ok ? BOXES[it.box] * DAY : 10 * 60e3);
  store('yapsiWords', saved);
  store('yapsiMistakes', mistakes);
  bumpStreak();
}
function pill(label, fn, active) {
  const b = node('button', label);
  b.className = 'pill' + (active ? ' active' : '');
  b.onclick = fn;
  return b;
}
function dictionary(c, tab) {
  c.replaceChildren(node('h2', 'My dictionary'));
  const due = dueCards().length,
    st = streak();
  const tabs = node('div', '');
  tabs.className = 'row';
  tabs.append(
    pill('Words ' + saved.length, () => dictionary(c, 'words'), tab === 'words'),
    pill('Mistakes ' + mistakes.length, () => dictionary(c, 'mistakes'), tab === 'mistakes'),
    pill('Review' + (due ? ' · ' + due : ''), () => dictionary(c, 'review'), tab === 'review'),
  );
  c.append(tabs);
  if (st.n) c.append(node('p', '🔥 ' + st.n + '-day streak'));
  if (tab === 'words') {
    let input = node('input', ''),
      list = node('div', '');
    input.placeholder = 'Search in any language';
    c.append(input, list);
    const render = () => {
      list.replaceChildren();
      const q = input.value.toLowerCase();
      const data = saved.filter((r) => (r.word + ' ' + r.english).toLowerCase().includes(q));
      data.forEach((d) => {
        let a = node('div', '');
        a.className = 'entry';
        a.append(
          node('div', flags[codes.indexOf(d.lang)] + ' ' + d.word + ' · ' + d.english),
          button('sound', 'Listen', () => say(d.word, d.lang)),
          button('book', 'Open lesson', () => {
            current = d;
            anchor = { x: 0.5, y: 0.5 };
            showTag();
          }),
          button('close', 'Remove word', () => {
            saved.splice(saved.indexOf(d), 1);
            store('yapsiWords', saved);
            render();
          }),
        );
        list.append(a);
      });
      if (!data.length) list.append(node('p', saved.length ? 'No matching words' : 'Tap 🔖 on any lesson to save words here.'));
    };
    input.oninput = render;
    render();
  }
  if (tab === 'mistakes') {
    if (!mistakes.length) c.append(node('p', 'Corrections from your conversations with Yapsi will collect here.'));
    mistakes.forEach((m) => {
      let a = node('div', '');
      a.className = 'entry';
      let t = node('div', '');
      t.append(node('small', flags[codes.indexOf(m.lang)] + ' You said: ' + m.said), node('p', '✎ ' + m.better));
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
  if (tab === 'review') review(c);
}
function review(c) {
  const cards = dueCards();
  const box = node('div', '');
  box.className = 'fb';
  c.append(box);
  if (!cards.length) {
    box.textContent = saved.length || mistakes.length
      ? '✓ All caught up! Come back tomorrow to keep your streak.'
      : 'Save words or chat with Yapsi — your review cards will appear here.';
    return;
  }
  const card = cards[0],
    it = card.item,
    word = card.kind === 'word';
  const answer = word ? it.word : it.better,
    l = it.lang;
  box.append(
    node('small', (word ? 'How do you say this in ' : 'Fix this — ') + langName(l) + (word ? '?' : '')),
    node('p', word ? it.english + (it.translation ? ' — “' + it.translation + '”' : '') : it.said),
  );
  const reveal = node('div', '');
  reveal.hidden = true;
  const ans = node('div', answer);
  ans.className = 'word';
  const fb = node('div', '');
  fb.className = 'fb';
  fb.hidden = true;
  const r = node('div', '');
  r.className = 'row';
  r.append(
    button('sound', 'Hear answer', () => say(answer, l)),
    button('mic', 'Say it — Yapsi will check you', () => practice({ word: answer, lang: l }, fb)),
    pill('Again', () => {
      grade(card, false);
      dictionary(c, 'review');
    }),
    pill('Got it ✓', () => {
      grade(card, true);
      dictionary(c, 'review');
    }),
  );
  reveal.append(ans, r, fb);
  if (!word && it.why) reveal.insertBefore(node('p', it.why), r);
  const show = pill('Show answer', () => {
    reveal.hidden = false;
    show.remove();
    say(answer, l);
  });
  box.append(show, reveal);
  c.append(node('small', cards.length + ' card' + (cards.length > 1 ? 's' : '') + ' due'));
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
    history.push({ role: 'user', content: t }, { role: 'assistant', content: d.reply, ...(c ? { correction: c } : {}) });
    saveChat();
    if (c) fix(c);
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
      let a = norm(t),
        w = norm(d.word),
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
    status('📚 ' + n + ' review card' + (n > 1 ? 's' : '') + ' due — open My dictionary');
    setTimeout(() => status(''), 5000);
  }
}, 1500);
window.addEventListener('pagehide', stop);
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
