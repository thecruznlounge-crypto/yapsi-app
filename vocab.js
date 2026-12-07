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
