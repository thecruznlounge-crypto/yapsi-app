// Yapsi — Foundations: letters & sounds, tracing, spelling words, joining sentences.
// Loaded after vocab.js and app.js (uses their globals).

// ---------- scripts per language ----------
const LATIN = 'abcdefghijklmnopqrstuvwxyz'.split('');
const HIRA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
const KATA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'.split('');
const KANA_R = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
const KO_C = [['ㄱ', 'g/k', 0], ['ㄴ', 'n', 2], ['ㄷ', 'd/t', 3], ['ㄹ', 'r/l', 5], ['ㅁ', 'm', 6], ['ㅂ', 'b/p', 7], ['ㅅ', 's', 9], ['ㅇ', 'silent / ng', 11], ['ㅈ', 'j', 12], ['ㅊ', 'ch', 14], ['ㅋ', 'k', 15], ['ㅌ', 't', 16], ['ㅍ', 'p', 17], ['ㅎ', 'h', 18]];
const KO_V = [['ㅏ', 'a', 0], ['ㅑ', 'ya', 2], ['ㅓ', 'eo', 4], ['ㅕ', 'yeo', 6], ['ㅗ', 'o', 8], ['ㅛ', 'yo', 12], ['ㅜ', 'u', 13], ['ㅠ', 'yu', 17], ['ㅡ', 'eu', 18], ['ㅣ', 'i', 20]];
const koBlock = (c, v) => String.fromCharCode(0xac00 + (c * 21 + v) * 28);
const ZH = `一|yī|one,二|èr|two,三|sān|three,人|rén|person,口|kǒu|mouth,大|dà|big,小|xiǎo|small,水|shuǐ|water,火|huǒ|fire,木|mù|wood · tree,日|rì|sun · day,月|yuè|moon · month,山|shān|mountain,女|nǚ|woman,子|zǐ|child,中|zhōng|middle,车|chē|vehicle,门|mén|door,书|shū|book,花|huā|flower`
  .split(',').map((x) => x.split('|'));
const ZH_COMBO = [['火', '车', 'huǒchē', 'train (fire + vehicle)'], ['大', '人', 'dàrén', 'adult (big + person)'], ['女', '子', 'nǚzǐ', 'woman (woman + child)'], ['日', '子', 'rìzi', 'days · life (sun + child)'], ['山', '口', 'shānkǒu', 'mountain pass (mountain + mouth)'], ['中', '门', 'zhōngmén', 'middle gate']];
const AR = `ا|alif|ā,ب|bāʾ|b,ت|tāʾ|t,ث|thāʾ|th,ج|jīm|j,ح|ḥāʾ|ḥ (breathy h),خ|khāʾ|kh,د|dāl|d,ذ|dhāl|dh (this),ر|rāʾ|r,ز|zāy|z,س|sīn|s,ش|shīn|sh,ص|ṣād|ṣ (heavy s),ض|ḍād|ḍ (heavy d),ط|ṭāʾ|ṭ (heavy t),ظ|ẓāʾ|ẓ,ع|ʿayn|ʿ (throat),غ|ghayn|gh,ف|fāʾ|f,ق|qāf|q,ك|kāf|k,ل|lām|l,م|mīm|m,ن|nūn|n,ه|hāʾ|h,و|wāw|w · ū,ي|yāʾ|y · ī`
  .split(',').map((x) => x.split('|'));
const HT = 'a an b ch d e è en f g h i j k l m n ng o ò on ou p r s t ui v w y z'.split(' ');
const HINTS = {
  es: { h: 'silent', j: 'like English h', ll: 'like y', ñ: 'ny — as in canyon', rr: 'rolled r', v: 'soft b', z: 's (Latin America) · th (Spain)', c: 'k · s before e/i', g: 'g · h before e/i', qu: 'k' },
  fr: { é: 'ay', è: 'eh', ê: 'eh', à: 'a', ç: 's', r: 'from the throat', u: 'ee with rounded lips', h: 'silent', j: 'zh — as in measure', ou: 'oo', eau: 'oh', on: 'nasal on' },
  pt: { ç: 's', ã: 'nasal a', õ: 'nasal o', lh: 'ly — million', nh: 'ny — canyon', r: 'h at the start of a word', ão: 'nasal ow', x: 'sh', j: 'zh — measure' },
  it: { c: 'ch before e/i', g: 'j before e/i', gn: 'ny — canyon', gli: 'lli — million', h: 'silent', z: 'ts or dz', ch: 'k', sc: 'sh before e/i', à: 'open a', è: 'open e' },
  de: { w: 'v', v: 'f', j: 'y', z: 'ts', ß: 'ss', ä: 'eh', ö: 'rounded e', ü: 'rounded i', ch: 'throaty h', sch: 'sh', ei: 'eye', ie: 'ee' },
  ht: { ch: 'sh', j: 'zh — measure', è: 'eh', ò: 'aw', en: 'nasal en', an: 'nasal an', on: 'nasal on', ou: 'oo', ui: 'wee', r: 'soft, never rolled', ng: 'ng — sing' },
};
const ins = (arr, after, add) => {
  const a = [...arr];
  a.splice(a.indexOf(after) + 1, 0, ...add);
  return a;
};
function script(l = lang) {
  const k = l.split('-')[0];
  const latin = (list) => list.map((g) => ({ g, sound: HINTS[k]?.[g] || '', say: g }));
  switch (k) {
    case 'ja': return HIRA.map((g, i) => ({ g, sound: KANA_R[i], alt: KATA[i], say: g }));
    case 'ko': return [...KO_C.map(([g, r]) => ({ g, sound: r, say: g })), ...KO_V.map(([g, r]) => ({ g, sound: r, say: g }))];
    case 'zh': return ZH.map(([g, py, m]) => ({ g, sound: py, meaning: m, say: g }));
    case 'ar': return AR.map(([g, name, tr]) => ({ g, sound: tr, name, say: g }));
    case 'ht': return latin(HT);
    case 'es': return latin([...ins(LATIN, 'n', ['ñ']), 'll', 'rr', 'qu']);
    case 'fr': return latin([...LATIN, 'é', 'è', 'ê', 'à', 'ç', 'ou', 'eau', 'on']);
    case 'pt': return latin([...LATIN, 'ç', 'ã', 'õ', 'lh', 'nh', 'ão']);
    case 'it': return latin([...LATIN.filter((x) => !'jkwxy'.includes(x)), 'à', 'è', 'gn', 'gli', 'ch', 'sc']);
    case 'de': return latin([...LATIN, 'ä', 'ö', 'ü', 'ß', 'ch', 'sch', 'ei', 'ie']);
    default: return latin(LATIN);
  }
}
const ARTICLES = /^(el|la|los|las|le|les|l'|un|une|o|a|os|as|il|lo|gli|i|der|die|das|the)\s+/i;
const bare = (w) => (w || '').replace(ARTICLES, '').replace(/^l'/i, '');
// An example word for a letter: first study/offline word that starts with it.
function exampleFor(g, l = lang) {
  const i = codes.indexOf(l);
  for (const r of lex) {
    const w = bare(r[i]);
    if (l === 'ja-JP') {
      const kana = (READ['ja-JP'][r[0]] || '').split(' · ')[0] || w;
      if (kana.startsWith(g)) return r;
    } else if (w.toLowerCase().startsWith(g.toLowerCase())) return r;
  }
  return null;
}
const lettersDone = () => load('yapsiLetters_' + lang, {});
function markLetter(g) {
  const d = lettersDone();
  d[g] = 1;
  store('yapsiLetters_' + lang, d);
  bumpStreak();
  award(10, 'letters');
}

// ---------- 1 · Letters & sounds ----------
function letters(tab = 'learn', kata = false) {
  const c = panel('Letters & sounds · ' + endo[codes.indexOf(lang)]);
  const t = node('div', '');
  t.className = 'row';
  const k = lang.split('-')[0];
  t.append(
    pill('Learn', () => letters('learn', kata), tab === 'learn'),
    pill('✍️ Trace', () => letters('trace', kata), tab === 'trace'),
    pill(k === 'ko' ? 'Build blocks' : k === 'zh' ? 'Put together' : k === 'ar' ? 'Letter forms' : 'Spell words', () => letters('combine', kata), tab === 'combine'),
  );
  c.append(t);
  if (k === 'ja' && tab !== 'combine') t.append(pill(kata ? 'カタカナ' : 'ひらがな', () => letters(tab, !kata), true));
  const list = script().map((x) => (kata && x.alt ? { ...x, g: x.alt, alt: x.g, say: x.alt } : x));
  if (tab === 'learn') {
    const done = lettersDone();
    c.append(node('small', Object.keys(done).length + ' of ' + list.length + ' traced · tap a letter to hear it'));
    const grid = node('div', '');
    grid.className = 'lgrid';
    list.forEach((x) => {
      const b = node('button', '');
      b.className = 'lt' + (done[x.g] ? ' ok' : '');
      b.append(node('b', x.g), node('small', x.sound || ''));
      b.onclick = () => letterCard(x, list);
      grid.append(b);
    });
    c.append(grid);
  }
  if (tab === 'trace') {
    const done = lettersDone();
    const next = list.find((x) => !done[x.g]) || list[0];
    tracePad(c, next, list);
  }
  if (tab === 'combine') {
    if (k === 'ko') return koBuilder(c);
    if (k === 'zh') return zhCombine(c);
    if (k === 'ar') return arForms(c);
    return spell(c);
  }
}
function letterCard(x, list) {
  const c = panel('Letter · ' + x.g);
  const big = node('div', x.g);
  big.className = 'bigl';
  c.append(big);
  if (x.alt) c.append(node('p', (lang === 'ja-JP' ? 'Also written: ' : '') + x.alt));
  c.append(node('p', [x.name, x.sound, x.meaning].filter(Boolean).join(' · ')));
  const ex = exampleFor(x.g.replace(/[ァ-ン]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60)));
  const r = node('div', '');
  r.className = 'row';
  r.append(button('sound', 'Hear it', () => say(x.say, lang)));
  if (ex) {
    const d = localLesson(ex);
    c.append(node('small', 'Example'), pairBox(d));
    r.append(pill('Hear example', () => sayAll([[x.say, lang], [d.word, lang]])));
  }
  r.append(pill('✍️ Trace it', () => {
    const cc = panel('Trace · ' + x.g);
    tracePad(cc, x, list);
  }));
  c.append(r);
  say(x.say, lang);
}

// ---------- tracing pad (scored) ----------
function glyphFont(px) {
  return '600 ' + px + 'px "Noto Sans CJK JP","Noto Sans JP","Noto Naskh Arabic","Noto Sans Arabic","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
}
function tracePad(c, x, list) {
  const S = Math.min(320, innerWidth - 60),
    dpr = devicePixelRatio || 1,
    W = Math.round(S * dpr);
  const cv = document.createElement('canvas');
  cv.className = 'pad';
  cv.width = cv.height = W;
  cv.style.width = cv.style.height = S + 'px';
  const g = cv.getContext('2d');
  const fontPx = Math.round(W * (x.g.length > 2 ? 0.34 : x.g.length > 1 ? 0.48 : 0.7));
  const drawGuide = (ctx, fill, sw) => {
    ctx.font = glyphFont(fontPx);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fill;
    ctx.fillText(x.g, W / 2, W / 2 + W * 0.03);
    if (sw) {
      ctx.strokeStyle = fill;
      ctx.lineWidth = sw;
      ctx.lineJoin = 'round';
      ctx.strokeText(x.g, W / 2, W / 2 + W * 0.03);
    }
  };
  const reset = () => {
    g.clearRect(0, 0, W, W);
    g.strokeStyle = '#ffffff14';
    g.lineWidth = dpr;
    g.beginPath();
    g.moveTo(W / 2, 0);
    g.lineTo(W / 2, W);
    g.moveTo(0, W / 2);
    g.lineTo(W, W / 2);
    g.stroke();
    drawGuide(g, '#ffffff30');
    strokes = [];
  };
  let strokes = [],
    cur = null;
  const pos = (e) => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * W];
  };
  const ink = () => Math.max(6, W * 0.045);
  cv.onpointerdown = (e) => {
    cv.setPointerCapture?.(e.pointerId);
    cur = [pos(e)];
    strokes.push(cur);
  };
  cv.onpointermove = (e) => {
    if (!cur) return;
    const p = pos(e),
      q = cur[cur.length - 1];
    cur.push(p);
    g.strokeStyle = '#f5b942';
    g.lineWidth = ink();
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(q[0], q[1]);
    g.lineTo(p[0], p[1]);
    g.stroke();
  };
  cv.onpointerup = cv.onpointercancel = () => (cur = null);
  reset();
  const msg = node('div', '');
  msg.className = 'fb';
  msg.textContent = 'Trace over the letter with your finger, then tap Check.';
  const r = node('div', '');
  r.className = 'row';
  const idx = list.findIndex((y) => y.g === x.g);
  r.append(
    button('sound', 'Hear it', () => say(x.say, lang)),
    pill('Clear', reset),
    pill('Check ✓', () => {
      const sc = traceScore(strokes, (ctx, sw) => drawGuide(ctx, '#000', sw), W, ink());
      if (!strokes.length) return (msg.textContent = 'Draw over the gray letter first.');
      const ok = sc.cover >= 0.7 && sc.inside >= 0.7;
      msg.className = 'fb ' + (ok ? 'ok' : 'no');
      msg.textContent = ok
        ? '✓ Nice! ' + Math.round(sc.cover * 100) + '% traced.'
        : sc.inside < 0.7
          ? 'Stay on the lines — ' + Math.round(sc.inside * 100) + '% of your strokes were on the letter.'
          : 'Keep going — cover more of the letter (' + Math.round(sc.cover * 100) + '%).';
      if (ok) {
        markLetter(x.g);
        say(x.say, lang);
      }
    }),
    pill('Next →', () => {
      const n = list[(idx + 1) % list.length];
      const cc = panel('Trace · ' + n.g);
      tracePad(cc, n, list);
    }),
  );
  const head = node('div', '');
  head.className = 'row';
  head.append(node('b', x.g), node('small', [x.name, x.sound, x.meaning].filter(Boolean).join(' · ')));
  c.append(head, cv, r, msg);
}
// cover = share of the letter your strokes covered; inside = share of your ink that stayed on the letter
function traceScore(strokes, drawGuide, W, inkW) {
  const N = 72,
    mk = () => {
      const k = document.createElement('canvas');
      k.width = k.height = N;
      const x = k.getContext('2d');
      x.scale(N / W, N / W);
      return [k, x];
    };
  const [gk, gx] = mk();
  drawGuide(gx);
  const [fk, fx] = mk(); // fat guide = tolerance band around the letter
  drawGuide(fx, inkW * 2.2);
  const line = (ctx, w) => {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = w;
    ctx.lineCap = ctx.lineJoin = 'round';
    strokes.forEach((s) => {
      ctx.beginPath();
      s.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]);
      ctx.stroke();
    });
  };
  const [uk, ux] = mk();
  line(ux, inkW);
  const [wk, wx] = mk(); // wide user ink for coverage
  line(wx, inkW * 2.6);
  // dilate fat guide by a few px
  const dil = (ctxSrc) => {
    const d = ctxSrc.getImageData(0, 0, N, N).data,
      out = new Uint8Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let on = 0;
        for (let dy = -2; dy <= 2 && !on; dy++)
          for (let dx = -2; dx <= 2 && !on; dx++) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < N && Y < N && d[(Y * N + X) * 4 + 3] > 60) on = 1;
          }
        out[y * N + x] = on;
      }
    return out;
  };
  const A = (ctx) => {
    const d = ctx.getImageData(0, 0, N, N).data,
      o = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) o[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    return o;
  };
  const guide = A(gx),
    band = dil(fx),
    user = A(ux),
    wide = A(wx);
  let gN = 0,
    gHit = 0,
    uN = 0,
    uIn = 0;
  for (let i = 0; i < N * N; i++) {
    if (guide[i]) {
      gN++;
      if (wide[i]) gHit++;
    }
    if (user[i]) {
      uN++;
      if (band[i]) uIn++;
    }
  }
  return { cover: gN ? gHit / gN : 0, inside: uN ? uIn / uN : 0 };
}

// ---------- 2 · Letters → words ----------
function spellTargets() {
  const k = lang.split('-')[0];
  const fromPlan = mine().map((d) => d);
  const fromLex = lex.map((r) => localLesson(r));
  const all = [...fromPlan, ...fromLex].filter((d, i, a) => a.findIndex((z) => z.word === d.word) === i);
  return all
    .map((d) => {
      let target = bare(d.word);
      if (k === 'ja') target = (READ['ja-JP'][(d.english || '').toLowerCase()] || '').split(' · ')[0] || (/^[぀-ヿ]+$/.test(d.word) ? d.word : '');
      return { d, target };
    })
    .filter((x) => x.target && [...x.target].length <= 9);
}
function units(target, l = lang) {
  const k = l.split('-')[0];
  if (k === 'zh' || k === 'ko' || k === 'ja' || k === 'ar') return [...target].filter((ch) => ch.trim());
  // Latin: keep multi-letter units the language teaches (ch, ll, ou…) as single tiles when useful
  return [...target.toLowerCase()].filter((ch) => ch.trim());
}
function spell(c, pick) {
  const targets = spellTargets();
  if (!targets.length) return c.append(node('p', 'Add words to your study plan first.'));
  const spelled = load('yapsiSpelled_' + lang, {});
  const t = pick || targets.find((x) => !spelled[x.target]) || targets[Math.floor(Math.random() * targets.length)];
  const box = node('div', '');
  box.className = 'fb';
  c.append(box);
  const show = { ...t.d };
  box.append(node('small', '2 · Words — spell it from letters'), pairBox(show, true));
  if (lang === 'ja-JP' && t.target !== t.d.word) box.append(node('small', 'Spell the reading in hiragana, then see it in kanji.'));
  const u = units(t.target);
  const others = [...new Set(targets.filter((z) => z !== t).flatMap((z) => units(z.target)))].filter((g) => !u.includes(g));
  const extra = shuffle(others).slice(0, Math.min(3, Math.max(2, 7 - u.length)));
  const pool = shuffle([...u.map((g, i) => ({ g, i })), ...extra.map((g) => ({ g, i: -1 }))]);
  const built = node('div', '');
  built.className = 'built';
  const tl = node('div', '');
  tl.className = 'tiles';
  const res = node('div', '');
  let picked = [];
  const sep = '';
  const draw = () => {
    built.textContent = picked.map((p) => p.g).join(sep) || 'Tap the letters in order';
    tl.replaceChildren();
    pool.forEach((p) => {
      const b = node('button', p.g);
      b.className = 'tile';
      b.disabled = picked.includes(p);
      b.onclick = () => {
        picked.push(p);
        say(p.g, lang);
        draw();
        if (picked.length === u.length) {
          const ok = picked.map((q) => q.g).join('') === u.join('');
          res.replaceChildren(node('p', (ok ? '✓ ' : '✎ ') + t.target + (t.target !== t.d.word ? ' → ' + t.d.word : '')));
          const rr = node('div', '');
          rr.className = 'row';
          rr.append(button('sound', 'Hear word', () => say(t.d.word, lang)), pill('Next word →', () => letters('combine')));
          if (!ok) rr.append(pill('Try again', () => { const cc = panel('Letters & sounds · ' + endo[codes.indexOf(lang)]); spell(cc, t); }));
          res.append(rr);
          if (ok) {
            spelled[t.target] = 1;
            store('yapsiSpelled_' + lang, spelled);
            const s = saved.find((z) => z.word === t.d.word && z.lang === lang);
            if (s) s.spelled = true;
            else addToStudy(t.d, true);
            store('yapsiWords', saved);
            bumpStreak();
            award(10, 'spelled');
          }
          say(t.d.word, lang);
        }
      };
      tl.append(b);
    });
  };
  built.onclick = () => {
    picked.pop();
    draw();
  };
  draw();
  box.append(built, tl, res);
  c.append(node('small', Object.keys(spelled).length + ' words spelled'));
}
// Korean: consonant + vowel → syllable block
function koBuilder(c) {
  let ci = null,
    vi = null;
  const out = node('div', '?');
  out.className = 'bigl';
  const info = node('p', 'Pick a consonant, then a vowel — they stack into one syllable block.');
  const row1 = node('div', ''),
    row2 = node('div', '');
  row1.className = row2.className = 'tiles';
  const upd = () => {
    if (ci === null || vi === null) return;
    const b = koBlock(KO_C[ci][2], KO_V[vi][2]);
    out.textContent = b;
    info.textContent = KO_C[ci][0] + ' + ' + KO_V[vi][0] + ' = ' + b + ' · ' + koRoman(b);
    say(b, lang);
    markLetter(b);
  };
  KO_C.forEach((x, i) => {
    const b = node('button', x[0]);
    b.className = 'tile';
    b.onclick = () => {
      ci = i;
      row1.querySelectorAll('.tile').forEach((t, k) => t.classList.toggle('sel', k === i));
      upd();
    };
    row1.append(b);
  });
  KO_V.forEach((x, i) => {
    const b = node('button', x[0]);
    b.className = 'tile';
    b.onclick = () => {
      vi = i;
      row2.querySelectorAll('.tile').forEach((t, k) => t.classList.toggle('sel', k === i));
      upd();
    };
    row2.append(b);
  });
  c.append(out, info, node('small', 'Consonants'), row1, node('small', 'Vowels'), row2, pill('Now spell real words →', () => { const cc = panel('Spell words'); spell(cc); }));
}
// Mandarin: characters → words
function zhCombine(c) {
  c.append(node('p', 'Many Chinese words are two characters put together:'));
  ZH_COMBO.forEach(([a, b, py, m]) => {
    const e = node('div', '');
    e.className = 'entry';
    const t = node('div', '');
    t.append(node('p', a + ' + ' + b + ' = ' + a + b), node('small', py + ' · ' + m));
    e.append(t, button('sound', 'Hear it', () => say(a + b, lang)));
    c.append(e);
  });
  c.append(pill('Spell your words with characters →', () => { const cc = panel('Spell words'); spell(cc); }));
}
// Arabic: each letter changes shape by position
function arForms(c) {
  c.append(node('p', 'Arabic is written right-to-left and letters join. Each letter has up to 4 shapes:'));
  const Z = '‍';
  AR.forEach(([g, name, tr]) => {
    const e = node('div', '');
    e.className = 'entry';
    const t = node('div', '');
    const f = node('p', [g, g + Z, Z + g + Z, Z + g].join('   '));
    f.dir = 'rtl';
    f.className = 'arforms';
    t.append(f, node('small', name + ' · ' + tr + ' — alone · start · middle · end'));
    e.append(t, button('sound', 'Hear it', () => say(g, lang)));
    c.append(e);
  });
  c.append(pill('Spell words with letters →', () => { const cc = panel('Spell words'); spell(cc); }));
}

// ---------- 4 · Joining sentences (conjunctions) ----------
const CONCEPTS = ['and', 'but', 'because', 'so', 'or'];
const CONJ = {
  'en-US': [['I drink coffee', 'and', 'I eat bread.'], ['I have a car,', 'but', 'I take the bus.'], ['I take an umbrella', 'because', 'it is raining.'], ['It is late,', 'so', 'I go to bed.'], ['Do you want water', 'or', 'coffee?']],
  'es-ES': [['Tomo café', 'y', 'como pan.'], ['Tengo un coche,', 'pero', 'tomo el autobús.'], ['Llevo un paraguas', 'porque', 'está lloviendo.'], ['Es tarde,', 'así que', 'me voy a la cama.'], ['¿Quieres agua', 'o', 'café?']],
  'es-US': [['Tomo café', 'y', 'como pan.'], ['Tengo un carro,', 'pero', 'tomo el autobús.'], ['Llevo un paraguas', 'porque', 'está lloviendo.'], ['Es tarde,', 'así que', 'me voy a la cama.'], ['¿Quieres agua', 'o', 'café?']],
  'fr-FR': [['Je bois du café', 'et', 'je mange du pain.'], ["J'ai une voiture,", 'mais', 'je prends le bus.'], ['Je prends un parapluie', "parce qu'", 'il pleut.'], ['Il est tard,', 'donc', 'je vais au lit.'], ["Tu veux de l'eau", 'ou', 'du café ?']],
  'pt-BR': [['Eu bebo café', 'e', 'como pão.'], ['Tenho um carro,', 'mas', 'pego o ônibus.'], ['Levo um guarda-chuva', 'porque', 'está chovendo.'], ['Está tarde,', 'então', 'vou para a cama.'], ['Você quer água', 'ou', 'café?']],
  'it-IT': [['Bevo il caffè', 'e', 'mangio il pane.'], ['Ho una macchina,', 'ma', "prendo l'autobus."], ["Prendo l'ombrello", 'perché', 'piove.'], ['È tardi,', 'quindi', 'vado a letto.'], ['Vuoi acqua', 'o', 'caffè?']],
  'de-DE': [['Ich trinke Kaffee', 'und', 'ich esse Brot.'], ['Ich habe ein Auto,', 'aber', 'ich nehme den Bus.'], ['Ich nehme einen Regenschirm,', 'weil', 'es regnet.'], ['Es ist spät,', 'also', 'gehe ich ins Bett.'], ['Möchtest du Wasser', 'oder', 'Kaffee?']],
  'ja-JP': [['コーヒーを飲みます。', 'そして、', 'パンを食べます。'], ['車があります。', 'でも、', 'バスに乗ります。'], ['雨が降っている', 'から、', '傘を持っていきます。'], ['もう遅いです。', 'だから、', '寝ます。'], ['水', 'か', 'コーヒー、どちらがいいですか。']],
  'ko-KR': [['커피를 마셔요.', '그리고', '빵을 먹어요.'], ['차가 있어요.', '하지만', '버스를 타요.'], ['우산을 가져가요.', '왜냐하면', '비가 오기 때문이에요.'], ['늦었어요.', '그래서', '자러 가요.'], ['물', '아니면', '커피 마실래요?']],
  'zh-CN': [['我喝咖啡，', '也', '吃面包。'], ['我有车，', '但是', '我坐公交车。'], ['我带伞，', '因为', '下雨了。'], ['很晚了，', '所以', '我去睡觉。'], ['你要水', '还是', '咖啡？']],
  'ar-SA': [['أشرب القهوة', 'و', 'آكل الخبز.'], ['عندي سيارة،', 'لكن', 'أركب الحافلة.'], ['آخذ المظلة', 'لأن', 'السماء تمطر.'], ['الوقت متأخر،', 'لذلك', 'أذهب إلى السرير.'], ['هل تريد ماء', 'أو', 'قهوة؟']],
  'ht-HT': [['Mwen bwè kafe', 'epi', 'mwen manje pen.'], ['Mwen gen yon machin,', 'men', 'mwen pran bis la.'], ['Mwen pran yon parapli', 'paske', 'lapli ap tonbe.'], ['Li ta,', 'donk', 'mwen al dòmi.'], ['Èske ou vle dlo', 'oswa', 'kafe?']],
};
function joinS(l, [a, c, b]) {
  const sp = /^(ja|zh)/.test(l) ? '' : ' ';
  const glue = /'$/.test(c) || c === 'و';
  return a + sp + c + (glue ? '' : sp) + b;
}
const conjDone = () => load('yapsiConj_' + lang, {});
function joining(extra) {
  const c = panel('Joining sentences · ' + endo[codes.indexOf(lang)]);
  const set = CONJ[lang] || CONJ['en-US'],
    nat = CONJ[native] || CONJ['en-US'],
    done = conjDone();
  c.append(node('small', '4 · Join two ideas into one sentence. ' + CONCEPTS.filter((k) => (done[k] || 0) >= 2).length + ' of 5 mastered.'));
  // native ⇄ learning conjunction pairs
  CONCEPTS.forEach((k, i) => {
    const e = node('div', '');
    e.className = 'entry';
    const t = node('div', '');
    t.append(
      node('p', (native !== lang ? flags[codes.indexOf(native)] + ' ' + nat[i][1].replace(/[,、]/g, '') + '  ⇄  ' : '') + flags[codes.indexOf(lang)] + ' ' + set[i][1].replace(/[,、]/g, '') + ((done[k] || 0) >= 2 ? '  ✓' : '')),
      node('small', joinS(lang, set[i]) + (native !== lang ? ' — ' + joinS(native, nat[i]) : '')),
    );
    e.append(t, button('sound', 'Hear it', () => say(joinS(lang, set[i]), lang)));
    c.append(e);
  });
  const r = node('div', '');
  r.className = 'row';
  r.append(pill('▶ Practice joining', () => joinQuiz(extra)), pill('✨ More with AI', async () => {
    status('Making new examples…');
    try {
      const d = await api({ action: 'conjunctions' });
      status('');
      joinQuiz((d.items || []).filter((x) => x.a && x.c && x.b));
    } catch (e) {
      status(e.message);
    }
  }));
  c.append(r);
}
function joinQuiz(items) {
  const set = CONJ[lang] || CONJ['en-US'],
    nat = CONJ[native] || CONJ['en-US'],
    options = set.map((x) => x[1]);
  const qs = items?.length
    ? items.map((x) => ({ s: [x.a, x.c, x.b], tr: x.translation || '', k: CONCEPTS[options.indexOf(x.c)] || x.concept }))
    : shuffle(set.map((s, i) => ({ s, tr: native !== lang ? joinS(native, nat[i]) : '', k: CONCEPTS[i] })));
  let i = 0;
  const ask = () => {
    const c = panel('Joining sentences · ' + (i + 1) + '/' + qs.length);
    if (i >= qs.length) {
      c.append(node('p', '✓ Done! Joining words help you sound natural — try them in a conversation.'), pill('💬 Use them with Yapsi', () => {
        openPanel('chat');
        $('message').value = 'Help me practice joining sentences with ' + options.map((o) => o.replace(/[,、]/g, '')).join(', ') + '. Give me two short ideas and let me join them, then correct me.';
        chat();
      }), pill('Back', () => joining()));
      return;
    }
    const q = qs[i];
    const opts = shuffle([...new Set([q.s[1], ...options])]).slice(0, 5);
    if (!opts.includes(q.s[1])) opts[0] = q.s[1];
    if (q.tr) c.append(node('p', flags[codes.indexOf(native)] + ' ' + q.tr));
    const line = node('div', q.s[0] + ' ___ ' + q.s[2]);
    line.className = 'built';
    c.append(line);
    opts.forEach((o) => {
      const b = pill(o.replace(/[,、]$/, ''), () => {
        const ok = o === q.s[1];
        c.querySelectorAll('.opt').forEach((x) => (x.disabled = true));
        b.classList.add(ok ? 'right' : 'wrong');
        line.textContent = joinS(lang, q.s);
        if (ok && q.k) {
          const d = conjDone();
          d[q.k] = (d[q.k] || 0) + 1;
          store('yapsiConj_' + lang, d);
          bumpStreak();
          award(10, 'joins', true);
        }
        say(joinS(lang, q.s), lang);
        i++;
        setTimeout(ask, 1600);
      });
      b.classList.add('opt');
      c.append(b);
    });
  };
  ask();
}
