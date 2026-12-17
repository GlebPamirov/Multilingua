/**
 * IMPORTER.JS — Модуль конвертации старых экспортов, скачивания шаблона
 * и пакетного импорта/экспорта таблиц (.xlsx / .csv) в Supabase.
 */

const LANG_META = {
    EGY: { name: 'Древнеегипетский', isGlyph: true },
    ZH:  { name: 'Китайский', isGlyph: true },
    EN:  { name: 'Английский', isGlyph: false },
    AKK: { name: 'Аккадский', isGlyph: true },
    JA:  { name: 'Японский', isGlyph: true },
    HE:  { name: 'Иврит', isGlyph: false },
    SA:  { name: 'Санскрит', isGlyph: true },
    GRC: { name: 'Древнегреческий', isGlyph: false },
    RU:  { name: 'Русский (Термины)', isGlyph: false },
    DE:  { name: 'Немецкий', isGlyph: false },
    LA:  { name: 'Латинский', isGlyph: false },
    FR:  { name: 'Французский', isGlyph: false }
};

// Словарь перевода нерусских глосс из разделов #akkadian, *Wen Yan, #египетский и #Японский
const GLOSS_TO_RU = {
    '心 ?? ??': 'сердце',
    'shame': 'стыд, позор',
    'chrono cross': 'Chrono Cross',
    '母': 'мать',
    '人，男人': 'человек, мужчина',
    'son 儿': 'сын',
    '不是': 'не, не является',
    'bat ??': 'летучая мышь',
    'do not': 'не (запрет)',
    'how should i know?!': 'откуда мне знать?!',
    'sun ☀️': 'солнце',
    'country': 'страна, земля',
    'country, native land, land': 'страна, родина, земля',
    '(weapon)': 'оружие',
    'weapon': 'оружие',
    'day': 'день',
    '(water)': 'вода',
    '(plenty)': 'изобилие, множество',
    'house': 'дом',
    'house, estate, household': 'дом, поместье, хозяйство',
    'lord': 'господин, владыка',
    'lord, master, owner': 'господин, хозяин, владыка',
    'big': 'большой, великий',
    'chariot': 'колесница',
    'city': 'город',
    'city, town': 'город, поселение',
    'to live': 'жить',
    'to live, be alive, be healthy, to get well': 'жить, быть здоровым, выздоравливать',
    'upper': 'верхний',
    'so, thus': 'так, таким образом',
    'goat': 'коза',
    'head': 'голова',
    'head, top, person, principal': 'голова, вершина, глава',
    'sunflower': 'подсолнух',
    '(cup, goblet)': 'чаша, кубок',
    'king': 'царь',
    'king, ruler': 'царь, правитель',
    'queen': 'царица',
    'mighty': 'могучий, сильный',
    'palace, tample': 'дворец, храм',
    '(mu), name, to name': 'имя, называть',
    'male and female': 'мужчина и женщина',
    'scribe': 'писец',
    'god': 'бог',
    'goddess': 'богиня',
    'gods': 'боги',
    'small': 'маленький',
    'man, male': 'мужчина, мужской',
    'male': 'мужской, мужчина',
    'battle, combat': 'битва, сражение',
    'mountain': 'гора',
    'mountain, enemy land': 'гора, чужая страна',
    'magnificent': 'величественный',
    'hero': 'герой',
    'shepherd': 'пастух',
    'people': 'люди, народ',
    'sealed, under seal': 'запечатанный, под печатью',
    'received': 'полученный, принятый',
    'whole, well, safe': 'целый, здоровый, невредимый',
    'alife, healthy, safe': 'живой, здоровый, невредимый',
    'brother': 'брат',
    'ox, bull': 'бык, вол',
    'wild bull': 'дикий бык, тур',
    'young man, youth': 'юноша, молодой человек',
    'life': 'жизнь',
    'life, good health, vigor': 'жизнь, здоровье, жизненная сила',
    'oil, fat': 'масло, жир',
    'beer, intoxicated liquid': 'пиво, хмельной напиток',
    'hostile, inimical, foreign, enemy, foe': 'враждебный, враг, чужеземец',
    'sweet, fine, good': 'сладкий, хороший, добрый',
    'not': 'не, нет',
    'old': 'старый, древний',
    'food': 'еда, пища, хлеб',
    'their table': 'их табличка / стол',
    'cook': 'повар',
    'rebellion': 'мятеж, восстание',
    'struck, smitten': 'поражённый, побитый',
    'seized, captive / a prisoner': 'схваченный, пленник',
    'placed, installed': 'помещённый, установленный',
    'stolen': 'украденный',
    'lost, missing, escaped': 'потерянный, пропавший, сбежавший',
    'in ruins, fallen, collapsed': 'разрушенный, павший',
    'good / goodness, luck, favor': 'хороший, добро, благосклонность',
    'strong': 'сильный, крепкий',
    'sick': 'больной',
    'wide': 'широкий',
    'false, malicious': 'лживый, злобный',
    'malice, false': 'злоба, ложь',
    'great intelligence, understanding': 'великий разум, мудрость',
    'babylon': 'Вавилон',
    'abzû (deep water)': 'Абзу (мировая бездна вод)',
    'hasband / death': 'муж / смерть',
    'fortress': 'крепость',
    'to rule / to extinguished': 'править / гаснуть',
    'against me': 'против меня',
    'judge': 'судья',
    'mine': 'мой',
    'father': 'отец',
    'mother': 'мать',
    'son': 'сын',
    'daughter': 'дочь',
    'wife': 'жена',
    'female slave': 'рабыня',
    'male slave': 'раб',
    'gold': 'золото',
    'silver': 'серебро',
    'and': 'и',
    'army, troops, soldier, worker, gang': 'войско, воин, отряд, работник',
    'river': 'река',
    'strength, power, force, ability, value': 'сила, мощь, способность',
    'eye, spring': 'глаз, источник',
    'base, foundation, bottom, administration': 'основание, фундамент',
    'heart, mind, thought, wish, inside, center': 'сердце, разум, мысль, середина',
    'wool': 'шерсть',
    'tablet, document, letter': 'табличка, документ, письмо',
    'ear, wisdom, understanding': 'ухо, мудрость, понимание',
    'to, for': 'к, для',
    'in, into, among, with': 'в, внутри, среди',
    'from, out of, since': 'из, от, с тех пор как',
    'with': 'с, вместе с',
    'the one of, of': 'тот который, из (род. падеж)',
    'human being, grown man, free man, boss': 'человек, свободный гражданин',
    'hand, care, charge, responsibility': 'рука, забота, ответственность',
    'thief': 'вор',
    'on, upon, over, above, towards, against, beyond, more than': 'на, над, поверх, против, сверх',
    'from the person': 'из руки / от человека',
    'finished, complete, entire, full': 'завершённый, полный, целый',
    'finish': 'завершать, заканчивать',
    'governor': 'наместник, правитель',
    'myrtle': 'мирт',
    'det. deites': 'детерминатив божеств',
    'det. wood objects': 'детерминатив деревянных предметов',
    'det. plant name': 'детерминатив растений',
    'det. plant, grass': 'детерминатив трав и растений',
    'det. city names / place, netherworld': 'детерминатив городов и мест / подземный мир',
    'to become good, better, improve': 'становиться хорошим, улучшаться',
    'to become strong': 'становиться сильным, крепнуть',
    'to disapear, get lost, to escape': 'исчезать, теряться, сбегать',
    'to arrive, to conquer': 'прибывать, достигать, завоёвывать',
    'to strike, to kill': 'ударять, поражать, убивать',
    'to fall (down), to arrive, to happen, to attack': 'падать, случаться, нападать',
    'to become sick, fall ill, to become difficult, troublesome': 'болеть, заболевать, быть трудным',
    'to become wide, broad': 'расширяться, становиться широким',
    'to seize, arrest, capture': 'хватать, захватывать, брать в плен',
    'to place, set, put, install': 'помещать, ставить, устанавливать',
    'to steal': 'красть, воровать',
    'to bring to an end, to finish,': 'доводить до конца, завершать',
    'to seal, to place under seal': 'запечатывать, ставить печать',
    'to accept, receive, meet, confront': 'принимать, получать, встречать',
    'to become whole, well, safe; to succeed': 'быть целым и невредимым, преуспевать',
    'to give, deliver, transfer': 'давать, передавать, вручать',
    '(who) placed': '(который) поместил',
    'acc. great': 'великого (вин. п.)',
    'pl. built': 'построенные (мн. ч.)',
    // Вэньянь (Classical Chinese)
    'mencius': 'Мэн-цзы',
    'to say': 'говорить, сказать',
    'humaneness': 'гуманность, человеколюбие (жэнь)',
    'right; righteousness;': 'справедливость, долг (и)',
    'road': 'дорога, путь',
    'to put aside': 'откладывать, оставлять',
    'its, his, her = it, he, she': 'его, её, их; этот',
    'and = links two verb phrases.': 'и, а, но (союз между глаголами)',
    'to proceed from': 'исходить из, следовать из',
    'to let loose': 'отпускать, давать волю',
    'to search; to beg': 'искать, просить, стремиться',
    'to lament': 'скорбеть, оплакивать',
    'chicken': 'курица, птица',
    'hound': 'пёс, собака',
    'domesticated animals': 'домашняя живность (куры и собаки)',
    'if...then…': 'если... то; правило, закон',
    'to study; to learn': 'учиться, изучать',
    'to ask': 'спрашивать',
    'learning (learned wisdom)': 'учёность, знание, наука',
    'noun particle': 'атрибутивная частица; его/её; идти',
    'a path; the way; an art; a tradition of knowledge or behavior': 'путь, Дао, учение, искусство',
    'to lack [the antonym of 有]': 'не иметь, отсутствие, нет',
    'other': 'другой, иной, он',
    'to be finished': 'завершаться; уже',
    'and that’s all': 'и только, и всё тут',
    'livestock (cow + horse)': 'скот (коровы и кони)',
    'landscape (mountain + water)': 'пейзаж, горы и воды',
    'warfare (spear + halberd)': 'война, оружие (щит и копьё)',
    'size': 'размер, величина',
    'movements (come + go)': 'движение, приход и уход, общение',
    'wisdom': 'мудрость, разум',
    'heaven; divine, natural': 'Небо, небесный, природа',
    'rank': 'титул знатности, ранг, кубок',
    'loyal; loyalty': 'верность, преданность',
    'trust': 'доверие, искренность, верить',
    'joy; to take joy in / music': 'радость, радоваться / музыка',
    'good / to be good at': 'добрый, хороший / быть искусным в',
    'to be tired': 'уставать, утомляться',
    'this, these': 'этот, эти',
    'a patrician title "duke"': 'князь, гун (титул); общественный',
    'man; husband': 'муж, мужчина; частица',
    'antiquity; of old; ancient': 'древность, древний, старина',
    'to cultivate': 'совершенствовать, возделывать, чинить',
    'to follow': 'следовать за, из',
    'the present day; now, nowadays': 'ныне, сейчас, современность',
    'in order to, on account of, by means of; (v) to take': 'посредством, с помощью, чтобы',
    'to control, to seek and get + the waist / to want': 'нуждаться, хотеть, важный / поясница',
    '[having] already': 'уже, после того как',
    'extreme, utmost; extremely': 'крайний, весьма, чрезвычайно',
    'in the end; to end': 'конец, завершаться, в итоге',
    'also, surely, indeed': 'также, тоже, поистине',
    'certainly, necessarily, must': 'непременно, обязательно, должно',
    'i (subject position)': 'я, мы',
    'to hear': 'слышать, внимать',
    'to speak, to say; word, phrase, saying, teaching': 'говорить, речь, слово, изречение',
    'to desire, to wish': 'желать, хотеть, стремление',
    'to stand beside, to cleave to / to compare': 'сравнивать / становиться рядом',
    'also, again': 'снова, опять, также',
    'new': 'новый',
    'sage(ly)': 'совершенномудрый, святой',
    'to obtain, to be able to': 'получать, обретать, мочь',
    'to employ, to use;': 'использовать, применять',
    'body, self, oneself': 'тело, личность, сам',
    'a ruler': 'государь, правитель, благородный муж',
    'a preface; to put in order': 'предисловие, порядок, упорядочивать',
    'mixed': 'смешанный, пёстрый, разный',
    'chapter in a text': 'глава, раздел текста',
    'together with, and': 'вместе с, и, давать',
    '“knight” or “scholar”': 'учёный муж, служилый (ши), воин',
    'few; widow': 'малочисленный, редкий; вдова',
    'how, why?': 'что, как, почему?',
    'to be like, resemble, to perform, to manage': 'быть подобным, как, если',
    'a flock, "many"': 'стая, группа, множество',
    'in turn, next': 'следующий, черёд, порядок',
    '(v) to reach to; (adj) utmost': 'достигать, доходить до; предел',
    'mildly honorific "you, sir"': 'учитель, муж, вы; сын',
    '(question phrase) why; for what reason?': 'почему, по какой причине, чем?',
    'in response; to stand facing': 'отвечать, напротив, верный',
    'to attack in war': 'идти походом, карать, рубить',
    'elder, eldest': 'старший, расти / длинный',
    'on account of this, therefore; by means of this, thereby': 'поэтому, тем самым, посредством этого',
    'angry': 'гнев, сердиться',
    'to get up, to start up': 'вставать, подниматься, начинать',
    'straight, straightforward': 'прямой, честный, прямо',
    'this; indeed;  to be true': 'это, правдивый, быть верным',
    'again': 'снова, возвращаться, восстанавливать',
    'to summon': 'призывать, созывать',
    'to bow': 'кланяться, совершать поклон',
    'to be, to do, to act as': 'делать, быть, являться, ради',
    'bad, evil / to hate': 'зло, дурной / ненавидеть',
    'only; question marker': 'только, лишь; частица согласия',
    'to retire (from a place), to retreat': 'отступать, удаляться',
    'someone; perhaps': 'некто, кто-то, возможно',
    'speech, saying, words': 'речь, слова, беседовать',
    'to see; to receive in audience': 'видеть, являться на приём',
    'yao, the name of a legendary sage ruler': 'Яо (легендарный мудрый государь)',
    'shun,  the name of a legendary sage ruler': 'Шунь (легендарный мудрый государь)',
    'yao and shun = the highest sages': 'Яо и Шунь (совершенномудрые правители)',
    'affixed to the close of an equational sentence': 'конечная частица именного сказуемого (я)',
    'terminates verbal sentences': 'конечная частица завершения действия (и)',
    '(particle) a nominalizing particle;': 'субстантивирующая частица «тот, кто...» (чжэ)',
    '(particle) reinforce negative sentiments; creates rhetorical questions': 'восклицательная / вопросительная частица (цзай)'
};

let parsedImportRows = [];

function detectSectionLang(headerText) {
    const h = headerText.toLowerCase();
    if (h.includes('египет')) return 'EGY';
    if (h.includes('китай')) return 'ZH';
    if (h.includes('английск') || h.includes('disenchantment')) return 'EN';
    if (h.includes('akkadian') || h.includes('аккад')) return 'AKK';
    if (h.includes('япон') || h.includes('日本語')) return 'JA';
    if (h.includes('hebrew') || h.includes('иврит')) return 'HE';
    if (h.includes('samsktam') || h.includes('санскрит')) return 'SA';
    if (h.includes('древнегреч')) return 'GRC';
    if (h.includes('термин')) return 'RU';
    if (h.includes('deutsch') || h.includes('немец')) return 'DE';
    if (h.includes('latina') || h.includes('латин')) return 'LA';
    if (h.includes('француз')) return 'FR';
    return 'EN';
}

function hasCyrillic(s) {
    return /[а-яА-ЯёЁ]/.test(String(s || ''));
}

/**
 * Интеллектуальный парсер как сырого экспорта (База слов.xlsx), так и уже готового шаблона
 */
function parseSpreadsheetMatrix(matrix) {
    if (!matrix || matrix.length === 0) return [];

    // Проверка: если первая строка — уже наш систематизированный шаблон
    const firstRow = matrix[0].map(c => String(c || '').trim().toLowerCase());
    if (firstRow.includes('слово') && (firstRow.includes('язык') || firstRow.includes('код языка'))) {
        const colIdx = {
            lang: firstRow.findIndex(x => x === 'язык' || x === 'код языка'),
            word: firstRow.findIndex(x => x === 'слово'),
            transc: firstRow.findIndex(x => x.startsWith('транскрипц')),
            trans: firstRow.findIndex(x => x.startsWith('перевод')),
            ex: firstRow.findIndex(x => x.startsWith('пример')),
            folder: firstRow.findIndex(x => x.startsWith('папка')),
            comm: firstRow.findIndex(x => x.includes('комментар') || x.includes('ассоциац'))
        };

        return matrix.slice(1).map(r => {
            const langId = String(r[colIdx.lang] || 'EN').trim().toUpperCase();
            const word = String(r[colIdx.word] || '').trim();
            if (!word) return null;
            const meta = LANG_META[langId] || { name: langId, isGlyph: false };
            const broken = /\?\?/.test(word);
            return {
                lang_id: langId,
                lang_name: meta.name,
                is_glyph: meta.isGlyph,
                word,
                transcription: colIdx.transc >= 0 ? String(r[colIdx.transc] || '').trim() : '',
                translation: colIdx.trans >= 0 ? String(r[colIdx.trans] || '').trim() : '',
                example: colIdx.ex >= 0 ? String(r[colIdx.ex] || '').trim() : '',
                folder: (colIdx.folder >= 0 ? String(r[colIdx.folder] || '').trim() : '') || 'Общая',
                comment: colIdx.comm >= 0 ? String(r[colIdx.comm] || '').trim() : '',
                font_status: broken ? 'Требует правки (????)' : 'OK'
            };
        }).filter(Boolean);
    }

    // Парсинг сырого иерархического экспорта (База слов.xlsx)
    let curLang = 'EGY';
    let curFolder = 'Общая';
    const out = [];

    for (let i = 0; i < matrix.length; i++) {
        const r = matrix[i] || [];
        const c0 = String(r[0] ?? '').trim();
        const c1 = String(r[1] ?? '').trim();
        const c2 = String(r[2] ?? '').trim();
        const c3 = String(r[3] ?? '').trim();
        const c4 = String(r[4] ?? '').trim();
        const c5 = String(r[5] ?? '').trim();

        if (!c0 && !c3) continue;

        // Заголовок языка (#...)
        if (c0.startsWith('#') && c3.startsWith('#')) {
            curLang = detectSectionLang(`${c0} ${c3}`);
            curFolder = curLang === 'EN' && c0.toLowerCase().includes('disenchantment')
                ? 'Disenchantment Season 1'
                : 'Общая';
            continue;
        }

        // Заголовок папки (*... или **...) — строго если оба столбца начинаются со звездочки
        if (c0.startsWith('*') && c3.startsWith('*')) {
            curFolder = c3.replace(/^\*+/, '').trim() || c0.replace(/^\*+/, '').trim() || 'Общая';
            continue;
        }

        let word = '';
        let translation = '';
        let transcription = '';
        let example = '';
        let commentParts = [];

        // 1. Определяем направление пары (Оригинал <-> Перевод)
        if (curLang === 'RU') {
            // В разделе #Термины: термин в c3, толкование в c0
            word = c3 || c0;
            translation = c0;
            if (c4) commentParts.push(c4);
            if (c5) example = c5;
        } else if (curLang === 'SA') {
            // В санскрите: слово в c0, русский перевод в c3
            word = c0;
            translation = c3;
        } else if ((curLang === 'EGY' || curLang === 'EN') && hasCyrillic(c3) && !hasCyrillic(c0)) {
            // Перевернутые карточки египетского (Гардинер 1-3, ВК) и первые 9 карточек английского
            word = c0;
            translation = c3;
            if (c4) transcription = c4;
            if (c5) example = c5;
        } else {
            // Стандартное расположение в экспорте: c0 = перевод/глосса, c3 = слово/глиф
            word = c3;
            translation = c0;
        }

        // 2. Разбор дополнительных столбцов (c1, c2, c4, c5) для остальных языков
        if (curLang !== 'RU' && !(hasCyrillic(c3) && !hasCyrillic(c0) && (curLang === 'EGY' || curLang === 'EN'))) {
            if (c1 && !transcription) transcription = c1; // Строка 301 (lóu)
            if (c2 && !example) example = c2;             // Строка 301 (茶楼)

            if (curLang === 'EN') {
                if (c4) {
                    if (c4.startsWith('=') || c4.startsWith('from ') || c4.includes('?')) {
                        commentParts.push(c4);
                    } else if (c4.split(/\s+/).length >= 3 && !hasCyrillic(c4)) {
                        example = c4;
                        if (c5) commentParts.push(c5);
                    } else {
                        transcription = c4;
                    }
                }
                if (c5 && !example) {
                    if (c5.startsWith('=')) commentParts.push(c5);
                    else example = c5;
                } else if (c5 && example && example !== c5) {
                    commentParts.push(c5);
                }
            } else if (curLang === 'JA') {
                if (c4) {
                    // Отделяем японское чтение (кана/ромадзи) от русской мнемоники
                    const cyrMatch = c4.match(/[а-яА-ЯёЁ].*$/);
                    if (cyrMatch && cyrMatch.index > 0) {
                        transcription = c4.slice(0, cyrMatch.index).trim();
                        commentParts.push(c4.slice(cyrMatch.index).trim());
                    } else if (hasCyrillic(c4)) {
                        commentParts.push(c4);
                    } else {
                        transcription = c4;
                    }
                }
                if (c5) {
                    if (hasCyrillic(c5) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(c5)) {
                        commentParts.push(c5);
                    } else {
                        example = c5;
                    }
                }
            } else if (curLang === 'AKK') {
                if (c4) {
                    if (hasCyrillic(c4) && !/[a-zA-Zšṣṭḫāēīū]/.test(c4)) {
                        commentParts.push(c4);
                    } else if (c4.startsWith('ep ') || c4 === '(Sumerian)') {
                        commentParts.push(c4);
                    } else {
                        transcription = c4;
                    }
                }
                if (c5) {
                    if (hasCyrillic(c5) && !/[a-zA-Zšṣṭḫāēīū]/.test(c5)) {
                        commentParts.push(c5);
                    } else {
                        example = c5;
                    }
                }
            } else if (curLang === 'GRC') {
                if (c4) commentParts.push(c4);
                if (c5) commentParts.push(c5);
            } else {
                // ZH, EGY, HE, DE, LA, FR
                if (c4) transcription = c4;
                if (c5 && c5 !== '????') example = c5;
            }
        }

        // 3. Перевод английских / иероглифических глосс на русский язык для связывания концептов
        if (translation && !hasCyrillic(translation)) {
            const normKey = translation.trim().toLowerCase().replace(/\s+/g, ' ');
            const ruMapped = GLOSS_TO_RU[normKey] || GLOSS_TO_RU[translation.trim()];
            if (ruMapped) {
                if (ruMapped.toLowerCase() !== normKey) {
                    commentParts.push(`Orig: ${translation}`);
                }
                translation = ruMapped;
            }
        }

        const meta = LANG_META[curLang] || { name: curLang, isGlyph: false };
        const hasBrokenGlyphs = /\?\?/.test(word) || /\?\?/.test(c0);

        out.push({
            lang_id: curLang,
            lang_name: meta.name,
            is_glyph: meta.isGlyph,
            word,
            transcription,
            translation,
            example,
            folder: curFolder || 'Общая',
            comment: commentParts.join(' | '),
            font_status: hasBrokenGlyphs ? 'Требует правки (????)' : 'OK'
        });
    }

    return out;
}

/**
 * Скачивание массива карточек в виде чистого Excel-шаблона (.xlsx)
 */
function downloadRowsAsExcel(rows, filename = 'Multilingua_Систематизированная_база.xlsx') {
    if (!window.XLSX) {
        window.UI.toast('Библиотека SheetJS (XLSX) ещё не загружена', 'error');
        return;
    }

    const sheetData = [
        ['Язык', 'Название языка', 'Слово', 'Транскрипция', 'Перевод', 'Пример', 'Папка', 'Комментарий', 'Статус шрифта'],
        ...rows.map(r => [
            r.lang_id,
            r.lang_name,
            r.word,
            r.transcription || '',
            r.translation || '',
            r.example || '',
            r.folder || 'Общая',
            r.comment || '',
            r.font_status || (/\?\?/.test(r.word) ? 'Требует правки (????)' : 'OK')
        ])
    ];

    const ws = window.XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [
        { wch: 8 }, { wch: 20 }, { wch: 26 }, { wch: 24 },
        { wch: 36 }, { wch: 38 }, { wch: 22 }, { wch: 34 }, { wch: 22 }
    ];

    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, 'Импорт_БД');
    window.XLSX.writeFile(wb, filename);
}

/**
 * Выгрузка текущей базы из приложения обратно в шаблон Excel
 */
function exportCurrentDatabaseToExcel() {
    const words = window.APP_STATE?.words || [];
    const idx = window.APP_STATE?.indexes;

    const rows = words.map(w => {
        const lang = idx?.langMap.get(w.lang_id);
        const exList = idx?.examplesByConcept.get(w.concept_id) || [];
        const firstEx = exList.find(e => e.lang_id === w.lang_id) || exList[0];
        return {
            lang_id: w.lang_id,
            lang_name: lang ? lang.name : w.lang_id,
            word: w.word,
            transcription: w.transcription || '',
            translation: w.translation || '',
            example: firstEx ? firstEx.example_text : '',
            folder: w.folder || 'Общая',
            comment: [w.association, w.comment].filter(Boolean).join(' | '),
            font_status: /\?\?/.test(w.word) ? 'Требует правки (????)' : 'OK'
        };
    });

    downloadRowsAsExcel(rows, `Multilingua_Экспорт_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

/**
 * Модальное окно Импорта / Конвертации / Экспорта таблиц
 */
function openTableImportExportModal() {
    const esc = window.Utils.escapeHTML;
    parsedImportRows = [];

    window.UI.showModal({
        title: '📊 Импорт и экспорт таблиц (.xlsx / .csv)',
        maxWidth: '620px',
        bodyHTML: `
            <div style="display:flex; flex-direction:column; gap:12px;">
                <div style="background:var(--surface-subtle); border:1px solid var(--border-color); border-radius:10px; padding:12px;">
                    <div style="font-size:0.84rem; font-weight:700; margin-bottom:6px;">1. Загрузите «База слов.xlsx» или готовый шаблон:</div>
                    <input type="file" id="excel-file-input" accept=".xlsx,.xls,.csv" style="font-size:0.84rem; width:100%;">
                    <div style="font-size:0.76rem; color:var(--text-muted); margin-top:6px;">
                        Поддерживается как ваш исходный файл экспорта из старого приложения (авто-определение 12 языков и выравнивание колонок), так и чистый шаблон.
                    </div>
                </div>

                <div id="import-preview-panel" class="hidden" style="border:1px solid var(--border-color); border-radius:10px; padding:12px;">
                    <div id="import-stats-summary" style="font-size:0.84rem; font-weight:700; margin-bottom:8px;"></div>
                    <div id="import-sample-list" style="max-height:180px; overflow-y:auto; font-size:0.78rem; border:1px solid var(--border-color); border-radius:8px; margin-bottom:10px;"></div>

                    <label style="display:flex; align-items:center; gap:6px; font-size:0.8rem; margin-bottom:10px; cursor:pointer;">
                        <input type="checkbox" id="skip-broken-glyphs-chk">
                        Пропустить карточки со сломанным шрифтом (<code>????</code>), чтобы загрузить их после ручной правки
                    </label>

                    <div id="import-progress-bar-wrap" class="hidden" style="margin-bottom:10px;">
                        <div style="font-size:0.76rem; font-weight:700; margin-bottom:4px;" id="import-progress-label">Загрузка...</div>
                        <div class="progress-bar-container"><div id="import-progress-fill" class="progress-bar-fill" style="width:0%"></div></div>
                    </div>

                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                        <button type="button" id="download-converted-xlsx-btn" class="btn-secondary" style="flex:1;">
                            💾 Скачать систематизированный .xlsx
                        </button>
                        <button type="button" id="run-supabase-import-btn" class="btn-primary" style="flex:1;">
                            🚀 Загрузить в БД приложения
                        </button>
                    </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border-color);">
                    <button type="button" id="download-empty-template-btn" class="back-link-btn" style="font-size:0.8rem;">📄 Скачать пустой шаблон</button>
                    <button type="button" id="export-current-db-btn" class="btn-secondary" style="font-size:0.8rem;">📥 Выгрузить текущую БД в .xlsx</button>
                </div>
            </div>
        `,
        onMount: (bodyEl, close) => {
            const fileInp = bodyEl.querySelector('#excel-file-input');
            const previewPanel = bodyEl.querySelector('#import-preview-panel');
            const statsEl = bodyEl.querySelector('#import-stats-summary');
            const sampleEl = bodyEl.querySelector('#import-sample-list');

            fileInp.onchange = async (e) => {
                const file = e.target.files?.[0];
                if (!file || !window.XLSX) return;

                const buf = await file.arrayBuffer();
                const wb = window.XLSX.read(buf, { type: 'array' });
                const firstSheet = wb.Sheets[wb.SheetNames[0]];
                const matrix = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });

                parsedImportRows = parseSpreadsheetMatrix(matrix);
                const brokenCount = parsedImportRows.filter(r => r.font_status !== 'OK').length;
                const langsSet = new Set(parsedImportRows.map(r => r.lang_id));

                statsEl.innerHTML = `Распознано карточек: <b>${parsedImportRows.length}</b> • Языков: <b>${langsSet.size}</b> • С пометкой <code>????</code>: <b>${brokenCount}</b>`;

                sampleEl.innerHTML = parsedImportRows.slice(0, 25).map(r => `
                    <div style="padding:5px 8px; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between; gap:8px;">
                        <span><b>[${esc(r.lang_id)}]</b> ${esc(r.word)} ${r.transcription ? `<small style="color:var(--text-muted);">[${esc(r.transcription)}]</small>` : ''}</span>
                        <span style="color:var(--primary-color); text-align:right;">${esc(r.translation)}</span>
                    </div>
                `).join('');

                previewPanel.classList.remove('hidden');
            };

            bodyEl.querySelector('#download-converted-xlsx-btn').onclick = () => {
                if (parsedImportRows.length > 0) {
                    downloadRowsAsExcel(parsedImportRows, 'Multilingua_Систематизированная_база.xlsx');
                }
            };

            bodyEl.querySelector('#download-empty-template-btn').onclick = () => {
                downloadRowsAsExcel([
                    { lang_id: 'LA', lang_name: 'Латинский', word: 'aqua', transcription: 'ˈa.kʷa', translation: 'вода', example: 'Aqua vitae', folder: 'Природа', comment: '', font_status: 'OK' },
                    { lang_id: 'ZH', lang_name: 'Китайский', word: '水', transcription: 'shuǐ', translation: 'вода', example: '喝水', folder: 'Природа', comment: '', font_status: 'OK' }
                ], 'Multilingua_Шаблон_импорта.xlsx');
            };

            bodyEl.querySelector('#export-current-db-btn').onclick = () => exportCurrentDatabaseToExcel();

            bodyEl.querySelector('#run-supabase-import-btn').onclick = async () => {
                const skipBroken = bodyEl.querySelector('#skip-broken-glyphs-chk').checked;
                const rowsToUpload = skipBroken
                    ? parsedImportRows.filter(r => r.font_status === 'OK')
                    : parsedImportRows;

                if (rowsToUpload.length === 0) {
                    window.UI.toast('Нет строк для импорта', 'error');
                    return;
                }

                const btn = bodyEl.querySelector('#run-supabase-import-btn');
                const progWrap = bodyEl.querySelector('#import-progress-bar-wrap');
                const progFill = bodyEl.querySelector('#import-progress-fill');
                const progLbl = bodyEl.querySelector('#import-progress-label');

                btn.disabled = true;
                progWrap.classList.remove('hidden');

                const batchSize = 200;
                let totalImported = 0;
                let totalLinked = 0;

                try {
                    for (let i = 0; i < rowsToUpload.length; i += batchSize) {
                        const chunk = rowsToUpload.slice(i, i + batchSize);
                        const { data, error } = await window.supabaseClient.rpc('bulk_import_words', {
                            p_rows: chunk
                        });
                        if (error) throw error;

                        totalImported += data?.imported || chunk.length;
                        totalLinked += data?.linked_to_existing || 0;

                        const pct = Math.round(((i + chunk.length) / rowsToUpload.length) * 100);
                        progFill.style.width = `${pct}%`;
                        progLbl.textContent = `Импортировано ${totalImported} из ${rowsToUpload.length} (${pct}%)...`;
                    }

                    window.UI.toast(`Готово! Загружено: ${totalImported}, связано в облака: ${totalLinked}`, 'success', 4000);
                    close();
                    await window.syncWithSupabase(false);
                } catch (err) {
                    console.error('[importer.js] Ошибка пакетного импорта:', err);
                    window.UI.toast(`Ошибка импорта: ${err.message}. Проверьте, выполнен ли SQL-скрипт bulk_import_words.`, 'error', 4500);
                    btn.disabled = false;
                }
            };
        }
    });
}

window.openTableImportExportModal = openTableImportExportModal;