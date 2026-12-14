// Yapsi — Sound it out: shows which character makes which sound, for Korean (blocks → jamo),
// Mandarin (character → pinyin), Japanese (kana → romaji, kanji → reading) and Arabic (letter → sound).
// Loaded after letters.js (uses HIRA, KATA, KANA_R, AR) and vocab.js (koRoman, READ).

// ---------- Korean: syllable blocks and their letters ----------
const KO_I = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
const KO_IR = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '(silent)', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const KO_M = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
const KO_MR = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const KO_F = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const KO_FR = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
function koUnits(text) {
  return [...text].map((ch) => {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) return { c: ch, gap: /\s/.test(ch), punct: !/\s/.test(ch) };
    const i = Math.floor(c / 588),
      m = Math.floor((c % 588) / 28),
      f = c % 28;
    const parts = [[KO_I[i], KO_IR[i]], [KO_M[m], KO_MR[m]]];
    if (f) parts.push([KO_F[f], KO_FR[f]]);
    return { c: ch, r: koRoman(ch), parts };
  });
}

// ---------- Japanese: kana → romaji, kanji → reading ----------
const KANA = {};
HIRA.forEach((h, i) => {
  KANA[h] = KANA_R[i];
  KANA[KATA[i]] = KANA_R[i];
});
const VOICED = { k: 'g', s: 'z', t: 'd', h: 'b' };
const VOICE_FIX = { zi: 'ji', di: 'ji', du: 'zu', zhi: 'ji' };
HIRA.forEach((h, i) => {
  const r = KANA_R[i];
  const add = (code, rr) => {
    KANA[String.fromCharCode(h.charCodeAt(0) + code)] = rr;
    KANA[String.fromCharCode(KATA[i].charCodeAt(0) + code)] = rr;
  };
  const head = r === 'shi' ? 's' : r === 'chi' || r === 'tsu' ? 't' : r === 'fu' ? 'h' : r[0];
  if (VOICED[head] && r.length > 1) {
    const base = r === 'shi' ? 'si' : r === 'chi' ? 'ti' : r === 'tsu' ? 'tu' : r === 'fu' ? 'hu' : r;
    const v = VOICED[head] + base.slice(1);
    add(1, VOICE_FIX[v] || v);
    if (head === 'h') add(2, 'p' + base.slice(1));
  }
});
Object.assign(KANA, { ヴ: 'vu', ゔ: 'vu', ー: '', っ: '', ッ: '' });
const SMALL_Y = { ゃ: 'a', ゅ: 'u', ょ: 'o', ャ: 'a', ュ: 'u', ョ: 'o' };
const SMALL_V = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ァ: 'a', ィ: 'i', ゥ: 'u', ェ: 'e', ォ: 'o' };
// Readings for the kanji used in the offline phrases (others come from the AI or the word's reading).
const FURI = { 元気: 'げんき', 何時: 'なんじ', 何: 'なん', 英語: 'えいご', 話: 'はな', 名前: 'なまえ', 手伝: 'てつだ', 今: 'いま', 来: 'き', 一度: 'いちど', 知: 'し', 大丈夫: 'だいじょうぶ', 駅: 'えき', 左: 'ひだり', 右: 'みぎ', 曲: 'ま', 行: 'い', 近: 'ちか', 遠: 'とお', 角: 'かど', 道: 'みち', 向: 'む', 止: 'と', 二人: 'ふたり', 忙: 'いそが', 会計: 'かいけい', 大好: 'だいす', 小: 'ちい', 少: 'すこ', 待: 'ま', 悪: 'わる', 払: 'はら', 本当: 'ほんとう', 気: 'き', 水: 'みず', 疲: 'つか', 考: 'かんが', 腹: 'なか', 袋: 'ふくろ', 見: 'み', 誕生日: 'たんじょうび', 辛: 'から', 願: 'ねが', 高: 'たか' };
const isKanji = (ch) => /[㐀-鿿々]/.test(ch);
const isKana = (ch) => /[぀-ヿ]/.test(ch);
function kanaRomaji(s) {
  let out = '';
  for (const u of kanaUnits(s)) out += u.r || '';
  return out;
}
function kanaUnits(s) {
  const chars = [...s],
    units = [];
  for (let k = 0; k < chars.length; k++) {
    const ch = chars[k],
      nx = chars[k + 1];
    if (ch === 'っ' || ch === 'ッ') {
      units.push({ c: ch, r: '', note: 'pause', tip: 'small tsu: a short pause that doubles the next sound', dbl: true });
      continue;
    }
    if (ch === 'ー') {
      units.push({ c: ch, r: '', note: 'long', tip: 'hold the vowel longer' });
      continue;
    }
    let r = KANA[ch];
    if (r == null) {
      units.push({ c: ch, gap: /\s/.test(ch), punct: !/\s/.test(ch) });
      continue;
    }
    let c = ch;
    if (nx && SMALL_Y[nx]) {
      r = (r === 'shi' ? 'sh' : r === 'chi' ? 'ch' : r === 'ji' ? 'j' : r.slice(0, -1) + 'y') + SMALL_Y[nx];
      c += nx;
      k++;
    } else if (nx && SMALL_V[nx]) {
      r = (r === 'u' ? 'w' : r === 'fu' ? 'f' : r === 'tsu' ? 'ts' : r === 'chi' ? 'ch' : r === 'shi' ? 'sh' : r === 'ji' ? 'j' : r.slice(0, -1)) + SMALL_V[nx];
      c += nx;
      k++;
    }
    if (ch === 'を' || ch === 'ヲ') r = 'o';
    const u = { c, r };
    if (ch === 'は') Object.assign(u, { note: 'or “wa”', tip: 'ha · said “wa” when it marks the topic' });
    if (ch === 'へ') Object.assign(u, { note: 'or “e”', tip: 'he · said “e” when it means “to”' });
    units.push(u);
  }
  // っ doubles the next consonant
  units.forEach((u, k) => {
    if (u.dbl && units[k + 1]?.r) u.r = units[k + 1].r[0] === 'c' ? 't' : units[k + 1].r[0];
  });
  // ー lengthens the previous vowel
  units.forEach((u, k) => {
    if (u.c === 'ー' && units[k - 1]?.r) u.r = units[k - 1].r.slice(-1);
  });
  return units;
}
function jaUnits(text, d) {
  const ai = Array.isArray(d?.chars) ? Object.fromEntries(d.chars.filter((x) => Array.isArray(x)).map((x) => [x[0], x[1]])) : {};
  const wordReading = READ['ja-JP']?.[(d?.english || '').toLowerCase()];
  const allKanji = [...text].every(isKanji);
  if (allKanji && wordReading) {
    const kana = wordReading.split(' · ')[0];
    if (kana !== text) return [{ c: text, r: kanaRomaji(kana), kana, kanji: true }];
  }
  const out = [],
    chars = [...text];
  for (let k = 0; k < chars.length; ) {
    if (!isKanji(chars[k])) {
      let j = k;
      while (j < chars.length && !isKanji(chars[j])) j++;
      out.push(...kanaUnits(chars.slice(k, j).join('')));
      k = j;
      continue;
    }
    let j = k;
    while (j < chars.length && isKanji(chars[j])) j++;
    let run = chars.slice(k, j).join('');
    while (run) {
      let hit = '';
      for (const key of [run, ...Object.keys(FURI), ...Object.keys(ai)]) if (run.startsWith(key) && key.length > hit.length && (FURI[key] || ai[key] || key === run && ai[run])) hit = key;
      if (!hit) {
        out.push({ c: run, r: ai[run] || '?', kanji: true });
        break;
      }
      const kana = FURI[hit];
      out.push({ c: hit, r: kana ? kanaRomaji(kana) : ai[hit], kana, kanji: true });
      run = run.slice(hit.length);
    }
    k = j;
  }
  return out;
}

// ---------- Mandarin: character → pinyin syllable ----------
const PY_INIT = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w', ''];
const PY_FIN = 'iang iong uang ang eng ing ong ai ei ao ou an en er ia ie iao iu ian in ua uo uai ui uan un ue ve a o e i u v'.split(' ');
const PY_OK = new Set();
PY_INIT.forEach((i) => PY_FIN.forEach((f) => PY_OK.add(i + f)));
['zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si'].forEach((s) => PY_OK.add(s));
const isHan = (ch) => /[㐀-鿿]/.test(ch);
// Split a pinyin string into exactly n syllables (keeps tone marks).
function splitPinyin(py, n) {
  const chunks = (py || '').split(/[\s'’·,，.。!?！？-]+/).filter(Boolean);
  const pieces = [];
  for (const ch of chunks) {
    const orig = [...ch.normalize('NFC')];
    const base = orig.map((x) => x.normalize('NFD')[0].toLowerCase().replace('ü', 'v'));
    const res = [];
    const go = (k, left) => {
      if (k === base.length) return left === 0;
      if (left <= 0) return false;
      for (let len = Math.min(6, base.length - k); len >= 1; len--) {
        let s = base.slice(k, k + len).join('');
        if (orig.slice(k, k + len).some((x) => x.normalize('NFD').includes('̈'))) s = s.replace(/u/g, 'v');
        if (!PY_OK.has(s)) continue;
        res.push(orig.slice(k, k + len).join(''));
        if (go(k + len, left - 1)) return true;
        res.pop();
      }
      return false;
    };
    pieces.push({ base, go, res });
  }
  // distribute syllables across chunks: try counts greedily via full search
  const out = [];
  const tryAll = (ci, left) => {
    if (ci === pieces.length) return left === 0;
    const p = pieces[ci];
    for (let cnt = 1; cnt <= left; cnt++) {
      p.res.length = 0;
      if (p.go(0, cnt)) {
        const got = [...p.res];
        out.push(...got);
        if (tryAll(ci + 1, left - cnt)) return true;
        out.splice(out.length - got.length, got.length);
      }
    }
    return false;
  };
  return tryAll(0, n) ? out : null;
}
function zhUnits(text, d) {
  const chars = [...text];
  const han = chars.filter(isHan);
  const ai = Array.isArray(d?.chars) ? d.chars.filter((x) => Array.isArray(x) && isHan(x[0] || '')) : [];
  const py = splitPinyin(d?.pronunciation || reading('zh-CN', d?.english, text), han.length);
  let n = 0;
  return chars.map((ch) => {
    if (!isHan(ch)) return { c: ch, gap: /\s/.test(ch), punct: !/\s/.test(ch) };
    const i = n++;
    const known = typeof ZH !== 'undefined' ? ZH.find((z) => z[0] === ch) : null;
    return { c: ch, r: py?.[i] || ai.find((x) => x[0] === ch)?.[1] || known?.[1] || '?', meaning: known?.[2] };
  });
}

// ---------- Arabic: letter → sound ----------
const AR_X = { ة: 'a / t', ى: 'ā', أ: 'ʾa', إ: 'ʾi', آ: 'ʾā', ؤ: 'ʾ', ئ: 'ʾ', ء: 'ʾ' };
function arUnits(text) {
  return [...text].map((ch) => {
    const a = AR.find((x) => x[0] === ch);
    if (a) return { c: ch, r: a[2].split(' ')[0], note: a[1], tip: a[1] + ' · ' + a[2] };
    if (AR_X[ch]) return { c: ch, r: AR_X[ch] };
    if (/[ً-ْ]/.test(ch)) return null;
    return { c: ch, gap: /\s/.test(ch), punct: !/\s/.test(ch) };
  }).filter(Boolean);
}

// ---------- the "Sound it out" row ----------
function soundUnits(d) {
  const t = d?.word || '',
    l = d?.lang || lang;
  if (!t) return null;
  if (l === 'ko-KR') return koUnits(t);
  if (l === 'zh-CN') return zhUnits(t, d);
  if (l === 'ja-JP') return jaUnits(t, d);
  if (l === 'ar-SA') return arUnits(t);
  return null;
}
// Returns a row of tiles: each character with the sound it makes. Tap a tile to hear it.
// detail = show Korean letters inside each block and the hint line.
function soundRow(d, detail) {
  const units = soundUnits(d);
  if (!units || !units.some((u) => u.r)) return null;
  const l = d.lang || lang;
  const row = node('div', '');
  row.className = 'sr' + (l === 'ar-SA' ? ' rtl' : '');
  units.forEach((u) => {
    if (u.punct) return;
    if (u.gap) return row.append(node('i', ''));
    const b = node('button', '');
    b.className = 'st' + (u.kanji ? ' kj' : '');
    b.title = u.tip || u.note || u.meaning || u.c + ' = ' + u.r;
    b.append(node('b', u.c), node('small', u.r || '·'));
    if (u.kana) b.append(node('em', u.kana));
    if (detail && u.parts) {
      const p = node('em', u.parts.map((x) => x[0] + ' ' + x[1]).join(' + '));
      b.append(p);
    }
    if (detail && u.note && !u.parts) b.append(node('em', u.note));
    b.onclick = (e) => {
      e.stopPropagation();
      say(u.kana || u.c, l, null, 0.7);
    };
    row.append(b);
  });
  if (detail) {
    const hint = {
      'ko-KR': 'Each block is one syllable built from letters. Tap a block to hear it.',
      'zh-CN': 'One character = one syllable. The mark over the vowel is the tone. Tap to hear.',
      'ja-JP': 'Kana are sounds; kanji (outlined) carry meaning and have a reading. Tap to hear.',
      'ar-SA': 'Read right to left. Short vowels usually aren’t written. Tap a letter to hear it.',
    }[l];
    const wrap = node('div', '');
    wrap.append(node('small', '🔤 Sound it out — ' + hint), row);
    wrap.className = 'srwrap';
    return wrap;
  }
  return row;
}
