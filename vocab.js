// Yapsi vocabulary — offline core words in 12 languages.
// Column order matches `codes`. Spanish (Latin America) is derived from the Spain column below.
const codes = ['en-US', 'es-ES', 'es-US', 'fr-FR', 'pt-BR', 'it-IT', 'de-DE', 'ja-JP', 'ko-KR', 'zh-CN', 'ar-SA', 'ht-HT'];
const names = [
  'English',
  'Spanish (Spain)',
  'Spanish (Latin America)',
  'French',
  'Portuguese',
  'Italian',
  'German',
  'Japanese',
  'Korean',
  'Mandarin',
  'Arabic',
  'Haitian Creole',
];
const flags = ['🇺🇸', '🇪🇸', '🇲🇽', '🇫🇷', '🇧🇷', '🇮🇹', '🇩🇪', '🇯🇵', '🇰🇷', '🇨🇳', '🇸🇦', '🇭🇹'];
const lex = `apple|la manzana|la pomme|a maçã|la mela|der Apfel|りんご|사과|苹果|تفاحة|pòm
cup|la taza|la tasse|a xícara|la tazza|die Tasse|カップ|컵|杯子|كوب|tas
book|el libro|le livre|o livro|il libro|das Buch|本|책|书|كتاب|liv
chair|la silla|la chaise|a cadeira|la sedia|der Stuhl|椅子|의자|椅子|كرسي|chèz
water|el agua|l’eau|a água|l’acqua|das Wasser|水|물|水|ماء|dlo
 table|la mesa|la table|a mesa|il tavolo|der Tisch|テーブル|탁자|桌子|طاولة|tab
phone|el teléfono|le téléphone|o telefone|il telefono|das Telefon|電話|전화기|电话|هاتف|telefòn
car|el coche|la voiture|o carro|l’auto|das Auto|車|자동차|汽车|سيارة|machin
 door|la puerta|la porte|a porta|la porta|die Tür|ドア|문|门|باب|pòt
window|la ventana|la fenêtre|a janela|la finestra|das Fenster|窓|창문|窗户|نافذة|fenèt
banana|el plátano|la banane|a banana|la banana|die Banane|バナナ|바나나|香蕉|موزة|fig
bottle|la botella|la bouteille|a garrafa|la bottiglia|die Flasche|ボトル|병|瓶子|زجاجة|boutèy
shoe|el zapato|la chaussure|o sapato|la scarpa|der Schuh|靴|신발|鞋|حذاء|soulye
 bag|la bolsa|le sac|a bolsa|la borsa|die Tasche|かばん|가방|包|حقيبة|sak
key|la llave|la clé|a chave|la chiave|der Schlüssel|鍵|열쇠|钥匙|مفتاح|kle
 dog|el perro|le chien|o cachorro|il cane|der Hund|犬|개|狗|كلب|chen
cat|el gato|le chat|o gato|il gatto|die Katze|猫|고양이|猫|قط|chat
bed|la cama|le lit|a cama|il letto|das Bett|ベッド|침대|床|سرير|kabann
computer|el ordenador|l’ordinateur|o computador|il computer|der Computer|パソコン|컴퓨터|电脑|حاسوب|òdinatè
 spoon|la cuchara|la cuillère|a colher|il cucchiaio|der Löffel|スプーン|숟가락|勺子|ملعقة|kiyè
fork|el tenedor|la fourchette|o garfo|la forchetta|die Gabel|フォーク|포크|叉子|شوكة|fouchèt
plate|el plato|l’assiette|o prato|il piatto|der Teller|皿|접시|盘子|طبق|asyèt
bread|el pan|le pain|o pão|il pane|das Brot|パン|빵|面包|خبز|pen
coffee|el café|le café|o café|il caffè|der Kaffee|コーヒー|커피|咖啡|قهوة|kafe
 tree|el árbol|l’arbre|a árvore|l’albero|der Baum|木|나무|树|شجرة|pyebwa
 bicycle|la bicicleta|le vélo|a bicicleta|la bicicletta|das Fahrrad|自転車|자전거|自行车|دراجة|bisiklèt
clock|el reloj|l’horloge|o relógio|l’orologio|die Uhr|時計|시계|时钟|ساعة|revèy
 umbrella|el paraguas|le parapluie|o guarda-chuva|l’ombrello|der Regenschirm|傘|우산|雨伞|مظلة|parapli
 flower|la flor|la fleur|a flor|il fiore|die Blume|花|꽃|花|زهرة|flè
 bus|el autobús|le bus|o ônibus|l’autobus|der Bus|バス|버스|公交车|حافلة|bis`
  .split('\n')
  .map((x) => x.trim().split('|'));

// Latin American Spanish: same as Spain except where everyday usage differs.
const latam = { 'el coche': 'el carro', 'el ordenador': 'la computadora' };
lex.forEach((r) => r.splice(2, 0, latam[r[1]] || r[1]));

// Natural "here is the ___" sentences, per language.
const ALIVE = ['dog', 'cat'];
const MASS = ['water', 'coffee', 'bread'];
function koParticle(w) {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '이' : '가';
}
function sentence(i, row) {
  const w = row[i],
    en = row[0];
  switch (codes[i]) {
    case 'en-US': return 'Here is the ' + w + '.';
    case 'es-ES':
    case 'es-US': return 'Aquí está ' + w + '.';
    case 'fr-FR': return 'Voici ' + w + '.';
    case 'pt-BR': return 'Aqui está ' + w + '.';
    case 'it-IT': return 'Ecco ' + w + '.';
    case 'de-DE': return 'Hier ist ' + w + '.';
    case 'ja-JP': return 'ここに' + w + (ALIVE.includes(en) ? 'がいます。' : 'があります。');
    case 'ko-KR': return '여기에 ' + w + koParticle(w) + ' 있어요.';
    case 'zh-CN': return '这里有' + w + '。';
    case 'ar-SA': return 'هنا ' + w + '.';
    case 'ht-HT': return 'Men ' + (MASS.includes(en) ? '' : 'yon ') + w + '.';
  }
  return w;
}

// Language names in their own language (shown in Native / Learning pairs).
const endo = ['English', 'Español', 'Español', 'Français', 'Português', 'Italiano', 'Deutsch', '日本語', '한국어', '中文', 'العربية', 'Kreyòl'];

// Readings for non-Latin scripts (offline words). Korean is romanized automatically.
const READ = {
  'ja-JP': `apple|りんご|ringo,cup|カップ|kappu,book|ほん|hon,chair|いす|isu,water|みず|mizu,table|テーブル|tēburu,phone|でんわ|denwa,car|くるま|kuruma,door|ドア|doa,window|まど|mado,banana|バナナ|banana,bottle|ボトル|botoru,shoe|くつ|kutsu,bag|かばん|kaban,key|かぎ|kagi,dog|いぬ|inu,cat|ねこ|neko,bed|ベッド|beddo,computer|パソコン|pasokon,spoon|スプーン|supūn,fork|フォーク|fōku,plate|さら|sara,bread|パン|pan,coffee|コーヒー|kōhī,tree|き|ki,bicycle|じてんしゃ|jitensha,clock|とけい|tokei,umbrella|かさ|kasa,flower|はな|hana,bus|バス|basu`,
  'zh-CN': `apple|píngguǒ,cup|bēizi,book|shū,chair|yǐzi,water|shuǐ,table|zhuōzi,phone|diànhuà,car|qìchē,door|mén,window|chuānghu,banana|xiāngjiāo,bottle|píngzi,shoe|xié,bag|bāo,key|yàoshi,dog|gǒu,cat|māo,bed|chuáng,computer|diànnǎo,spoon|sháozi,fork|chāzi,plate|pánzi,bread|miànbāo,coffee|kāfēi,tree|shù,bicycle|zìxíngchē,clock|shízhōng,umbrella|yǔsǎn,flower|huā,bus|gōngjiāochē`,
  'ar-SA': `apple|tuffāḥa,cup|kūb,book|kitāb,chair|kursī,water|māʾ,table|ṭāwila,phone|hātif,car|sayyāra,door|bāb,window|nāfidha,banana|mawza,bottle|zujāja,shoe|ḥidhāʾ,bag|ḥaqība,key|miftāḥ,dog|kalb,cat|qiṭṭ,bed|sarīr,computer|ḥāsūb,spoon|milʿaqa,fork|shawka,plate|ṭabaq,bread|khubz,coffee|qahwa,tree|shajara,bicycle|darrāja,clock|sāʿa,umbrella|miẓalla,flower|zahra,bus|ḥāfila`,
};
for (const k in READ)
  READ[k] = Object.fromEntries(READ[k].split(',').map((x) => { const p = x.split('|'); return [p[0], p.slice(1).join(' · ')]; }));

function koRoman(w) {
  const I = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const V = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const F = ['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
  return [...w].map((ch) => {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) return ch;
    return I[Math.floor(c / 588)] + V[Math.floor((c % 588) / 28)] + F[c % 28];
  }).join('');
}
// Reading shown next to a learning word: kana · romaji, pinyin, transliteration…
function reading(l, english, word) {
  if (l === 'ko-KR') return koRoman(word || '');
  const r = READ[l]?.[(english || '').toLowerCase()];
  if (!r) return '';
  return l === 'ja-JP' && r.startsWith(word + ' · ') ? r.slice(word.length + 3) : r;
}
