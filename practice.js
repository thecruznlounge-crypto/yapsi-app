// Yapsi — Practice: phrasebook (greetings, questions, responses, directions), pronunciation coach,
// My lookups gallery and the Photo match challenge. Loaded after fun.js.

// ---------- phrasebook data ----------
// cat | English | Spanish (Spain) | Spanish (LatAm) | French | Portuguese | Italian | German | Japanese | Korean | Mandarin | Arabic | Haitian Creole | ja reading | zh pinyin | ar transliteration
const PHRASE_CATS = [
  { id: 'greet', icon: '👋', name: 'Greetings' },
  { id: 'ask', icon: '❓', name: 'Questions' },
  { id: 'reply', icon: '💬', name: 'Responses' },
  { id: 'dir', icon: '🧭', name: 'Directions' },
];
const PHRASES = `greet|Hello|Hola|Hola|Bonjour|Olá|Ciao|Hallo|こんにちは|안녕하세요|你好|مرحبا|Bonjou|konnichiwa|nǐ hǎo|marḥaban
greet|Good morning|Buenos días|Buenos días|Bonjour|Bom dia|Buongiorno|Guten Morgen|おはようございます|좋은 아침이에요|早上好|صباح الخير|Bonjou|ohayō gozaimasu|zǎoshang hǎo|ṣabāḥ al-khayr
greet|Good night|Buenas noches|Buenas noches|Bonne nuit|Boa noite|Buonanotte|Gute Nacht|おやすみなさい|안녕히 주무세요|晚安|تصبح على خير|Bòn nwit|oyasumi nasai|wǎn'ān|tuṣbiḥ ʿalā khayr
greet|How are you?|¿Cómo estás?|¿Cómo estás?|Comment ça va ?|Como vai?|Come stai?|Wie geht's?|お元気ですか？|잘 지내요?|你好吗？|كيف حالك؟|Kouman ou ye?|o-genki desu ka|nǐ hǎo ma|kayfa ḥāluk
greet|Nice to meet you|Encantado|Mucho gusto|Enchanté|Muito prazer|Piacere|Freut mich|はじめまして|만나서 반가워요|很高兴认识你|تشرفنا|Mwen kontan rankontre ou|hajimemashite|hěn gāoxìng rènshi nǐ|tasharrafnā
greet|My name is Ana|Me llamo Ana|Me llamo Ana|Je m'appelle Ana|Meu nome é Ana|Mi chiamo Ana|Ich heiße Ana|アナです|저는 아나예요|我叫安娜|اسمي آنا|Non mwen se Ana|Ana desu|wǒ jiào Ānnà|ismī Ānā
greet|Thank you|Gracias|Gracias|Merci|Obrigado|Grazie|Danke|ありがとうございます|감사합니다|谢谢|شكرا|Mèsi|arigatō gozaimasu|xièxie|shukran
greet|Excuse me|Perdone|Disculpe|Excusez-moi|Com licença|Mi scusi|Entschuldigung|すみません|실례합니다|不好意思|عفوا|Eskize m|sumimasen|bù hǎoyìsi|ʿafwan
greet|Goodbye|Adiós|Adiós|Au revoir|Tchau|Arrivederci|Tschüss|さようなら|안녕히 가세요|再见|مع السلامة|Orevwa|sayōnara|zàijiàn|maʿa as-salāma
greet|See you later|Hasta luego|Nos vemos|À plus tard|Até logo|A dopo|Bis später|またね|나중에 봐요|回头见|أراك لاحقا|N a wè pita|mata ne|huítóu jiàn|arāka lāḥiqan
ask|What is this?|¿Qué es esto?|¿Qué es esto?|Qu'est-ce que c'est ?|O que é isto?|Che cos'è questo?|Was ist das?|これは何ですか？|이게 뭐예요?|这是什么？|ما هذا؟|Kisa sa a ye?|kore wa nan desu ka|zhè shì shénme|mā hādhā
ask|How much is it?|¿Cuánto cuesta?|¿Cuánto cuesta?|Combien ça coûte ?|Quanto custa?|Quanto costa?|Wie viel kostet das?|いくらですか？|얼마예요?|多少钱？|بكم هذا؟|Konbyen li koute?|ikura desu ka|duōshao qián|bikam hādhā
ask|Where is the bathroom?|¿Dónde está el baño?|¿Dónde está el baño?|Où sont les toilettes ?|Onde fica o banheiro?|Dov'è il bagno?|Wo ist die Toilette?|トイレはどこですか？|화장실이 어디예요?|洗手间在哪里？|أين الحمام؟|Ki kote twalèt la ye?|toire wa doko desu ka|xǐshǒujiān zài nǎlǐ|ayna al-ḥammām
ask|Do you speak English?|¿Hablas inglés?|¿Hablas inglés?|Vous parlez anglais ?|Você fala inglês?|Parli inglese?|Sprechen Sie Englisch?|英語を話せますか？|영어 할 줄 아세요?|你会说英语吗？|هل تتكلم الإنجليزية؟|Èske ou pale angle?|eigo o hanasemasu ka|nǐ huì shuō Yīngyǔ ma|hal tatakallam al-injilīziyya
ask|What's your name?|¿Cómo te llamas?|¿Cómo te llamas?|Comment tu t'appelles ?|Qual é o seu nome?|Come ti chiami?|Wie heißt du?|お名前は何ですか？|이름이 뭐예요?|你叫什么名字？|ما اسمك؟|Kijan ou rele?|o-namae wa nan desu ka|nǐ jiào shénme míngzi|mā ismuk
ask|Can you help me?|¿Me puedes ayudar?|¿Me puedes ayudar?|Vous pouvez m'aider ?|Você pode me ajudar?|Mi puoi aiutare?|Können Sie mir helfen?|手伝ってもらえますか？|좀 도와주시겠어요?|你能帮我吗？|هل يمكنك مساعدتي؟|Èske ou ka ede m?|tetsudatte moraemasu ka|nǐ néng bāng wǒ ma|hal yumkinuka musāʿadatī
ask|What time is it?|¿Qué hora es?|¿Qué hora es?|Quelle heure est-il ?|Que horas são?|Che ore sono?|Wie spät ist es?|今何時ですか？|지금 몇 시예요?|现在几点？|كم الساعة؟|Ki lè li ye?|ima nanji desu ka|xiànzài jǐ diǎn|kam as-sāʿa
ask|Where are you from?|¿De dónde eres?|¿De dónde eres?|Tu viens d'où ?|De onde você é?|Di dove sei?|Woher kommst du?|どちらから来ましたか？|어디에서 왔어요?|你是哪里人？|من أين أنت؟|Ki kote ou soti?|dochira kara kimashita ka|nǐ shì nǎlǐ rén|min ayna anta
ask|Can you say that again?|¿Puedes repetirlo?|¿Puedes repetirlo?|Vous pouvez répéter ?|Pode repetir?|Puoi ripetere?|Können Sie das wiederholen?|もう一度お願いします|다시 한번 말해 주세요|你能再说一遍吗？|هل يمكنك أن تعيد؟|Èske ou ka repete sa?|mō ichido onegai shimasu|nǐ néng zài shuō yí biàn ma|hal yumkinuka an tuʿīd
reply|Yes|Sí|Sí|Oui|Sim|Sì|Ja|はい|네|是的|نعم|Wi|hai|shì de|naʿam
reply|No|No|No|Non|Não|No|Nein|いいえ|아니요|不是|لا|Non|iie|bú shì|lā
reply|I'm fine, thanks|Estoy bien, gracias|Estoy bien, gracias|Ça va bien, merci|Estou bem, obrigado|Sto bene, grazie|Mir geht's gut, danke|元気です、ありがとう|잘 지내요, 감사합니다|我很好，谢谢|أنا بخير، شكرا|Mwen byen, mèsi|genki desu, arigatō|wǒ hěn hǎo, xièxie|anā bikhayr, shukran
reply|You're welcome|De nada|De nada|De rien|De nada|Prego|Gern geschehen|どういたしまして|천만에요|不客气|على الرحب والسعة|Pa dekwa|dō itashimashite|bú kèqi|ʿalā ar-raḥb wa-as-saʿa
reply|Please|Por favor|Por favor|S'il vous plaît|Por favor|Per favore|Bitte|お願いします|부탁합니다|请|من فضلك|Tanpri|onegai shimasu|qǐng|min faḍlik
reply|I don't understand|No entiendo|No entiendo|Je ne comprends pas|Não entendo|Non capisco|Ich verstehe nicht|わかりません|이해가 안 돼요|我不明白|لا أفهم|Mwen pa konprann|wakarimasen|wǒ bù míngbai|lā afham
reply|Slower, please|Más despacio, por favor|Más despacio, por favor|Plus lentement, s'il vous plaît|Mais devagar, por favor|Più piano, per favore|Langsamer, bitte|ゆっくり話してください|천천히 말해 주세요|请说慢一点|ببطء من فضلك|Pale pi dousman, tanpri|yukkuri hanashite kudasai|qǐng shuō màn yìdiǎn|bi-buṭʾ min faḍlik
reply|I'm sorry|Lo siento|Lo siento|Désolé|Desculpa|Mi dispiace|Es tut mir leid|ごめんなさい|죄송해요|对不起|آسف|Padon|gomen nasai|duìbuqǐ|āsif
reply|I don't know|No sé|No sé|Je ne sais pas|Não sei|Non lo so|Ich weiß nicht|知りません|몰라요|我不知道|لا أعرف|Mwen pa konnen|shirimasen|wǒ bù zhīdào|lā aʿrif
reply|No problem|No pasa nada|No hay problema|Pas de problème|Sem problema|Nessun problema|Kein Problem|大丈夫です|괜찮아요|没问题|لا مشكلة|Pa gen pwoblèm|daijōbu desu|méi wèntí|lā mushkila
dir|Where is the station?|¿Dónde está la estación?|¿Dónde está la estación?|Où est la gare ?|Onde fica a estação?|Dov'è la stazione?|Wo ist der Bahnhof?|駅はどこですか？|역이 어디예요?|车站在哪里？|أين المحطة؟|Ki kote estasyon an ye?|eki wa doko desu ka|chēzhàn zài nǎlǐ|ayna al-maḥaṭṭa
dir|How do I get to the beach?|¿Cómo llego a la playa?|¿Cómo llego a la playa?|Comment aller à la plage ?|Como chego à praia?|Come arrivo alla spiaggia?|Wie komme ich zum Strand?|ビーチへはどう行けばいいですか？|해변에 어떻게 가요?|去海滩怎么走？|كيف أصل إلى الشاطئ؟|Kijan pou m rive nan plaj la?|bīchi e wa dō ikeba ii desu ka|qù hǎitān zěnme zǒu|kayfa aṣil ilā ash-shāṭiʾ
dir|Turn left|Gira a la izquierda|Dobla a la izquierda|Tournez à gauche|Vire à esquerda|Giri a sinistra|Biegen Sie links ab|左に曲がってください|왼쪽으로 가세요|向左转|انعطف يسارا|Vire a gòch|hidari ni magatte kudasai|xiàng zuǒ zhuǎn|inʿaṭif yasāran
dir|Turn right|Gira a la derecha|Dobla a la derecha|Tournez à droite|Vire à direita|Giri a destra|Biegen Sie rechts ab|右に曲がってください|오른쪽으로 가세요|向右转|انعطف يمينا|Vire a dwat|migi ni magatte kudasai|xiàng yòu zhuǎn|inʿaṭif yamīnan
dir|Go straight ahead|Sigue recto|Sigue derecho|Allez tout droit|Siga em frente|Vada dritto|Gehen Sie geradeaus|まっすぐ行ってください|쭉 가세요|一直往前走|اذهب مباشرة|Ale tou dwat|massugu itte kudasai|yìzhí wǎng qián zǒu|idhhab mubāsharatan
dir|It's near here|Está cerca de aquí|Está cerca de aquí|C'est près d'ici|Fica perto daqui|È qui vicino|Es ist hier in der Nähe|この近くです|이 근처에 있어요|就在附近|إنه قريب من هنا|Li pre isit la|kono chikaku desu|jiù zài fùjìn|innahu qarīb min hunā
dir|It's far|Está lejos|Está lejos|C'est loin|Fica longe|È lontano|Es ist weit|遠いです|멀어요|很远|إنه بعيد|Li lwen|tōi desu|hěn yuǎn|innahu baʿīd
dir|It's on the corner|Está en la esquina|Está en la esquina|C'est au coin|Fica na esquina|È all'angolo|Es ist an der Ecke|角にあります|모퉁이에 있어요|在拐角|إنه عند الزاوية|Li nan kwen an|kado ni arimasu|zài guǎijiǎo|innahu ʿinda az-zāwiya
dir|It's across the street|Está al otro lado de la calle|Está al otro lado de la calle|C'est de l'autre côté de la rue|Fica do outro lado da rua|È dall'altra parte della strada|Es ist auf der anderen Straßenseite|道の向かいにあります|길 건너편에 있어요|在马路对面|إنه على الجانب الآخر من الشارع|Li lòt bò lari a|michi no mukai ni arimasu|zài mǎlù duìmiàn|innahu ʿalā al-jānib al-ākhar min ash-shāriʿ
dir|Stop here, please|Pare aquí, por favor|Pare aquí, por favor|Arrêtez-vous ici, s'il vous plaît|Pare aqui, por favor|Si fermi qui, per favore|Halten Sie bitte hier|ここで止めてください|여기서 세워 주세요|请在这里停|توقف هنا من فضلك|Kanpe la a, tanpri|koko de tomete kudasai|qǐng zài zhèlǐ tíng|tawaqqaf hunā min faḍlik`
  .split('\n')
  .map((x) => x.trim().split('|'));
const PH_READ = { 'ja-JP': 13, 'zh-CN': 14, 'ar-SA': 15 };
const phCol = (l) => codes.indexOf(l) + 1;
const phKey = (p) => 'ph:' + p[1];
function phrase(p) {
  const r = PH_READ[lang] ? p[PH_READ[lang]] : lang === 'ko-KR' ? koRoman(p[phCol(lang)]) : '';
  return { word: p[phCol(lang)], english: p[1], native_word: p[phCol(native)], pronunciation: r, lang, phrase: true, key: phKey(p) };
}

// ---------- shared helpers ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function thumbURL(en) {
  return getURL('yapsi-thumbs', '/thumb/' + lang + '/' + encodeURIComponent((en || '').toLowerCase()));
}
function meaningOf(d) {
  if (d.lang === native) return '';
  return d.phrase ? d.native_word : nativeWord(d);
}
function lookups() {
  // Everything you scanned or searched in this language (newest first), one per object.
  const seen = new Set();
  return mine().filter((d) => {
    const k = (d.english || d.word).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// ---------- phrasebook ----------
function phrasesView(cat = 'greet') {
  const c = panel('💬 Phrases');
  const tabs = node('div', '');
  tabs.className = 'row';
  PHRASE_CATS.forEach((k) => tabs.append(pill(k.icon + ' ' + k.name, () => phrasesView(k.id), k.id === cat)));
  c.append(tabs);
  const list = PHRASES.filter((p) => p[0] === cat).map(phrase);
  const best = load('yapsiPron_' + lang, {});
  c.append(pill('🗣️ Practise saying these', () => pronounce(list, PHRASE_CATS.find((k) => k.id === cat).name)));
  list.forEach((d) => {
    const e = node('div', ''),
      t = node('div', ''),
      fb = node('div', '');
    e.className = 'entry';
    fb.className = 'fb';
    fb.hidden = true;
    const w = node('p', d.word);
    w.className = 'word';
    t.append(w);
    if (d.pronunciation) t.append(node('small', d.pronunciation));
    const sr = typeof soundRow === 'function' && soundRow(d);
    if (sr) t.append(sr);
    const m = meaningOf(d);
    if (m) t.append(node('small', flags[codes.indexOf(native)] + ' ' + m));
    if (best[d.key] != null) t.append(node('small', stars(best[d.key]) + ' best'));
    t.append(fb);
    e.append(
      t,
      button('sound', 'Hear it', () => say(d.word, lang)),
      button('mic', 'Say it — Yapsi will check you', () => sayIt(d, fb)),
    );
    c.append(e);
  });
}

// ---------- pronunciation ----------
const stars = (s) => '★'.repeat(s >= 90 ? 3 : s >= 70 ? 2 : s >= 40 ? 1 : 0).padEnd(3, '☆');
function heardScore(heard, target) {
  const a = norm(heard),
    w = norm(target);
  if (!a) return 0;
  const words = w.split(' ').filter(Boolean);
  let s = sim(a, w);
  if (words.length === 1) s = Math.max(s, sim(a, words[0]), a.includes(words[0]) ? 1 : 0);
  else if (a.includes(w)) s = 1;
  return Math.round(s * 100);
}
function keepBest(d, s) {
  const k = d.key || 'w:' + (d.english || d.word).toLowerCase();
  const best = load('yapsiPron_' + lang, {});
  if (best[k] == null || s > best[k]) best[k] = s;
  best._last = Date.now();
  store('yapsiPron_' + lang, best);
}
// Listen once, score, and show feedback (with an AI tip when it's not quite right).
function sayIt(d, fb, done) {
  fb.hidden = false;
  fb.className = 'fb';
  fb.style.whiteSpace = 'pre-wrap';
  fb.textContent = '🎙️ Say: ' + d.word;
  listen(
    async (t) => {
      let s = heardScore(t, d.word);
      const show = (extra = '') => {
        fb.className = 'fb ' + (s >= 70 ? 'ok' : 'no');
        fb.textContent = stars(s) + '  ' + s + '%  ·  heard “' + t + '”' + extra;
      };
      show();
      logDay('pron');
      if (s < 70) {
        say(d.word, lang, null, 0.65);
        try {
          const r = await api({ action: 'check', target: d.word, heard: t });
          if (r.ok) s = Math.max(s, 75);
          show('\n' + (r.ok ? '✓ ' : '') + r.feedback + (r.tip ? '\n💡 ' + r.tip : ''));
        } catch (e) {}
      } else award(2, null, true);
      keepBest(d, s);
      done?.(s, t);
    },
    lang,
    () => {
      fb.textContent = 'Didn’t catch that — tap the mic and try again.';
      done?.(null);
    },
  );
}
function pronounceMenu() {
  const c = panel('🗣️ Pronunciation');
  c.append(node('small', 'Hear it, say it, get scored. Yapsi gives you a tip when a sound is off.'));
  const L = lookups();
  const best = load('yapsiPron_' + lang, {});
  const tile = (icon, label, sub, list, title) => {
    const e = node('div', '');
    e.className = 'stage go';
    e.append(node('div', icon + ' ' + label), node('small', sub));
    e.onclick = () => (list().length ? pronounce(list(), title) : status('Scan or look up a few things first'));
    c.append(e);
  };
  tile('🗂️', 'Things I looked up', L.length + ' items', () => shuffle(L).slice(0, 10), 'My lookups');
  PHRASE_CATS.forEach((k) =>
    tile(k.icon, k.name, PHRASES.filter((p) => p[0] === k.id).length + ' phrases', () => PHRASES.filter((p) => p[0] === k.id).map(phrase), k.name),
  );
  const weak = () =>
    [...L, ...PHRASES.map(phrase)]
      .filter((d) => {
        const v = best[d.key || 'w:' + (d.english || d.word).toLowerCase()];
        return v != null && v < 70;
      })
      .slice(0, 10);
  tile('🎯', 'Needs work', weak().length + ' to improve', weak, 'Needs work');
}
function pronounce(list, title) {
  let i = 0;
  const scores = [];
  const c = panel('🗣️ ' + title);
  const top = node('small', ''),
    box = node('div', '');
  c.append(top, box);
  const next = () => {
    if (i >= list.length) return finish();
    const d = list[i];
    top.textContent = i + 1 + ' / ' + list.length;
    box.replaceChildren();
    const fb = node('div', '');
    fb.className = 'fb';
    fb.hidden = true;
    const nav = node('div', '');
    nav.className = 'row';
    const go = pill(i + 1 < list.length ? 'Next ›' : 'Finish', () => {
      i++;
      next();
    });
    box.append(pairBox({ ...d, native_word: d.native_word, native_lang: native }));
    const ctl = node('div', '');
    ctl.className = 'row';
    ctl.append(
      pill('🔊 Hear', () => say(d.word, lang)),
      pill('🐢 Slow', () => say(d.word, lang, null, 0.6)),
      pill('🎙️ Say it', () =>
        sayIt(d, fb, (s) => {
          if (s != null) scores[i] = Math.max(scores[i] ?? 0, s);
        }),
      ),
    );
    nav.append(go);
    box.append(ctl, fb, nav);
    say(d.word, lang);
  };
  const finish = () => {
    box.replaceChildren();
    const done = scores.filter((s) => s != null);
    const avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : 0;
    top.textContent = '';
    box.append(node('h2', done.length ? stars(avg) + '  ' + avg + '%' : 'Done!'), node('p', done.length + ' of ' + list.length + ' practised'));
    const weak = list.filter((d, k) => scores[k] != null && scores[k] < 70);
    if (weak.length) {
      box.append(node('small', 'Work on these:'));
      weak.forEach((d) => {
        const e = node('div', '');
        e.className = 'entry';
        e.append(node('p', d.word), button('sound', 'Hear it', () => say(d.word, lang)));
        box.append(e);
      });
    }
    award(5 + done.length * 2, 'games');
    box.append(pill('Again', () => pronounce(list, title)), pill('More practice', pronounceMenu));
  };
  next();
}

// ---------- My lookups (revisit what you scanned or searched) ----------
function lookupsView() {
  const c = panel('🗂️ My lookups');
  const L = lookups();
  const row = node('div', '');
  row.className = 'row';
  row.append(pill('🖼️ Photo match', photoMatch), pill('🗣️ Say them', () => L.length && pronounce(shuffle(L).slice(0, 10), 'My lookups')));
  c.append(row);
  if (!L.length) return c.append(node('p', 'Point your camera at something or search a word. Everything you look up lands here with its photo.'));
  c.append(node('small', L.length + ' items · tap one to open its lesson'));
  const g = node('div', '');
  g.className = 'dexgrid';
  L.forEach((d) => {
    const card = node('button', '');
    card.className = 'dex got';
    const pic = node('div', emo(d.english) || '🔤');
    pic.className = 'dpic';
    card.append(pic, node('b', d.word), node('small', meaningOf(d) || ''));
    thumbURL(d.english).then((u) => {
      if (u) {
        pic.textContent = '';
        pic.style.backgroundImage = 'url(' + u + ')';
      }
    });
    card.onclick = () => {
      current = cachedId(d.english, lang) || d;
      lesson();
    };
    g.append(card);
  });
  c.append(g);
}

// ---------- Photo match challenge ----------
async function photoMatch() {
  const c = panel('🖼️ Photo match');
  const top = node('small', 'Loading your photos…'),
    box = node('div', '');
  c.append(top, box);
  // Your lookups first (with their real photos), topped up with everyday items if you have fewer than 4.
  let items = await Promise.all(lookups().map(async (d) => ({ d, pic: await thumbURL(d.english), em: emo(d.english) })));
  items = items.filter((x) => x.pic || x.em);
  const own = items.length;
  if (items.length < 4)
    lex
      .map((r) => localLesson(r))
      .filter((d) => !items.some((x) => x.d.english === d.english))
      .slice(0, 6 - items.length)
      .forEach((d) => items.push({ d, pic: '', em: emo(d.english) }));
  const rounds = shuffle(items).slice(0, Math.min(10, items.length));
  if (own < 4) box.append(node('small', 'Tip: scan things with the camera — your own photos show up here.'));
  let i = 0,
    score = 0,
    run = 0,
    bestRun = 0;
  const picEl = (x, big) => {
    const p = node('div', x.pic ? '' : x.em);
    p.className = big ? 'pmpic' : 'dpic';
    if (x.pic) p.style.backgroundImage = 'url(' + x.pic + ')';
    return p;
  };
  const answer = (ok, x, b, all) => {
    if (ok) {
      score++;
      bestRun = Math.max(bestRun, ++run);
    } else run = 0;
    all.forEach((z) => (z.disabled = true));
    b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) all.find((z) => z.dataset.en === x.d.english)?.classList.add('right');
    say(x.d.word, lang);
    i++;
    setTimeout(ask, ok ? 900 : 1700);
  };
  const ask = () => {
    if (i >= rounds.length) return end();
    const x = rounds[i];
    top.textContent = 'Round ' + (i + 1) + '/' + rounds.length + ' · ' + score + ' correct' + (run > 1 ? ' · 🔥' + run : '');
    box.replaceChildren();
    const opts = shuffle([x, ...shuffle(items.filter((z) => z.d.english !== x.d.english)).slice(0, 3)]);
    const btns = [];
    if (i % 2 === 0) {
      // photo → word
      box.append(node('p', 'What is this?'), picEl(x, true));
      opts.forEach((o) => {
        const b = pill(o.d.word, () => answer(o === x, x, b, btns));
        b.classList.add('opt');
        b.dataset.en = o.d.english;
        btns.push(b);
        box.append(b);
      });
    } else {
      // word → photo
      const w = node('div', x.d.word);
      w.className = 'word';
      box.append(node('p', 'Tap the picture'), w, button('sound', 'Hear again', () => say(x.d.word, lang)));
      say(x.d.word, lang);
      const g = node('div', '');
      g.className = 'pmgrid';
      opts.forEach((o) => {
        const b = node('button', '');
        b.className = 'pmopt';
        b.dataset.en = o.d.english;
        b.append(picEl(o, false));
        b.onclick = () => answer(o === x, x, b, btns);
        btns.push(b);
        g.append(b);
      });
      box.append(g);
    }
  };
  const end = () => {
    box.replaceChildren();
    logDay('games');
    award(score * 3 + 5, null);
    const k = 'yapsiBestPM_' + lang,
      best = Number(localStorage[k] || 0);
    top.textContent = '';
    if (score > best) {
      localStorage[k] = score;
      box.append(node('p', '🏆 New best!'));
    }
    box.append(node('h2', score + ' / ' + rounds.length), node('p', bestRun > 1 ? '🔥 Best streak: ' + bestRun : ''));
    box.append(pill('Play again', photoMatch), pill('My lookups', lookupsView), pill('Back to Play', () => openPanel('dictionary', 'play')));
  };
  ask();
}

// ---------- 👂 Fast ears: understand native-speed speech ----------
// Hear a line, then catch the words, put them in order, or pick what was said.
// Speed adapts: two clean rounds in a row speeds it up, a miss slows it down.
const EAR_SPEEDS = [
  [0.7, '🐢', 'Slow'],
  [0.85, '🚶', 'Easy'],
  [1.0, '🗣️', 'Normal'],
  [1.15, '🏃', 'Fast'],
  [1.3, '⚡', 'Native'],
];
const earWord = (w) => w.replace(/[¿?¡!.,;:。？！、，«»"“”]/g, '').trim();
function earClips() {
  const n = codes.indexOf(native),
    i = codes.indexOf(lang);
  const clips = PHRASES.map((p) => ({ text: p[phCol(lang)], meaning: lang === native ? '' : p[phCol(native)] }));
  routesSaved.filter((r) => r.lang === lang).forEach((r) => clips.push({ text: r.say, meaning: r.note || '' }));
  lookups()
    .map((d) => rowFor(d.english))
    .filter(Boolean)
    .forEach((r) => clips.push({ text: sentence(i, r), meaning: n === i ? '' : sentence(n, r) }));
  if (clips.length < 50) shuffle(lex).slice(0, 12).forEach((r) => clips.push({ text: sentence(i, r), meaning: n === i ? '' : sentence(n, r) }));
  const seen = new Set();
  return clips
    .filter((c) => c.text && !seen.has(c.text) && seen.add(c.text))
    .map((c) => ({ ...c, words: tiles(c.text, lang).map(earWord).filter(Boolean) }));
}
function fastEars() {
  const clips = shuffle(earClips());
  const allWords = [...new Set(clips.flatMap((c) => c.words))];
  const key = 'yapsiEarSpeed_' + lang;
  let lv = Math.min(Number(localStorage[key] ?? 1), EAR_SPEEDS.length - 1),
    top = lv,
    i = 0,
    score = 0,
    clean = 0,
    hinted = false;
  const ROUNDS = 10;
  const c = panel('👂 Fast ears');
  const meter = node('div', ''),
    info = node('small', ''),
    box = node('div', '');
  meter.className = 'earm';
  c.append(meter, info, box);
  const drawMeter = () => {
    meter.replaceChildren();
    EAR_SPEEDS.forEach(([, ic, name], k) => {
      const s = node('span', ic + ' ' + name);
      if (k === lv) s.className = 'on';
      else if (k < lv) s.className = 'past';
      meter.append(s);
    });
  };
  const rate = () => EAR_SPEEDS[lv][0];
  const play = (t, r = rate()) => say(t, lang, null, r);
  const controls = (t) => {
    const row = node('div', '');
    row.className = 'row';
    row.append(
      pill('🔁 Again', () => play(t)),
      pill('🐢 Slower', () => {
        hinted = true;
        play(t, Math.max(0.6, rate() - 0.3));
      }),
    );
    return row;
  };
  const result = (ok, clip, partial) => {
    if (ok) {
      score++;
      clean = hinted ? 0 : clean + 1;
      if (clean >= 2 && lv < EAR_SPEEDS.length - 1) {
        lv++;
        clean = 0;
        top = Math.max(top, lv);
        toast?.(EAR_SPEEDS[lv][1] + ' Speeding up: ' + EAR_SPEEDS[lv][2]);
      }
    } else {
      clean = 0;
      if (lv > 0) {
        lv--;
        toast?.('🐢 Slowing down a little');
      }
    }
    localStorage[key] = lv;
    const fb = node('div', '');
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.append(node('b', ok ? '✓ You got it' : partial || 'Not quite: here’s what was said'));
    const w = node('p', clip.text);
    w.className = 'word';
    fb.append(w);
    const sr = typeof soundRow === 'function' && soundRow({ word: clip.text, lang, pronunciation: '' });
    if (sr) fb.append(sr);
    if (clip.meaning) fb.append(node('small', flags[codes.indexOf(native)] + ' ' + clip.meaning));
    box.append(fb, controls(clip.text), pill(i + 1 < ROUNDS ? 'Next ›' : 'Finish', () => (i++, ask())));
    play(clip.text);
  };
  // A: tap every word you heard
  const catchRound = (clip) => {
    const targets = shuffle([...new Set(clip.words)]).slice(0, Math.min(3, clip.words.length));
    const tn = targets.map(norm);
    const others = shuffle(allWords.filter((w) => !clip.words.some((x) => norm(x) === norm(w))));
    const chips = shuffle([...targets, ...others.slice(0, Math.max(3, 6 - targets.length))]);
    box.append(node('p', 'Tap every word you hear (' + targets.length + ')'), controls(clip.text));
    const g = node('div', '');
    g.className = 'tiles';
    const picked = new Set();
    chips.forEach((w) => {
      const b = node('button', w);
      b.className = 'tile';
      b.onclick = () => {
        picked.has(w) ? picked.delete(w) : picked.add(w);
        b.classList.toggle('sel');
      };
      g.append(b);
    });
    const check = pill('Check', () => {
      [...g.children].forEach((b) => {
        b.disabled = true;
        const hit = tn.includes(norm(b.textContent));
        if (hit) b.classList.add('right');
        else if (picked.has(b.textContent)) b.classList.add('wrong');
      });
      const got = [...picked].filter((w) => tn.includes(norm(w))).length,
        wrong = picked.size - got;
      check.remove();
      result(got === targets.length && !wrong, clip, got ? 'Caught ' + got + ' of ' + targets.length + (wrong ? ' · ' + wrong + ' extra' : '') : '');
    });
    box.append(g, check);
  };
  // B: build the line from what you heard
  const orderRound = (clip) => {
    box.append(node('p', 'Put the words in the order you hear them'), controls(clip.text));
    box.append(sentenceBuilder(clip.text, lang, (ok) => result(ok, clip)));
  };
  // C: which line did you hear?
  const pickRound = (clip) => {
    const opts = shuffle([clip, ...shuffle(clips.filter((x) => x !== clip)).slice(0, 2)]);
    box.append(node('p', 'Which one did you hear?'), controls(clip.text));
    const btns = [];
    opts.forEach((o) => {
      const b = pill(o.text, () => {
        btns.forEach((z) => (z.disabled = true));
        b.classList.add(o === clip ? 'right' : 'wrong');
        if (o !== clip) btns[opts.indexOf(clip)].classList.add('right');
        result(o === clip, clip);
      });
      b.classList.add('opt');
      btns.push(b);
      box.append(b);
    });
  };
  const ask = () => {
    if (i >= ROUNDS || !clips.length) return end();
    hinted = false;
    box.replaceChildren();
    drawMeter();
    info.textContent = 'Round ' + (i + 1) + '/' + ROUNDS + ' · ' + score + ' correct · ' + EAR_SPEEDS[lv][1] + ' ×' + rate();
    const clip = clips[i % clips.length];
    const type = i % 3;
    if (type === 1 && clip.words.length >= 2 && clip.words.length <= 7) orderRound(clip);
    else if (type === 2 && clips.length >= 3) pickRound(clip);
    else catchRound(clip);
    setTimeout(() => play(clip.text), 250);
  };
  const end = () => {
    box.replaceChildren();
    drawMeter();
    info.textContent = '';
    logDay('games');
    award(score * 3 + 5, null);
    const bk = 'yapsiEarTop_' + lang,
      prev = Number(localStorage[bk] ?? -1);
    if (top > prev) localStorage[bk] = top;
    box.append(
      node('h2', score + ' / ' + ROUNDS),
      node('p', 'Top speed: ' + EAR_SPEEDS[top][1] + ' ' + EAR_SPEEDS[top][2] + (top > prev ? '  🏆 new best' : '')),
      node('small', top >= 4 ? 'You’re keeping up with native speed.' : 'Keep going: two clean rounds in a row speeds things up.'),
    );
    box.append(pill('Play again', fastEars), pill('Back to Play', () => openPanel('dictionary', 'play')));
  };
  ask();
}
