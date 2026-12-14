// Yapsi — Play: XP & levels, missions, Home Dex, places (saved labels), games, duels, role-play,
// stories, culture, hands-free, voice clips, badges, weekly recap. Loaded after app.js and letters.js.

// ---------- everyday item data ----------
const EMOJI = { apple: '🍎', cup: '🥤', book: '📖', chair: '🪑', water: '💧', table: '🍽️', phone: '📱', car: '🚗', door: '🚪', window: '🪟', banana: '🍌', bottle: '🧴', shoe: '👟', bag: '👜', key: '🔑', dog: '🐕', cat: '🐈', bed: '🛏️', computer: '💻', spoon: '🥄', fork: '🍴', plate: '🍽️', bread: '🍞', coffee: '☕', tree: '🌳', bicycle: '🚲', clock: '⏰', umbrella: '☂️', flower: '🌸', bus: '🚌' };
const SETS = {
  kitchen: { name: 'Kitchen', icon: '🍳', words: ['cup', 'water', 'bottle', 'spoon', 'fork', 'plate', 'bread', 'coffee', 'apple', 'banana'] },
  home: { name: 'Home', icon: '🏠', words: ['book', 'chair', 'table', 'phone', 'door', 'window', 'bed', 'computer', 'clock', 'key'] },
  outside: { name: 'Out & about', icon: '🌳', words: ['car', 'tree', 'bicycle', 'bus', 'flower', 'dog', 'cat', 'umbrella', 'shoe', 'bag'] },
};
const CAT_OF = {};
for (const k in SETS) SETS[k].words.forEach((w) => (CAT_OF[w] = k));
const catOf = (d) => CAT_OF[(d.english || '').toLowerCase()] || (d.category === 'food' ? 'kitchen' : d.category === 'animal' || d.category === 'nature' ? 'outside' : d.category) || 'other';
const emo = (english) => EMOJI[(english || '').toLowerCase()] || '';

// ---------- XP, levels, daily log ----------
const XP = () => Number(localStorage.yapsiXP || 0);
const levelOf = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
const xpFor = (lv) => 50 * (lv - 1) ** 2;
function logDay(kind, n = 1) {
  const L = load('yapsiLog', {}),
    d = (L[today()] ||= {});
  d[kind] = (d[kind] || 0) + n;
  const keys = Object.keys(L).sort();
  while (keys.length > 60) delete L[keys.shift()];
  store('yapsiLog', L);
}
function award(xp, kind, quiet) {
  const before = levelOf(XP());
  localStorage.yapsiXP = XP() + xp;
  logDay('xp', xp);
  if (kind) logDay(kind);
  const after = levelOf(XP());
  if (after > before) toast('⭐ Level ' + after + '! Keep it up.');
  else if (!quiet && xp >= 10) toast('+' + xp + ' XP');
  checkMissions(kind);
  checkBadges();
}
let toastT;
function toast(t) {
  let el = $('toast');
  if (!el) {
    el = node('div', '');
    el.id = 'toast';
    document.body.append(el);
  }
  el.textContent = t;
  el.className = 'show';
  clearTimeout(toastT);
  toastT = setTimeout(() => (el.className = ''), 2200);
}

// ---------- daily missions (scavenger hunts) ----------
function seedRand(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)), (h >>> 0) / 4294967296);
}
function missions() {
  const r = seedRand(today() + lang),
    dex = load('yapsiDex_' + lang, {});
  const missing = lex.map((x) => x[0]).filter((e) => !dex[e]);
  const pickWord = missing.length ? missing[Math.floor(r() * missing.length)] : lex[Math.floor(r() * lex.length)][0];
  const cats = Object.keys(SETS),
    cat = cats[Math.floor(r() * cats.length)];
  const pool = [
    { id: 'scan3', text: '📸 Scan 3 things', goal: 3, kind: 'scans' },
    { id: 'word', text: 'Find a ' + emo(pickWord) + ' ' + (rowFor(pickWord)?.[codes.indexOf(native)] || pickWord) + ' and scan it', goal: 1, kind: 'found:' + pickWord },
    { id: 'cat', text: 'Find something from the ' + SETS[cat].icon + ' ' + SETS[cat].name.toLowerCase(), goal: 1, kind: 'cat:' + cat },
    { id: 'part', text: '⭕ Circle just PART of something', goal: 1, kind: 'traced' },
    { id: 'letters', text: '✍️ Trace 3 letters', goal: 3, kind: 'letters' },
    { id: 'practice', text: '▶ Finish today’s practice', goal: 1, kind: 'practiceDone' },
    { id: 'game', text: '🎮 Play a quick game', goal: 1, kind: 'games' },
    { id: 'rp', text: '🎭 Finish a role-play scene', goal: 1, kind: 'roleplays' },
  ];
  const chosen = [pool[1], pool[2]],
    rest = pool.filter((m) => !chosen.includes(m));
  chosen.push(rest[Math.floor(r() * rest.length)]);
  const L = load('yapsiLog', {})[today()] || {};
  return chosen.map((m) => ({ ...m, have: Math.min(m.goal, L[m.kind] || 0) }));
}
function checkMissions() {
  const done = load('yapsiMissionsDone', {}),
    k = today() + lang;
  missions().forEach((m) => {
    if (m.have >= m.goal && !done[k + m.id]) {
      done[k + m.id] = 1;
      store('yapsiMissionsDone', done);
      localStorage.yapsiXP = XP() + 25;
      logDay('missions');
      toast('🎯 Mission complete: ' + m.text.replace(/^\S+\s/, '') + ' · +25 XP');
    }
  });
}

// ---------- Home Dex + thumbnails + saved places ----------
let lastShot = null;
function captureShot() {
  const v = visibleMedia(),
    w = v.videoWidth || v.naturalWidth,
    h = v.videoHeight || v.naturalHeight;
  if (!w) return null;
  const s = Math.min(1, 900 / Math.max(w, h)),
    c = document.createElement('canvas');
  c.width = w * s;
  c.height = h * s;
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  return { id: Date.now(), canvas: c };
}
async function putBlob(cacheName, key, blob) {
  try {
    await (await caches.open(cacheName)).put(key, new Response(blob));
  } catch (e) {}
}
async function getURL(cacheName, key) {
  try {
    const r = await (await caches.open(cacheName)).match(key);
    return r ? URL.createObjectURL(await r.blob()) : '';
  } catch (e) {
    return '';
  }
}
function thumbFrom(shot, img) {
  if (!shot || !img) return;
  const C = shot.canvas,
    W = C.width,
    H = C.height;
  let side = Math.min(W, H) * 0.34,
    cx = img.x * W,
    cy = img.y * H;
  if (img.box) {
    side = Math.max((img.box[2] - img.box[0]) * W, (img.box[3] - img.box[1]) * H) * 1.15;
    cx = ((img.box[0] + img.box[2]) / 2) * W;
    cy = ((img.box[1] + img.box[3]) / 2) * H;
  }
  side = Math.max(40, Math.min(side, Math.min(W, H)));
  const t = document.createElement('canvas');
  t.width = t.height = 160;
  t.getContext('2d').drawImage(C, Math.max(0, Math.min(W - side, cx - side / 2)), Math.max(0, Math.min(H - side, cy - side / 2)), side, side, 0, 0, 160, 160);
  return t;
}
// Called by the camera after objects are identified.
function onScanned(list, shot, pts) {
  const dex = load('yapsiDex_' + lang, {});
  list.forEach((t) => {
    const d = t.d,
      en = (d.english || d.word).toLowerCase(),
      isNew = !dex[en];
    dex[en] = { word: d.word, english: en, cat: catOf(d), at: dex[en]?.at || Date.now(), n: (dex[en]?.n || 0) + 1, rare: !CAT_OF[en] };
    logDay('scans');
    logDay('found:' + en);
    logDay('cat:' + catOf(d));
    if (t.img?.box) logDay('traced');
    const th = thumbFrom(shot, t.img);
    if (th) th.toBlob((b) => b && putBlob('yapsi-thumbs', '/thumb/' + lang + '/' + encodeURIComponent(en), b), 'image/jpeg', 0.8);
    if (isNew) toast((dex[en].rare ? '✨ Rare find: ' : '📗 New in your Dex: ') + d.word);
  });
  store('yapsiDex_' + lang, dex);
  award(5 * list.length, null, true);
  lastShot = shot;
}
async function savePlace() {
  const withImg = tags.filter((t) => t.img && t.shot === lastShot?.id);
  if (!lastShot || !withImg.length) return status('Scan something first, then save the place');
  const name = 'Place ' + (load('yapsiPlaces', []).length + 1);
  const id = 'p' + Date.now();
  lastShot.canvas.toBlob(async (b) => {
    await putBlob('yapsi-places', '/place/' + id, b);
    const places = load('yapsiPlaces', []);
    places.unshift({ id, name, at: Date.now(), tags: withImg.map((t) => ({ english: t.d.english, img: t.img, d: { ...t.d } })) });
    store('yapsiPlaces', places.slice(0, 30));
    toast('📍 Saved — find it in Play → My places');
    award(10, 'places', true);
  }, 'image/jpeg', 0.82);
}
async function openPlace(p) {
  const url = await getURL('yapsi-places', '/place/' + p.id);
  if (!url) return status('That photo is no longer on this device');
  $('panel').hidden = true;
  try {
    stop();
  } catch (e) {}
  const ph = $('photo');
  ph.onload = async () => {
    const g = geom(ph),
      out = [];
    for (const t of p.tags) {
      // show labels in the CURRENT learning language
      let d = cachedId(t.english, lang) || (rowFor(t.english) ? localLesson(rowFor(t.english)) : null);
      if (!d && t.d.lang === lang) d = t.d;
      if (!d)
        try {
          d = { ...(await api({ action: 'identify', object: t.english })), lang, native_lang: native };
          cacheId(d, lang);
        } catch (e) {
          d = t.d;
        }
      const a = {
        x: (g.r.left + (g.r.width - g.w * g.s) / 2 + t.img.x * g.w * g.s) / innerWidth,
        y: (g.r.top + (g.r.height - g.h * g.s) / 2 + t.img.y * g.h * g.s) / innerHeight,
      };
      out.push({ d, a, img: t.img });
    }
    tags = [];
    addTags(out);
    status(p.name + ' · ' + langName());
  };
  ph.src = url;
  ph.hidden = false;
  $('video').hidden = true;
  $('welcome').hidden = true;
}

// ---------- streak freezes ----------
function freezes() {
  return Number(localStorage.yapsiFreeze || 0);
}

// ---------- Play hub ----------
function playHub(c) {
  const xp = XP(),
    lv = levelOf(xp),
    st = streak();
  const head = node('div', '');
  head.className = 'stage';
  head.append(
    node('div', '⭐ Level ' + lv + ' · ' + xp + ' XP' + (st.n ? '   🔥 ' + st.n : '') + (freezes() ? '   🧊×' + freezes() : '')),
    node('small', xpFor(lv + 1) - xp + ' XP to level ' + (lv + 1) + (freezes() ? ' · streak freezes protect a missed day' : ' · earn a 🧊 streak freeze every 7 days')),
  );
  const b = node('i', '');
  b.style.setProperty('--p', Math.round((100 * (xp - xpFor(lv))) / (xpFor(lv + 1) - xpFor(lv))) + '%');
  head.append(b);
  c.append(head);
  // missions
  c.append(node('small', '🎯 Today’s missions'));
  missions().forEach((m) => {
    const e = node('div', '');
    e.className = 'entry';
    e.append(node('div', (m.have >= m.goal ? '✅ ' : '⬜ ') + m.text + (m.goal > 1 ? '  ' + m.have + '/' + m.goal : '')));
    c.append(e);
  });
  const grid = node('div', '');
  grid.className = 'playgrid';
  const tile = (icon, label, fn) => {
    const t = node('button', '');
    t.className = 'ptile';
    t.append(node('b', icon), node('small', label));
    t.onclick = fn;
    grid.append(t);
  };
  tile('👂', 'Fast ears', fastEars);
  tile('🎨', 'Colors', colorsView);
  tile('🗂️', 'My lookups', lookupsView);
  tile('🖼️', 'Photo match', photoMatch);
  tile('🗣️', 'Pronounce', pronounceMenu);
  tile('💬', 'Phrases', () => phrasesView());
  tile('🎭', 'Answer me', answerMe);
  tile('📗', 'Home Dex', dexView);
  tile('📍', 'My places', placesView);
  tile('⚡', 'Speed match', () => speedMatch());
  tile('🃏', 'Memory', memoryGame);
  tile('🔤', 'Spell sprint', spellSprint);
  tile('⚔️', 'Duel a friend', duelStart);
  tile('🎭', 'Role-play', roleplayList);
  tile('📖', 'My story', storyView);
  tile('🎧', 'Hands-free', handsFree);
  tile('🎙️', 'My voice', voiceView);
  tile('🏅', 'Badges', badgesView);
  tile('📈', 'This week', recapView);
  c.append(grid);
}

function dexView() {
  const c = panel('Home Dex · ' + endo[codes.indexOf(lang)]);
  const dex = load('yapsiDex_' + lang, {});
  const all = Object.values(dex);
  c.append(node('small', all.length + ' found · ' + all.filter((x) => x.rare).length + ' rare ✨ · scan things around you to fill it'));
  for (const k in SETS) {
    const S = SETS[k],
      have = S.words.filter((w) => dex[w]).length;
    c.append(node('p', S.icon + ' ' + S.name + ' — ' + have + '/' + S.words.length + (have === S.words.length ? ' 🏆' : '')));
    const g = node('div', '');
    g.className = 'dexgrid';
    S.words.forEach((w) => g.append(dexCard(w, dex[w])));
    c.append(g);
  }
  const extra = all.filter((x) => !CAT_OF[x.english]);
  if (extra.length) {
    c.append(node('p', '✨ Rare finds'));
    const g = node('div', '');
    g.className = 'dexgrid';
    extra.forEach((x) => g.append(dexCard(x.english, x)));
    c.append(g);
  }
}
function dexCard(en, got) {
  const card = node('button', '');
  card.className = 'dex' + (got ? ' got' : '') + (got?.rare ? ' rare' : '');
  const pic = node('div', got ? emo(en) || '📷' : '❔');
  pic.className = 'dpic';
  const r = rowFor(en);
  card.append(pic, node('b', got ? got.word : '???'), node('small', got ? (r ? r[codes.indexOf(native)] : en) : emo(en) + ' ' + (r ? r[codes.indexOf(native)] : '')));
  if (got)
    getURL('yapsi-thumbs', '/thumb/' + lang + '/' + encodeURIComponent(en)).then((u) => {
      if (u) {
        pic.textContent = '';
        pic.style.backgroundImage = 'url(' + u + ')';
      }
    });
  card.onclick = () => {
    if (got) {
      current = cachedId(en, lang) || (r ? localLesson(r) : { word: got.word, english: en, lang });
      lesson();
    } else status('Find a ' + (r ? r[codes.indexOf(native)] : en) + ' and scan it to unlock this card');
  };
  return card;
}
function placesView() {
  const c = panel('My places');
  const P = load('yapsiPlaces', []);
  c.append(node('small', 'Scan a room, then tap 📍 Save place. Open it anytime — labels switch to whatever language you’re learning.'));
  if (!P.length) c.append(node('p', 'No places yet.'));
  P.forEach((p) => {
    const e = node('div', '');
    e.className = 'entry';
    const t = node('div', '');
    t.append(node('p', '📍 ' + p.name), node('small', p.tags.length + ' labels · ' + new Date(p.at).toLocaleDateString()));
    e.append(
      t,
      pill('Open', () => openPlace(p)),
      button('close', 'Delete place', async () => {
        store('yapsiPlaces', load('yapsiPlaces', []).filter((x) => x.id !== p.id));
        try {
          (await caches.open('yapsi-places')).delete('/place/' + p.id);
        } catch (e) {}
        placesView();
      }),
    );
    c.append(e);
  });
}

// ---------- games ----------
function gameWords(n, seed) {
  const r = seed ? seedRand(seed) : Math.random;
  const ws = [...mine().filter((x) => rowFor(x.english)), ...lex.map((x) => localLesson(x))].filter((d, i, a) => a.findIndex((z) => z.english === d.english) === i);
  const arr = [...ws];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}
const meaning = (d) => (emo(d.english) ? emo(d.english) + ' ' : '') + (nativeWord(d) || d.english);
function speedMatch(duel) {
  const words = duel ? gameWords(10, duel.s) : gameWords(12);
  const pool = lex.map((x) => localLesson(x));
  let i = 0,
    score = 0,
    t0 = Date.now(),
    left = 30,
    timer;
  const c = panel(duel ? '⚔️ Duel · ' + langName() : '⚡ Speed match');
  const top = node('div', ''),
    box = node('div', '');
  c.append(top, box);
  const end = () => {
    clearInterval(timer);
    const secs = Math.round((Date.now() - t0) / 100) / 10;
    box.replaceChildren();
    logDay('games');
    award(score * 3 + 5, null);
    if (duel) return duelEnd(duel, score, secs, box);
    box.append(node('h2', score + ' correct!'), pill('Play again', () => speedMatch()), pill('Back to Play', () => openPanel('dictionary', 'play')));
    const best = Number(localStorage['yapsiBestSM_' + lang] || 0);
    if (score > best) {
      localStorage['yapsiBestSM_' + lang] = score;
      box.prepend(node('p', '🏆 New best!'));
    }
  };
  const ask = () => {
    if ((!duel && left <= 0) || i >= words.length) return end();
    const d = words[i];
    top.textContent = duel ? 'Word ' + (i + 1) + '/10 · ' + score + ' correct' : '⏱ ' + left + 's · ' + score + ' correct';
    box.replaceChildren();
    const w = node('div', d.word);
    w.className = 'word';
    box.append(w, node('small', readOf(d)), button('sound', 'Hear again', () => say(d.word, lang)));
    say(d.word, lang);
    const opts = shuffle([d, ...shuffle(pool.filter((x) => x.english !== d.english)).slice(0, 3)]);
    opts.forEach((o) => {
      const b = pill(meaning(o), () => {
        const ok = o.english === d.english;
        if (ok) score++;
        box.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
        b.classList.add(ok ? 'right' : 'wrong');
        i++;
        setTimeout(ask, ok ? 350 : 900);
      });
      b.classList.add('opt');
      box.append(b);
    });
  };
  if (!duel)
    timer = setInterval(() => {
      left--;
      if (left <= 0) end();
      else top.textContent = '⏱ ' + left + 's · ' + score + ' correct';
    }, 1000);
  ask();
}
function memoryGame() {
  const ws = gameWords(6);
  const cards = shuffle(ws.flatMap((d, k) => [{ k, face: d.word, d, learn: true }, { k, face: meaning(d), d }]));
  const c = panel('🃏 Memory');
  const info = node('small', 'Match each word to its meaning.');
  const g = node('div', '');
  g.className = 'memgrid';
  c.append(info, g);
  let open = [],
    found = 0,
    moves = 0;
  cards.forEach((cd) => {
    const b = node('button', '');
    b.className = 'mem';
    b.onclick = () => {
      if (open.length === 2 || b.classList.contains('up')) return;
      b.classList.add('up');
      b.textContent = cd.face;
      if (cd.learn) say(cd.d.word, lang);
      open.push([b, cd]);
      if (open.length === 2) {
        moves++;
        const [[b1, c1], [b2, c2]] = open;
        if (c1.k === c2.k) {
          b1.classList.add('match');
          b2.classList.add('match');
          open = [];
          if (++found === ws.length) {
            info.textContent = '🎉 All pairs in ' + moves + ' moves!';
            logDay('games');
            award(20, null);
          }
        } else
          setTimeout(() => {
            [b1, b2].forEach((x) => {
              x.classList.remove('up');
              x.textContent = '';
            });
            open = [];
          }, 800);
      }
    };
    g.append(b);
  });
}
function spellSprint() {
  const targets = shuffle(spellTargets());
  let i = 0,
    score = 0,
    left = 60;
  const c = panel('🔤 Spell sprint');
  const top = node('div', ''),
    box = node('div', '');
  c.append(top, box);
  const timer = setInterval(() => {
    left--;
    top.textContent = '⏱ ' + left + 's · ' + score + ' spelled';
    if (left <= 0) finish();
  }, 1000);
  const finish = () => {
    clearInterval(timer);
    box.replaceChildren(node('h2', score + ' words spelled!'), pill('Again', spellSprint), pill('Back to Play', () => openPanel('dictionary', 'play')));
    logDay('games');
    award(score * 5 + 5, null);
  };
  const next = () => {
    if (left <= 0) return;
    const t = targets[i++ % targets.length],
      u = units(t.target);
    box.replaceChildren(pairBox(t.d, true));
    const built = node('div', 'Tap the letters in order');
    built.className = 'built';
    const tl = node('div', '');
    tl.className = 'tiles';
    let picked = [];
    shuffle(u.map((g, k) => ({ g, k }))).forEach((p) => {
      const b = node('button', p.g);
      b.className = 'tile';
      b.onclick = () => {
        if (u[picked.length] !== p.g) {
          b.classList.add('shake');
          setTimeout(() => b.classList.remove('shake'), 300);
          return;
        }
        picked.push(p);
        b.disabled = true;
        built.textContent = picked.map((x) => x.g).join('');
        if (picked.length === u.length) {
          score++;
          say(t.d.word, lang);
          setTimeout(next, 500);
        }
      };
      tl.append(b);
    });
    box.append(built, tl);
  };
  top.textContent = '⏱ 60s · 0 spelled';
  next();
}

// ---------- duels (share a link — no account needed) ----------
function duelStart() {
  const c = panel('⚔️ Duel a friend');
  c.append(node('p', 'Play 10 words as fast as you can, then send the challenge. Your friend gets the same 10 words.'));
  const name = node('input', '');
  name.placeholder = 'Your name';
  name.value = localStorage.yapsiName || '';
  c.append(name, pill('Start duel', () => {
    localStorage.yapsiName = name.value.trim().slice(0, 20);
    speedMatch({ s: Math.random().toString(36).slice(2, 8), l: lang, n: localStorage.yapsiName || 'A friend' });
  }));
}
function duelEnd(duel, score, secs, box) {
  box.append(node('h2', score + '/10 in ' + secs + 's'));
  if (duel.c != null) {
    const win = score > duel.c || (score === duel.c && secs < duel.t);
    box.append(node('p', (win ? '🏆 You beat ' : score === duel.c && secs === duel.t ? '🤝 Tie with ' : '😅 ' + duel.n + ' wins — ') + duel.n + ' (' + duel.c + '/10 in ' + duel.t + 's)'));
    if (win) award(25, 'duelsWon');
  }
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ l: lang, s: duel.s, n: localStorage.yapsiName || 'A friend', c: score, t: secs }))));
  const url = 'https://yapsi.app/?duel=' + encodeURIComponent(payload),
    text = '⚔️ I got ' + score + '/10 in ' + secs + 's on Yapsi ' + langName() + '. Beat me!';
  box.append(pill('Send challenge', () => {
    if (navigator.share) navigator.share({ title: 'Yapsi duel', text, url }).catch(() => {});
    else navigator.clipboard?.writeText(text + ' ' + url).then(() => status('Challenge link copied'));
  }), pill('Back to Play', () => openPanel('dictionary', 'play')));
}
function incomingDuel() {
  const raw = localStorage.yapsiDuelIn;
  if (!raw) return;
  localStorage.removeItem('yapsiDuelIn');
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(raw))));
    if (!codes.includes(d.l)) return;
    const c = panel('⚔️ ' + d.n + ' challenged you!');
    c.append(node('p', d.n + ' got ' + d.c + '/10 in ' + d.t + 's in ' + langName(d.l) + '. Same 10 words — can you beat it?'), pill('Accept', () => speedMatch(d)));
  } catch (e) {}
}

// ---------- role-play scenes ----------
const SCENES = [
  { id: 'cafe', icon: '☕', name: 'Cafecito window', role: 'a friendly cashier at a busy Cuban coffee window in Miami; the learner is ordering coffee and a snack', badge: 'food' },
  { id: 'restaurant', icon: '🍽️', name: 'Ordering at a restaurant', role: 'a waiter at a casual local restaurant; the learner orders a meal and asks for the bill', badge: 'food' },
  { id: 'neighbor', icon: '👋', name: 'Meeting a new neighbor', role: 'a friendly new neighbor; the learner introduces themselves (name, where from, what they do)', badge: 'intro' },
  { id: 'hotel', icon: '🏨', name: 'Hotel check-in', role: 'a hotel front-desk clerk; the learner checks in with a reservation' },
  { id: 'directions', icon: '🗺️', name: 'Asking for directions', role: 'a helpful local on the street; the learner asks how to get somewhere' },
  { id: 'market', icon: '🛒', name: 'At the market', role: 'a market vendor; the learner buys fruit and asks prices' },
  { id: 'ride', icon: '🚌', name: 'Catching a ride', role: 'a bus or shuttle driver; the learner asks where it goes, the price and when to get off' },
  { id: 'airport', icon: '✈️', name: 'Airport check-in', role: 'an airline agent; the learner checks a bag and asks about the gate' },
];
let rp = null,
  rpSaved = null;
function roleplayList() {
  const c = panel('🎭 Role-play scenes');
  c.append(node('small', 'Yapsi plays the other person. Speak or type, get corrected, then finish for a score.'));
  const done = load('yapsiRP_' + lang, {});
  SCENES.forEach((s) => {
    const e = node('div', '');
    e.className = 'entry';
    e.append(node('div', s.icon + ' ' + s.name + (done[s.id] ? '  ' + '⭐'.repeat(done[s.id]) : '')), pill('Start', () => startScene(s)));
    c.append(e);
  });
}
function startScene(s) {
  rpSaved = history;
  history = [];
  rp = s;
  openPanel('chat');
  $('message').value =
    'Let’s role-play in ' + langName() + '. You are ' + s.role + '. Stay in character, speak only ' + langName() +
    ' at my level, keep each turn short, and start the scene now with your first line.';
  chat();
}
function rpControls() {
  if (!rp || !$('chatlog')) return;
  if ($('rpbar')) return;
  const bar = node('div', '');
  bar.id = 'rpbar';
  bar.className = 'row';
  bar.append(node('small', '🎭 ' + rp.name), pill('Finish & grade', finishScene), pill('Quit', () => endScene()));
  $('chatlog').before(bar);
}
function endScene() {
  rp = null;
  if (rpSaved) history = rpSaved;
  rpSaved = null;
  $('rpbar')?.remove();
}
async function finishScene() {
  const s = rp,
    h = history.map((x) => ({ role: x.role, content: x.content }));
  status('Grading your scene…');
  try {
    const g = await api({ action: 'grade', scene: s.name + ' — ' + s.role, history: h });
    status('');
    endScene();
    const sc = Math.max(1, Math.min(5, Math.round(+g.score)));
    const done = load('yapsiRP_' + lang, {});
    done[s.id] = Math.max(done[s.id] || 0, sc);
    store('yapsiRP_' + lang, done);
    if (sc >= 3 && s.badge) {
      const b = load('yapsiCan_' + lang, {});
      b[s.badge] = 1;
      store('yapsiCan_' + lang, b);
    }
    const c = panel(s.icon + ' ' + s.name + ' · ' + '⭐'.repeat(sc));
    c.append(node('p', '👍 ' + g.good), node('p', '💡 ' + (g.improve || '')));
    (g.phrases || []).forEach((p) => {
      const e = node('div', '');
      e.className = 'entry';
      e.append(node('div', p), button('sound', 'Hear it', () => say(p, lang)));
      c.append(e);
    });
    c.append(pill('Another scene', roleplayList));
    logDay('roleplays');
    award(10 + sc * 6, null);
  } catch (e) {
    status(e.message);
  }
}

// ---------- my story ----------
async function storyView() {
  const c = panel('📖 My story');
  const words = Object.values(load('yapsiDex_' + lang, {}))
    .sort((a, b) => b.at - a.at)
    .slice(0, 5)
    .map((x) => x.word);
  const pick = words.length ? words : gameWords(4).map((d) => d.word);
  c.append(node('small', 'Starring: ' + pick.join(', ')), node('p', 'Writing your story…'));
  try {
    const s = await api({ action: 'story', words: pick });
    status('');
    c.replaceChildren(node('h2', '📖 ' + s.title));
    s.lines.forEach((l) => {
      const e = node('div', '');
      e.className = 'entry';
      const t = node('div', '');
      t.append(node('p', l.t), node('small', l.tr || ''));
      e.append(t, button('sound', 'Hear line', () => say(l.t, lang)));
      c.append(e);
    });
    c.append(pill('▶ Read it all to me', () => sayAll(s.lines.map((l) => [l.t, lang]))), pill('New story', storyView));
    logDay('stories');
    award(10, null);
  } catch (e) {
    c.append(node('p', 'Stories need a connection: ' + e.message));
  }
}

// ---------- culture cards (from a lesson) ----------
function cultureBtn(d) {
  const box = node('div', '');
  const show = (x) => {
    box.replaceChildren();
    const f = node('div', '');
    f.className = 'fb';
    f.append(node('p', '🌏 ' + x.fact));
    if (x.phrase) f.append(node('p', '💬 ' + x.phrase), node('small', x.meaning || ''), button('sound', 'Hear phrase', () => say(x.phrase, lang)));
    box.append(f);
  };
  const cached = load('yapsiCulture', {})[lang + '|' + (d.english || d.word)];
  if (cached) show(cached);
  else
    box.append(pill('🌏 Culture note', async () => {
      status('Finding a culture note…');
      try {
        const x = await api({ action: 'culture', word: d.word, english: d.english || '' });
        const all = load('yapsiCulture', {});
        all[lang + '|' + (d.english || d.word)] = x;
        store('yapsiCulture', all);
        status('');
        show(x);
        award(3, 'culture', true);
      } catch (e) {
        status(e.message);
      }
    }));
  return box;
}

// ---------- hands-free (audio) ----------
let hf = null;
function handsFree() {
  const c = panel('🎧 Hands-free');
  c.append(node('p', 'Audio-only practice for the car or a walk: Yapsi says the word, pauses so you can repeat it, then gives the meaning.'));
  const sp = node('select', '');
  [['1', 'Just listen & repeat'], ['2', 'Listen, then I answer out loud (mic)']].forEach((x) => sp.add(new Option(x[1], x[0])));
  const now = node('div', '');
  now.className = 'fb';
  c.append(sp, pill('▶ Start', () => runHF(sp.value === '2', now)), pill('■ Stop', stopHF), now);
}
function stopHF() {
  if (hf) hf.stop = true;
  speechSynthesis.cancel();
  try {
    recog?.abort();
  } catch (e) {}
}
function runHF(mic, out) {
  stopHF();
  const me = (hf = { stop: false });
  const list = gameWords(15);
  let i = 0;
  const nl = native === lang ? 'en-US' : native;
  const step = () => {
    if (me.stop || i >= list.length) {
      if (!me.stop) {
        out.textContent = '✓ Session done — ' + list.length + ' words.';
        logDay('handsfree');
        award(15, null);
      }
      return;
    }
    const d = list[i++];
    out.textContent = i + '/' + list.length + ' · ' + d.word + ' · ' + (nativeWord(d) || d.english);
    const nw = nativeWord(d) || d.english;
    if (mic)
      sayAll([[nw, nl]], () =>
        setTimeout(() => {
          if (me.stop) return;
          listen((t) => {
            const ok = norm(t).includes(norm(bare(d.word)).split(' ').pop());
            sayAll([[ok ? '✓' : d.word, ok ? nl : lang], [d.word, lang, 0.75]], () => setTimeout(step, 700));
          }, lang, () => sayAll([[d.word, lang, 0.75]], () => setTimeout(step, 700)));
        }, 300),
      );
    else sayAll([[d.word, lang], [d.word, lang, 0.7]], () => setTimeout(() => sayAll([[nw, nl]], () => setTimeout(step, 900)), 1800));
  };
  step();
}

// ---------- my voice: before / after ----------
async function voiceView() {
  const c = panel('🎙️ My voice');
  const phrase = (typeof CONJ !== 'undefined' && CONJ[lang] ? joinS(lang, CONJ[lang][0]) : 'Hello!') || 'Hello!';
  c.append(node('p', 'Record this every few weeks and hear how you improve:'), node('div', phrase), button('sound', 'Hear it', () => say(phrase, lang)));
  const list = node('div', '');
  const rec = pill('⏺ Record (6s)', async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return status('Recording isn’t supported in this browser');
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(st),
        parts = [];
      mr.ondataavailable = (e) => parts.push(e.data);
      mr.onstop = async () => {
        st.getTracks().forEach((t) => t.stop());
        await putBlob('yapsi-voice', '/voice/' + lang + '/' + Date.now(), new Blob(parts, { type: mr.mimeType }));
        status('Saved');
        award(10, 'voice');
        voiceView();
      };
      mr.start();
      status('Recording… say the sentence');
      setTimeout(() => mr.state !== 'inactive' && mr.stop(), 6000);
    } catch (e) {
      status('Microphone: ' + e.message);
    }
  });
  c.append(rec, list);
  try {
    const cache = await caches.open('yapsi-voice'),
      keys = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith('/voice/' + lang + '/'));
    keys.sort((a, b) => +a.url.split('/').pop() - +b.url.split('/').pop());
    const show = keys.length > 2 ? [keys[0], keys[keys.length - 1]] : keys;
    show.forEach(async (k, i) => {
      const ts = +k.url.split('/').pop(),
        days = Math.round((ts - +keys[0].url.split('/').pop()) / DAY);
      const a = document.createElement('audio');
      a.controls = true;
      a.src = URL.createObjectURL(await (await cache.match(k)).blob());
      const e = node('div', '');
      e.className = 'entry';
      const t = node('div', '');
      t.append(node('small', (i === 0 ? 'First · ' : 'Latest · ') + new Date(ts).toLocaleDateString() + (days ? ' (day ' + days + ')' : '')), a);
      e.append(t);
      list.append(e);
    });
    if (keys.length > 2) list.append(node('small', keys.length + ' recordings saved'));
  } catch (e) {}
}

// ---------- can-do badges ----------
function badgeList() {
  const dex = load('yapsiDex_' + lang, {}),
    p = progress(),
    can = load('yapsiCan_' + lang, {}),
    L = load('yapsiLog', {}),
    sum = (k) => Object.values(L).reduce((a, d) => a + (d[k] || 0), 0);
  const letters = Object.keys(load('yapsiLetters_' + lang, {})).length,
    total = script().length,
    conj = load('yapsiConj_' + lang, {});
  const setDone = Object.values(SETS).some((S) => S.words.every((w) => dex[w]));
  return [
    ['🔤', 'I can read the letters', letters >= Math.ceil(total * 0.8), letters + '/' + Math.ceil(total * 0.8) + ' letters traced'],
    ['📗', 'I can name 25 things', Object.keys(dex).length + p.words >= 25, Object.keys(dex).length + ' scanned'],
    ['🧩', 'I can build sentences', p.sentences >= 5, p.sentences + '/5 sentences'],
    ['🔗', 'I can join ideas', CONCEPTS.filter((k) => (conj[k] || 0) >= 2).length >= 5, 'and · but · because · so · or'],
    ['☕', 'I can order food', !!can.food, 'Score 3★ at the café or restaurant'],
    ['👋', 'I can introduce myself', !!can.intro, 'Score 3★ meeting a neighbor'],
    ['💬', 'I can hold a conversation', p.convos >= 3, p.convos + '/3 conversations'],
    ['🏆', 'Collector', setDone, 'Complete a Home Dex set'],
    ['🎯', 'Hunter', sum('missions') >= 10, sum('missions') + '/10 missions'],
    ['🔥', 'On fire', streak().n >= 7, streak().n + '/7-day streak'],
  ];
}
function checkBadges() {
  const had = load('yapsiBadges_' + lang, {});
  badgeList().forEach(([icon, name, ok]) => {
    if (ok && !had[name]) {
      had[name] = Date.now();
      store('yapsiBadges_' + lang, had);
      setTimeout(() => toast(icon + ' Badge earned: ' + name), 900);
    }
  });
}
function badgesView() {
  const c = panel('🏅 Can-do badges · ' + endo[codes.indexOf(lang)]);
  const g = node('div', '');
  g.className = 'dexgrid';
  badgeList().forEach(([icon, name, ok, hint]) => {
    const b = node('div', '');
    b.className = 'dex' + (ok ? ' got' : '');
    const pic = node('div', ok ? icon : '🔒');
    pic.className = 'dpic';
    b.append(pic, node('b', name), node('small', ok ? '✓ earned' : hint));
    g.append(b);
  });
  c.append(g);
}

// ---------- weekly recap ----------
function weekStats() {
  const L = load('yapsiLog', {}),
    days = [];
  for (let i = 6; i >= 0; i--) {
    const k = new Date(Date.now() - i * DAY).toLocaleDateString('en-CA');
    days.push([k, L[k] || {}]);
  }
  const sum = (key) => days.reduce((a, [, d]) => a + (d[key] || 0), 0);
  return { days, sum };
}
function recapView() {
  const c = panel('📈 This week');
  const { days, sum } = weekStats();
  const max = Math.max(1, ...days.map(([, d]) => d.xp || 0));
  const chart = node('div', '');
  chart.className = 'week';
  days.forEach(([k, d]) => {
    const col = node('div', '');
    const bar = node('i', '');
    bar.style.height = Math.round((60 * (d.xp || 0)) / max) + 4 + 'px';
    col.append(bar, node('small', new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'narrow' })));
    chart.append(col);
  });
  c.append(chart);
  [
    ['⭐', 'XP earned', sum('xp')],
    ['📸', 'Things scanned', sum('scans')],
    ['🃏', 'Cards practiced', sum('cards') + sum('sentences')],
    ['✍️', 'Letters traced', sum('letters')],
    ['🔤', 'Words spelled', sum('spelled')],
    ['🔗', 'Sentences joined', sum('joins')],
    ['🎭', 'Role-plays', sum('roleplays')],
    ['🎯', 'Missions done', sum('missions')],
  ].forEach(([i, n, v]) => {
    const e = node('div', '');
    e.className = 'entry';
    e.append(node('div', i + ' ' + n), node('b', String(v)));
    c.append(e);
  });
  const best = days.reduce((a, b) => ((b[1].xp || 0) > (a[1].xp || 0) ? b : a));
  if (best[1].xp) c.append(node('p', '🏆 Best day: ' + new Date(best[0] + 'T12:00').toLocaleDateString(undefined, { weekday: 'long' }) + ' (' + best[1].xp + ' XP)'));
}
// Monday nudge with last week's recap (once)
addEventListener('load', () =>
  setTimeout(() => {
    incomingDuel();
    if (new Date().getDay() === 1 && localStorage.yapsiRecapShown !== today()) {
      localStorage.yapsiRecapShown = today();
      const { sum } = weekStats();
      if (sum('xp')) toast('📈 Last week: ' + sum('xp') + ' XP · ' + sum('scans') + ' scans · ' + sum('missions') + ' missions');
    }
  }, 2500),
);
