// Yapsi — Colors: learn color words, a color quiz, and Color hunt (point the camera, Yapsi names the color).
// Loaded after practice.js and sounds.js.

// English | Spanish (Spain) | Spanish (LatAm) | French | Portuguese | Italian | German | Japanese | Korean | Mandarin | Arabic | Haitian Creole | ja reading | zh pinyin | ar transliteration | swatch
const COLORS = `red|rojo|rojo|rouge|vermelho|rosso|rot|赤|빨간색|红色|أحمر|wouj|aka|hóngsè|aḥmar|#e53935
orange|naranja|naranja|orange|laranja|arancione|orange|オレンジ|주황색|橙色|برتقالي|oranj|orenji|chéngsè|burtuqālī|#fb8c00
yellow|amarillo|amarillo|jaune|amarelo|giallo|gelb|黄色|노란색|黄色|أصفر|jòn|kiiro|huángsè|aṣfar|#fdd835
green|verde|verde|vert|verde|verde|grün|緑|초록색|绿色|أخضر|vèt|midori|lǜsè|akhḍar|#43a047
blue|azul|azul|bleu|azul|blu|blau|青|파란색|蓝色|أزرق|ble|ao|lánsè|azraq|#1e88e5
purple|morado|morado|violet|roxo|viola|lila|紫|보라색|紫色|بنفسجي|vyolèt|murasaki|zǐsè|banafsajī|#8e24aa
pink|rosa|rosado|rose|rosa|rosa|rosa|ピンク|분홍색|粉色|وردي|woz|pinku|fěnsè|wardī|#f48fb1
brown|marrón|café|marron|marrom|marrone|braun|茶色|갈색|棕色|بني|mawon|chairo|zōngsè|bunnī|#795548
black|negro|negro|noir|preto|nero|schwarz|黒|검은색|黑色|أسود|nwa|kuro|hēisè|aswad|#111111
white|blanco|blanco|blanc|branco|bianco|weiß|白|흰색|白色|أبيض|blan|shiro|báisè|abyaḍ|#ffffff
gray|gris|gris|gris|cinza|grigio|grau|灰色|회색|灰色|رمادي|gri|haiiro|huīsè|ramādī|#9e9e9e`
  .split('\n')
  .map((x) => x.split('|'));
const COLOR_THINGS = [
  ['🍎', 'red'], ['🍓', 'red'], ['🍊', 'orange'], ['🥕', 'orange'], ['🍌', 'yellow'], ['🌻', 'yellow'],
  ['🥦', 'green'], ['🐸', 'green'], ['🫐', 'blue'], ['🍆', 'purple'], ['🍇', 'purple'], ['🐷', 'pink'],
  ['🌸', 'pink'], ['🐻', 'brown'], ['🍫', 'brown'], ['🐧', 'black'], ['☁️', 'white'], ['🐘', 'gray'],
];
function colorWord(row) {
  const i = codes.indexOf(lang),
    n = codes.indexOf(native);
  const w = row[i],
    rd = { 'ja-JP': row[12], 'zh-CN': row[13], 'ar-SA': row[14] }[lang] || (lang === 'ko-KR' ? koRoman(w) : '');
  const d = { word: w, english: row[0], native_word: row[n], pronunciation: rd, lang, hex: row[15], color: true };
  if (lang === 'ja-JP' && /[㐀-鿿]/.test(w)) d.chars = [[w, row[12]]];
  return d;
}
const colorRow = (en) => COLORS.find((r) => r[0] === en);
function swatch(hex, size = 44) {
  const s = node('span', '');
  s.className = 'sw';
  s.style.cssText = (size ? `width:${size}px;height:${size}px;` : '') + `background:${hex}`;
  return s;
}
// Name a camera color: average RGB → hue/saturation/lightness → one of the 11 basic colors.
function classifyColor(r, g, b) {
  const mx = Math.max(r, g, b) / 255,
    mn = Math.min(r, g, b) / 255,
    l = (mx + mn) / 2,
    dd = mx - mn,
    s = dd === 0 ? 0 : dd / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (dd) {
    const R = r / 255,
      G = g / 255,
      B = b / 255;
    h = mx === R ? ((G - B) / dd) % 6 : mx === G ? (B - R) / dd + 2 : (R - G) / dd + 4;
    h = (h * 60 + 360) % 360;
  }
  if (l < 0.13) return 'black';
  if (s < 0.17 || (s < 0.25 && l > 0.85)) return l > 0.8 ? 'white' : l < 0.24 ? 'black' : 'gray';
  if (h >= 12 && h < 45 && l < 0.42) return 'brown';
  if (h >= 12 && h < 50 && s < 0.5) return l < 0.78 ? 'brown' : 'white'; // tan, beige, cardboard
  if (h < 12 || h >= 345) return l > 0.72 ? 'pink' : l < 0.25 && s < 0.6 ? 'brown' : 'red';
  if (h < 40) return 'orange';
  if (h < 68) return 'yellow';
  if (h < 165) return 'green';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  return 'pink';
}

// ---------- learn ----------
function colorsView() {
  const c = panel('🎨 Colors');
  const row = node('div', '');
  row.className = 'row';
  row.append(
    pill('📷 Color hunt', () => colorHunt()),
    pill('🎯 Color quiz', colorQuiz),
    pill('➕ Study all', () => {
      const n = COLORS.filter((r) => addToStudy(colorWord(r), true)).length;
      toast(n ? '🎨 ' + n + ' colors added to your study plan' : 'Already in your study plan');
    }),
  );
  c.append(row, node('small', 'Tap a color to hear it. Then point your camera at things and Yapsi names their color.'));
  COLORS.forEach((r) => {
    const d = colorWord(r);
    const e = node('div', ''),
      t = node('div', '');
    e.className = 'entry';
    const w = node('p', d.word);
    w.className = 'word';
    t.append(w);
    if (d.pronunciation) t.append(node('small', d.pronunciation));
    const sr = typeof soundRow === 'function' && soundRow(d);
    if (sr) t.append(sr);
    if (lang !== native) t.append(node('small', flags[codes.indexOf(native)] + ' ' + d.native_word));
    const fb = node('div', '');
    fb.className = 'fb';
    fb.hidden = true;
    t.append(fb);
    const sw = swatch(d.hex);
    sw.onclick = () => say(d.word, lang);
    e.append(sw, t, button('sound', 'Hear it', () => say(d.word, lang)), button('mic', 'Say it', () => sayIt(d, fb)));
    c.append(e);
  });
}

// ---------- quiz ----------
function colorQuiz() {
  const c = panel('🎯 Color quiz');
  const info = node('small', ''),
    box = node('div', '');
  c.append(info, box);
  const ROUNDS = 10;
  let i = 0,
    score = 0;
  const order = shuffle(COLORS);
  const answer = (ok, d, b, all, correctEl) => {
    if (ok) score++;
    all.forEach((z) => (z.disabled = true));
    b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) correctEl?.classList.add('right');
    say(d.word, lang);
    i++;
    setTimeout(ask, ok ? 900 : 1600);
  };
  const ask = () => {
    if (i >= ROUNDS) return end();
    box.replaceChildren();
    info.textContent = 'Round ' + (i + 1) + '/' + ROUNDS + ' · ' + score + ' correct';
    const type = i % 3;
    const btns = [];
    if (type === 2) {
      // What color is the 🍌?
      const [emoji, en] = pick(COLOR_THINGS);
      const d = colorWord(colorRow(en));
      const opts = shuffle([d, ...shuffle(COLORS.filter((r) => r[0] !== en)).slice(0, 3).map(colorWord)]);
      const big = node('div', emoji);
      big.className = 'pmpic';
      box.append(node('p', 'What color is it?'), big);
      let right;
      opts.forEach((o) => {
        const b = pill(o.word, () => answer(o.english === en, d, b, btns, right));
        b.classList.add('opt');
        b.prepend(swatch(o.hex, 18));
        if (o.english === en) right = b;
        btns.push(b);
        box.append(b);
      });
      return;
    }
    const d = colorWord(order[i % order.length]);
    if (type === 0) {
      // swatch → word
      const big = node('div', '');
      big.className = 'pmpic';
      big.style.background = d.hex;
      box.append(node('p', 'What color is this?'), big);
      const opts = shuffle([d, ...shuffle(COLORS.filter((r) => r[0] !== d.english)).slice(0, 3).map(colorWord)]);
      let right;
      opts.forEach((o) => {
        const b = pill(o.word, () => answer(o === d, d, b, btns, right));
        b.classList.add('opt');
        if (o === d) right = b;
        btns.push(b);
        box.append(b);
      });
    } else {
      // hear word → tap the color
      const w = node('div', d.word);
      w.className = 'word';
      box.append(node('p', 'Tap the color you hear'), w, button('sound', 'Hear again', () => say(d.word, lang)));
      say(d.word, lang);
      const g = node('div', '');
      g.className = 'pmgrid c3';
      const opts = shuffle([d, ...shuffle(COLORS.filter((r) => r[0] !== d.english)).slice(0, 5).map(colorWord)]);
      let right;
      opts.forEach((o) => {
        const b = node('button', '');
        b.className = 'pmopt';
        b.title = o.english;
        b.append(swatch(o.hex, 0));
        b.onclick = () => answer(o === d, d, b, btns, right);
        if (o === d) right = b;
        btns.push(b);
        g.append(b);
      });
      box.append(g);
    }
  };
  const end = () => {
    box.replaceChildren();
    info.textContent = '';
    logDay('games');
    award(score * 3 + 5, null);
    box.append(node('h2', score + ' / ' + ROUNDS), pill('Play again', colorQuiz), pill('📷 Color hunt', () => colorHunt()), pill('Colors', colorsView));
  };
  ask();
}

// ---------- Color hunt (camera) ----------
async function colorHunt(free = false) {
  const c = panel(free ? '📷 What color is it?' : '📷 Color hunt');
  const v = node('video', '');
  v.autoplay = v.muted = v.playsInline = true;
  v.setAttribute('playsinline', '');
  const cam = node('div', '');
  cam.className = 'huntcam';
  const ring = node('i', '');
  cam.append(v, ring);
  const goal = node('div', ''),
    seen = node('div', ''),
    ctl = node('div', '');
  goal.className = 'huntgoal';
  seen.className = 'huntseen';
  ctl.className = 'row';
  c.append(goal, cam, seen, ctl);
  let st;
  try {
    st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
  } catch (e) {
    seen.textContent = 'Camera unavailable: allow camera access and try again.';
    return;
  }
  stop(); // free the main camera if it was running
  v.srcObject = st;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 24;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const TARGETS = 5;
  let target = null,
    found = 0,
    hold = 0,
    last = '',
    stable = 0,
    spoken = '';
  const t0 = Date.now();
  const newTarget = () => {
    const prev = target?.[0];
    target = pick(COLORS.filter((r) => r[0] !== prev));
    const d = colorWord(target);
    goal.replaceChildren(node('small', 'Find something ' + (found + 1) + '/' + TARGETS), swatch(d.hex, 34), node('b', d.word));
    if (d.pronunciation) goal.append(node('small', d.pronunciation));
    goal.append(button('sound', 'Hear it', () => say(d.word, lang)));
    say(d.word, lang);
    hold = 0;
  };
  if (free) goal.replaceChildren(node('small', 'Point the circle at anything'));
  else newTarget();
  ctl.append(
    free ? pill('🎯 Start a hunt', () => colorHunt(false)) : pill('Skip ›', newTarget),
    free ? pill('🎨 Colors', colorsView) : pill('Free look', () => colorHunt(true)),
  );
  const tick = setInterval(() => {
    if (!v.isConnected || $('panel').hidden) {
      clearInterval(tick);
      st.getTracks().forEach((t) => t.stop());
      return;
    }
    const w = v.videoWidth,
      h = v.videoHeight;
    if (!w) return;
    const sz = Math.min(w, h) * 0.16;
    g.drawImage(v, (w - sz) / 2, (h - sz) / 2, sz, sz, 0, 0, 24, 24);
    const px = g.getImageData(0, 0, 24, 24).data;
    let r = 0,
      gg = 0,
      b = 0;
    for (let k = 0; k < px.length; k += 4) {
      r += px[k];
      gg += px[k + 1];
      b += px[k + 2];
    }
    const n = px.length / 4;
    r /= n;
    gg /= n;
    b /= n;
    const name = classifyColor(r, gg, b);
    stable = name === last ? stable + 1 : 0;
    last = name;
    const d = colorWord(colorRow(name));
    ring.style.borderColor = `rgb(${r | 0},${gg | 0},${b | 0})`;
    seen.replaceChildren(swatch(`rgb(${r | 0},${gg | 0},${b | 0})`, 28), node('b', d.word), node('small', lang === native ? '' : d.native_word));
    if (free) {
      if (stable === 6 && spoken !== name) {
        spoken = name;
        say(d.word, lang);
      }
      return;
    }
    if (name === target[0]) {
      hold++;
      ring.classList.add('lock');
      if (hold >= 6) {
        ring.classList.remove('lock');
        found++;
        logDay('scan');
        award(4, null, true);
        toast('🎉 ' + d.word + '!');
        say(d.word, lang);
        if (found >= TARGETS) {
          clearInterval(tick);
          st.getTracks().forEach((t) => t.stop());
          const secs = Math.round((Date.now() - t0) / 1000);
          const k = 'yapsiHuntBest_' + lang,
            best = Number(localStorage[k] || 0);
          if (!best || secs < best) localStorage[k] = secs;
          logDay('games');
          award(10, null);
          c.replaceChildren(
            node('h2', '🎨 Hunt complete!'),
            node('p', TARGETS + ' colors in ' + secs + 's' + (!best || secs < best ? '  🏆 new best' : '')),
            pill('Hunt again', () => colorHunt()),
            pill('Free look', () => colorHunt(true)),
            pill('Colors', colorsView),
          );
          return;
        }
        setTimeout(newTarget, 700);
        hold = -4;
      }
    } else {
      hold = Math.max(0, hold - 1);
      ring.classList.remove('lock');
    }
  }, 200);
}

// ---------- object colors (camera scans) ----------
// On-device color at a tapped point (normalized image coords), used when the AI doesn't give one.
function colorAt(media, p) {
  try {
    const w = media.videoWidth || media.naturalWidth,
      h = media.videoHeight || media.naturalHeight;
    if (!w || !p) return null;
    let cx = p.x,
      cy = p.y,
      sz = Math.min(w, h) * 0.05;
    if (Array.isArray(p.box)) {
      const [x0, y0, x1, y1] = p.box;
      cx = (x0 + x1) / 2;
      cy = (y0 + y1) / 2;
      sz = Math.max(sz, Math.min((x1 - x0) * w, (y1 - y0) * h) * 0.4);
    }
    const cv = document.createElement('canvas');
    cv.width = cv.height = 16;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(media, cx * w - sz / 2, cy * h - sz / 2, sz, sz, 0, 0, 16, 16);
    const px = g.getImageData(0, 0, 16, 16).data;
    let r = 0,
      gg = 0,
      b = 0;
    for (let k = 0; k < px.length; k += 4) (r += px[k]), (gg += px[k + 1]), (b += px[k + 2]);
    const n = px.length / 4;
    return classifyColor(r / n, gg / n, b / n);
  } catch (e) {
    return null;
  }
}
// "🔴 la taza roja · the red cup" for a scanned object.
function colorLine(d, compact) {
  const row = colorRow(d.color);
  if (!row) return node('span', '');
  const cw = colorWord(row);
  const phrase = d.color_phrase || cw.word,
    nat = d.lang === native ? '' : d.color_native || cw.native_word;
  if (compact) {
    const s = node('small', '');
    s.className = 'ctag';
    s.append(swatch(cw.hex, 11), document.createTextNode(phrase));
    return s;
  }
  const e = node('div', '');
  e.className = 'colorline';
  const t = node('div', '');
  t.append(node('small', '🎨 ' + (d.color_phrase ? 'With its color' : 'Color')), node('b', phrase));
  if (nat) t.append(node('small', flags[codes.indexOf(native)] + ' ' + nat));
  if (d.color_phrase && phrase !== cw.word) t.append(node('small', cw.word + (cw.pronunciation ? ' · ' + cw.pronunciation : '') + ' = ' + (lang === native ? row[0] : cw.native_word)));
  const sw = swatch(cw.hex, 38);
  sw.onclick = () => say(phrase, d.lang);
  e.append(sw, t, button('sound', 'Hear it with the color', () => say(phrase, d.lang)));
  return e;
}
