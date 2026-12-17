(function() {
'use strict';

/**
 * =============================================================================
 * 1. ДРЕВНЕГРЕЧЕСКАЯ ПОЛИТОНИЧЕСКАЯ ДИАКРИТИКА ПО ЭТАЖАМ ЧАСТОТНОСТИ
 * =============================================================================
 */
const GREEK_TIERED_LOWER = {
    a: [
        ['ᾳ', 'ᾴ', 'ᾲ', 'ᾷ', 'ᾀ', 'ᾄ', 'ᾂ', 'ᾆ', 'ᾁ', 'ᾅ', 'ᾃ', 'ᾇ', 'ᾱ', 'ᾰ'],
        ['ἄ', 'ἂ', 'ἆ', 'ἅ', 'ἃ', 'ἇ'],
        ['ά', 'ὰ', 'ᾶ'],
        ['α', 'ἀ', 'ἁ']
    ],
    e: [
        ['ἔ', 'ἒ', 'ἕ', 'ἓ'],
        ['έ', 'ὲ'],
        ['ε', 'ἐ', 'ἑ']
    ],
    h: [
        ['ῃ', 'ῄ', 'ῂ', 'ῇ', 'ᾐ', 'ᾔ', 'ᾒ', 'ᾖ', 'ᾑ', 'ᾕ', 'ᾓ', 'ᾗ'],
        ['ἤ', 'ἢ', 'ἦ', 'ἥ', 'ἣ', 'ἧ'],
        ['ή', 'ὴ', 'ῆ'],
        ['η', 'ἠ', 'ἡ']
    ],
    i: [
        ['ϊ', 'ΐ', 'ῒ', 'ῗ', 'ῑ', 'ῐ'],
        ['ἴ', 'ἲ', 'ἶ', 'ἵ', 'ἳ', 'ἷ'],
        ['ί', 'ὶ', 'ῖ'],
        ['ι', 'ἰ', 'ἱ']
    ],
    o: [
        ['ὄ', 'ὂ', 'ὅ', 'ὃ'],
        ['ό', 'ὸ'],
        ['ο', 'ὀ', 'ὁ']
    ],
    u: [
        ['ϋ', 'ΰ', 'ῢ', 'ῧ', 'ῡ', 'ῠ'],
        ['ὔ', 'ὒ', 'ὖ', 'ὕ', 'ὓ', 'ὗ'],
        ['ύ', 'ὺ', 'ῦ'],
        ['υ', 'ὐ', 'ὑ']
    ],
    w: [
        ['ῳ', 'ῴ', 'ῲ', 'ῷ', 'ᾠ', 'ᾤ', 'ᾢ', 'ᾦ', 'ᾡ', 'ᾥ', 'ᾣ', 'ᾧ'],
        ['ὤ', 'ὢ', 'ὦ', 'ὥ', 'ὣ', 'ὧ'],
        ['ώ', 'ὼ', 'ῶ'],
        ['ω', 'ὠ', 'ὡ']
    ],
    r: [
        ['ρ', 'ῤ', 'ῥ']
    ]
};

const GREEK_TIERED_UPPER = {
    a: [
        ['ᾼ', 'ᾈ', 'ᾌ', 'ᾊ', 'ᾎ', 'ᾉ', 'ᾍ', 'ᾋ', 'ᾏ', 'Ᾱ', 'Ᾰ'],
        ['Ἄ', 'Ἂ', 'Ἆ', 'Ἅ', 'Ἃ', 'Ἇ'],
        ['Ά', 'Ὰ'],
        ['Α', 'Ἀ', 'Ἁ']
    ],
    e: [
        ['Ἔ', 'Ἒ', 'Ἕ', 'Ἓ'],
        ['Έ', 'Ὲ'],
        ['Ε', 'Ἐ', 'Ἑ']
    ],
    h: [
        ['ῌ', 'ᾘ', 'ᾜ', 'ᾚ', 'ᾞ', 'ᾙ', 'ᾝ', 'ᾛ', 'ᾟ'],
        ['Ἤ', 'Ἢ', 'Ἦ', 'Ἥ', 'Ἣ', 'Ἧ'],
        ['Ή', 'Ὴ'],
        ['Η', 'Ἠ', 'Ἡ']
    ],
    i: [
        ['Ϊ', 'Ῑ', 'Ῐ'],
        ['Ἴ', 'Ἲ', 'Ἶ', 'Ἱ', 'Ἵ', 'Ἳ', 'Ἷ'],
        ['Ί', 'Ὶ'],
        ['Ι', 'Ἰ', 'Ἱ']
    ],
    o: [
        ['Ὄ', 'Ὂ', 'Ὅ', 'Ὣ'],
        ['Ό', 'Ὸ'],
        ['Ο', 'Ὀ', 'Ὁ']
    ],
    u: [
        ['Ϋ', 'Ῑ', 'Ῠ'],
        ['Ὕ', 'Ὓ', 'Ὗ'],
        ['Ύ', 'Ὺ'],
        ['Υ', 'Ὑ']
    ],
    w: [
        ['ῼ', 'ᾨ', 'ᾬ', 'ᾪ', 'ᾮ', 'ᾩ', 'ᾭ', 'ᾫ', 'ᾯ'],
        ['Ὤ', 'Ὢ', 'Ὦ', 'Ὡ', 'Ὥ', 'Ὣ', 'Ὧ'],
        ['Ώ', 'Ὼ'],
        ['Ω', 'Ὠ', 'Ὡ']
    ],
    r: [
        ['Ρ', 'Ῥ']
    ]
};

/**
 * =============================================================================
 * 2. КОНФИГУРАЦИЯ ВСЕХ 10 ЯЗЫКОВ (СОХРАНЕНЫ ВАШИ НАЗВАНИЯ И ДОБАВЛЕНИЯ ДЕВАНАГАРИ)
 * =============================================================================
 */
const LANG_ORDER = ['ZH', 'JA', 'AKK', 'EGY', 'HE', 'AR', 'SA', 'GRC', 'LAT', 'CYR'];

const LANGUAGES = {
    ZH: {
        code: 'ZH',
        label: 'Китайский',
        badge: '漢',
        spaceLabel: '中文',
        mode: 'ime',
        rtl: false,
        punctBtn: '。、',
        punctuation: ['。', '、', '，', '！', '？', '：', '；', '「', '」', '『', '』', '《', '》', '（', '）', '·', '—', '…'],
        fonts: [
            { name: 'Noto Sans SC (Современный Хэй)', css: "'Noto Sans SC', sans-serif" },
            { name: 'Noto Serif SC (Книжный Сунти)', css: "'Noto Serif SC', serif" },
            { name: 'Noto Serif TC (Классика / Вэньянь)', css: "'Noto Serif TC', serif" },
            { name: 'Jīnwén / 古篆 (Бронза Цзиньвэнь)', css: "'JinwenSealWeb', 'Noto Serif TC', serif" },
            { name: 'Ma Shan Zheng (Каллиграфия Кайшу)', css: "'Ma Shan Zheng', cursive" },
            { name: 'Zhi Mang Xing (Скоропись Синшу)', css: "'Zhi Mang Xing', cursive" },
            { name: 'Liu Jian Mao Cao (Травяное Цаошу)', css: "'Liu Jian Mao Cao', cursive" }
        ],
        diacritics: {
            a: ['ā', 'á', 'ǎ', 'à'],
            e: ['ē', 'é', 'ě', 'è', 'ê'],
            i: ['ī', 'í', 'ǐ', 'ì'],
            o: ['ō', 'ó', 'ǒ', 'ò'],
            u: ['ū', 'ú', 'ǔ', 'ù', 'ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
            v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
            n: ['ń', 'ň', 'ǹ']
        }
    },

    JA: {
        code: 'JA',
        label: 'Японский',
        badge: 'あ',
        spaceLabel: '日本語',
        mode: 'ja_live_kana', // По умолчанию живой ввод хираганой/катаканой + кандзи по выбору из строки!
        rtl: false,
        punctBtn: '。、',
        punctuation: ['。', '、', '・', '！', '？', '「', '」', '『', '』', '（', '）', '〜', 'ー', '々', '〆', '…'],
        fonts: [
            { name: 'Noto Sans JP (Готический)', css: "'Noto Sans JP', sans-serif" },
            { name: 'Noto Serif JP (Литературный Минтё)', css: "'Noto Serif JP', serif" },
            { name: 'Klee One (Рукописный Кёкасё)', css: "'Klee One', cursive" }
        ],
        diacritics: {
            a: ['ā'], i: ['ī'], u: ['ū'], e: ['ē'], o: ['ō']
        }
    },

    AKK: {
        code: 'AKK',
        label: 'Клинопись',
        badge: '𒀭',
        spaceLabel: '𒀭 Клинопись',
        mode: 'ime',
        rtl: false,
        punctBtn: '𒑱',
        punctuation: ['𒑰', '𒑱', '𒑲', '𒑳', '𒑴', '·', '[', ']', '⸢', '⸣', '?', '!'],
        fonts: [
            { name: 'Noto Sans Cuneiform (Универсальный)', css: "'Noto Sans Cuneiform', sans-serif" },
            { name: 'Segoe UI Historic (Системный)', css: "'Segoe UI Historic', 'Noto Sans Cuneiform', sans-serif" },
            { name: 'Assurbanipal / Santakku (Академ.)', css: "'AssurbanipalWeb', 'Noto Sans Cuneiform', serif" }
        ],
        diacritics: {
            a: ['ā', 'â', 'á', 'à'], e: ['ē', 'ê', 'é', 'è'], i: ['ī', 'î', 'í', 'ì'], u: ['ū', 'û', 'ú', 'ù'],
            s: ['š', 'ṣ', 'ś'], t: ['ṭ'], h: ['ḫ', 'ḥ'], g: ['ĝ', 'ḡ'], '2': ['₂'], '3': ['₃'], '4': ['₄']
        }
    },

    EGY: {
        code: 'EGY',
        label: 'Древнеегипетский',
        badge: '𓂀',
        spaceLabel: '𓊹𓌃 Египетский',
        mode: 'ime',
        rtl: false,
        punctBtn: '𓍹𓍺',
        punctuation: ['𓍹', '𓍺', '𓏤', '𓏥', '𓏪', '·', '[', ']', '⸢', '⸣'],
        fonts: [
            { name: 'Noto Sans Egyptian Hieroglyphs', css: "'Noto Sans Egyptian Hieroglyphs', sans-serif" },
            { name: 'NewGardiner (Классический)', css: "'NewGardiner', 'Noto Sans Egyptian Hieroglyphs', serif" },
            { name: 'Segoe UI Historic (Системный)', css: "'Segoe UI Historic', 'Noto Sans Egyptian Hieroglyphs', sans-serif" }
        ],
        diacritics: {
            a: ['ꜣ', 'ꜥ', 'ả'], h: ['ḥ', 'ḫ', 'ẖ'], s: ['š', 'ś'], t: ['ṯ'], d: ['ḏ'], i: ['j', 'ỉ'], j: ['ỉ', 'y']
        }
    },

    HE: {
        code: 'HE',
        label: 'Иврит',
        badge: 'א',
        spaceLabel: 'עברית',
        mode: 'ime',
        rtl: true,
        punctBtn: '׃״',
        punctuation: ['׃', '־', '״', '׳', '׀', ',', '.', '?', '!', ':', ';', '(', ')'],
        fonts: [
            { name: 'Noto Serif Hebrew (Книжный)', css: "'Noto Serif Hebrew', serif" },
            { name: 'Frank Ruhl Libre (Классический)', css: "'Frank Ruhl Libre', serif" },
            { name: 'Noto Sans Hebrew (Современный)', css: "'Noto Sans Hebrew', sans-serif" }
        ],
        diacritics: {
            a: ['ā', 'ă', 'â', 'ַ', 'ָ', 'ֲ'], e: ['ē', 'ĕ', 'ê', 'ֶ', 'ֵ', 'ֱ', 'ְ'],
            i: ['î', 'ִ'], o: ['ō', 'ŏ', 'ô', 'ֹ', 'ֳ'], u: ['ū', 'û', 'ֻ', 'ּ'],
            s: ['š', 'ś', 'ṣ', 'שׁ', 'שׂ', 'צ', 'ץ'], h: ['ḥ', 'ḫ', 'ח', 'ה'], t: ['ṭ', 'ט', 'ת'], k: ['ḵ', 'כ', 'ך', 'ק']
        }
    },

    AR: {
        code: 'AR',
        label: 'Арабский',
        badge: 'ع',
        spaceLabel: 'العربية',
        mode: 'ime',
        rtl: true,
        punctBtn: '،؟',
        punctuation: ['،', '؛', '؟', '«', '»', 'ـ', '.', '!', ':', '﴾', '﴿', '۞'],
        fonts: [
            { name: 'Amiri (Коранический Насх)', css: "'Amiri', serif" },
            { name: 'Noto Naskh Arabic (Книжный)', css: "'Noto Naskh Arabic', serif" },
            { name: 'Noto Sans Arabic (Современный)', css: "'Noto Sans Arabic', sans-serif" }
        ],
        diacritics: {
            a: ['ā', 'ʾ', 'ʿ', 'َ', 'ً', 'ٰ'], i: ['ī', 'ِ', 'ٍ'], u: ['ū', 'ُ', 'ٌ'],
            s: ['š', 'ṣ', 'ش', 'ص'], d: ['ḍ', 'ḏ', 'ض', 'ذ'], t: ['ṭ', 'ṯ', 'ط', 'ث', 'ة'],
            z: ['ẓ', 'ظ'], h: ['ḥ', 'ḫ', 'ح', 'خ', 'ه'], g: ['ḡ', 'ġ', 'غ'], q: ['ق', 'ْ', 'ّ']
        }
    },

    SA: {
        code: 'SA',
        label: 'Деванагари',
        badge: 'ॐ',
        spaceLabel: 'संस्कृतम्',
        mode: 'ime',
        rtl: false,
        punctBtn: '।॥',
        punctuation: ['।', '॥', '॰', 'ऽ', 'ॐ', 'ः', 'ं', 'ँ', ',', '.', '?', '!', '—'],
        fonts: [
            { name: 'Tiro Devanagari Sanskrit (Традиц.)', css: "'Tiro Devanagari Sanskrit', serif" },
            { name: 'Noto Serif Devanagari (Академ.)', css: "'Noto Serif Devanagari', serif" },
            { name: 'Noto Sans Devanagari (Экранный)', css: "'Noto Sans Devanagari', sans-serif" }
        ],
        diacritics: {
            a: ['ā'], i: ['ī'], u: ['ū'], r: ['ṛ', 'ṝ'], l: ['ḷ', 'ḹ'],
            m: ['ṃ', 'ṁ'], h: ['ḥ'], n: ['ṅ', 'ñ', 'ṇ'], t: ['ṭ'], d: ['ḍ'], s: ['ś', 'ṣ'], z: ['ś']
        }
    },

    GRC: {
        code: 'GRC',
        label: 'Древнегреческий',
        badge: 'Ω',
        spaceLabel: 'Ἑλληνική',
        mode: 'grc_direct',
        rtl: false,
        punctBtn: '·;',
        punctuation: ['·', ';', '.', ',', ':', '«', '»', '—', '(', ')', '᾽', '͵', 'ʹ'],
        fonts: [
            { name: 'Gentium Plus (Политонический)', css: "'Gentium Plus', serif" },
            { name: 'Cardo (Классическая филология)', css: "'Cardo', serif" },
            { name: 'EB Garamond (Ренессанс)', css: "'EB Garamond', serif" }
        ],
        keyMap: {
            q: 'θ', w: 'ω', e: 'ε', r: 'ρ', t: 'τ', y: 'ψ', u: 'υ', i: 'ι', o: 'ο', p: 'π',
            a: 'α', s: 'σ', d: 'δ', f: 'φ', g: 'γ', h: 'η', j: 'ς', k: 'κ', l: 'λ',
            z: 'ζ', x: 'χ', c: 'ξ', v: 'ϝ', b: 'β', n: 'ν', m: 'μ'
        }
    },

    LAT: {
        code: 'LAT',
        label: 'Универсальная латиница',
        badge: 'Æ',
        spaceLabel: 'Latina',
        mode: 'direct',
        rtl: false,
        punctBtn: '«»',
        punctuation: ['.', ',', '!', '?', ':', ';', '«', '»', '„', '“', '’', '—', '…', '¿', '¡', '·'],
        fonts: [
            { name: 'Inter (Современный гротеск)', css: "'Inter', sans-serif" },
            { name: 'EB Garamond (Классическая антиква)', css: "'EB Garamond', serif" },
            { name: 'Gentium Plus (Лингвистический)', css: "'Gentium Plus', serif" }
        ],
        diacritics: {
            a: ['ä', 'à', 'á', 'â', 'ã', 'å', 'ā', 'ă', 'ą', 'æ'],
            e: ['è', 'é', 'ê', 'ë', 'ē', 'ĕ', 'ė', 'ę', 'ě', 'œ'],
            i: ['ì', 'í', 'î', 'ï', 'ī', 'ĭ', 'į', 'ı'],
            o: ['ö', 'ò', 'ó', 'ô', 'õ', 'ō', 'ŏ', 'ø', 'ő', 'œ'],
            u: ['ü', 'ù', 'ú', 'û', 'ū', 'ŭ', 'ů', 'ű', 'ų'],
            y: ['ÿ', 'ý', 'ȳ'], c: ['ç', 'ć', 'č', 'ĉ'], n: ['ñ', 'ń', 'ň', 'ņ'],
            s: ['ß', 'ś', 'š', 'ş', 'ș'], z: ['ź', 'ż', 'ž'], l: ['ł', 'ľ', 'ĺ'],
            r: ['ř', 'ŕ'], t: ['ț', 'ť', 'þ'], d: ['ð', 'ď', 'đ'], g: ['ğ', 'ģ']
        }
    },

    CYR: {
        code: 'CYR',
        label: 'Кириллица',
        badge: 'Ѣ',
        spaceLabel: 'Кириллица',
        mode: 'cyr_direct',
        rtl: false,
        punctBtn: '჻҂',
        punctuation: ['.', ',', '!', '?', ':', ';', '«', '»', '„', '“', '—', '…', '჻', '҂', '꙳', '҉'],
        fonts: [
            { name: 'Old Standard TT (Дореформенная)', css: "'Old Standard TT', serif" },
            { name: 'Ponomar (Полуустав церк.-слав.)', css: "'Ponomar', serif" },
            { name: 'Triodion (Синодальный)', css: "'Triodion', serif" },
            { name: 'Shafarik (Старославянский)', css: "'Shafarik', serif" },
            { name: 'Inter (Современный русский)', css: "'Inter', sans-serif" }
        ],
        rows: [
            ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х'],
            ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
            ['SHIFT', 'я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', 'BKSP']
        ],
        qwertyToCyr: {
            q:'й', w:'ц', e:'у', r:'к', t:'е', y:'н', u:'г', i:'ш', o:'щ', p:'з', '[':'х', ']':'ъ',
            a:'ф', s:'ы', d:'в', f:'а', g:'п', h:'р', j:'о', k:'л', l:'д', ';':'ж', "'":'э',
            z:'я', x:'ч', c:'с', v:'м', b:'и', n:'т', m:'ь', ',':'б', '.':'ю'
        },
        diacritics: {
            'е': ['ѣ', 'ё', 'є', 'ѥ', 'ꙓ', 'э'], 'и': ['і', 'ї', 'ѵ', 'ѷ', 'й'],
            'ф': ['ѳ', 'ѱ'], 'ь': ['ъ', 'ꙑ', '\u0483', '\u0484', '\u0486', '\u0485'],
            'у': ['ꙋ', 'ѫ', 'ѭ', 'ў'], 'я': ['ѧ', 'ѩ', 'ꙗ', 'ѣ'], 'о': ['ѡ', 'ѽ', 'ѿ', 'ѫ'],
            'к': ['ѯ', 'ќ', 'қ'], 'п': ['ѱ'], 'з': ['ѕ', 'ꙁ', 'ꙃ'], 'г': ['ѓ', 'ґ'],
            'ч': ['ћ', 'ђ', 'џ'], 'л': ['љ'], 'н': ['њ'], 'а': ['а́', 'ꙗ', 'ѧ'], 'ы': ['ꙑ']
        }
    }
};

const GLOBE_SVG = `
<svg class="globe-svg" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9.5"></circle>
    <ellipse cx="12" cy="12" rx="4.2" ry="9.5"></ellipse>
    <line x1="2.8" y1="9" x2="21.2" y2="9"></line>
    <line x1="2.8" y1="15" x2="21.2" y2="15"></line>
    <line x1="12" y1="2.5" x2="12" y2="21.5"></line>
</svg>`;

/**
 * =============================================================================
 * 3. ЕГИПЕТСКИЕ КВАДРАТЫ UNICODE 15.0 + АВТОМАТИЧЕСКИЙ ФОНОВЫЙ ПАРСЕР ГРУППИРОВОК
 * Распознаёт невидимые управляющие символы U+13430..13438 при любом вводе,
 * копировании, вставке, перемещении, открытии, а также предоставляет
 * глобальный модуль window.MultilinguaEgyQuad для рендера карточек и Canvas-облаков!
 * =============================================================================
 */
/**
 * Невидимые маркеры группировки нулевой ширины (Unicode Format Characters Cf: U+2062..U+2064).
 * В отличие от U+13430..13438, они на 100% невидимы в любых шрифтах, ОС, полях ввода и БД Supabase
 * (никогда не отображаются пустыми квадратами □), сохраняются в обычном тексте и мгновенно
 * считываются HTML5 Canvas-рендерером в редакторе, карточках и облаках приложения.
 */
const EGY_CTRL = {
    VERT: '\u2063',     // Невидимый разделитель вертикальной стопки (A / B и A / B / C)
    HORZ: '\u2062',     // Невидимый разделитель горизонтальной пары (A | B)
    TIER: '\u2064',     // Невидимый разделитель ярусов 1+2 и 2+1
    // Поддержка старых кодов U+13430..13438 для обратной совместимости при вставке
    LEG_VERT: '\u{13430}',
    LEG_HORZ: '\u{13431}',
    LEG_SEGB: '\u{13437}',
    LEG_SEGE: '\u{13438}'
};

const EGY_TEMPLATES = {
    v2: {
        id: 'v2', slots: 2, label: 'Стопка 2', icon: '▀▄', cssClass: 'pat-v2',
        buildUnicode: (s) => `${s[0]}${EGY_CTRL.VERT}${s[1]}`
    },
    v3: {
        id: 'v3', slots: 3, label: 'Стопка 3', icon: '☰', cssClass: 'pat-v3',
        buildUnicode: (s) => `${s[0]}${EGY_CTRL.VERT}${s[1]}${EGY_CTRL.VERT}${s[2]}`
    },
    '1top2bot': {
        id: '1top2bot', slots: 3, label: '1 сверху, 2 снизу', icon: '⬒', cssClass: 'pat-1top2bot',
        buildUnicode: (s) => `${s[0]}${EGY_CTRL.TIER}${s[1]}${EGY_CTRL.HORZ}${s[2]}`
    },
    '2top1bot': {
        id: '2top1bot', slots: 3, label: '2 сверху, 1 снизу', icon: '⬓', cssClass: 'pat-2top1bot',
        buildUnicode: (s) => `${s[0]}${EGY_CTRL.HORZ}${s[1]}${EGY_CTRL.TIER}${s[2]}`
    },
    h2: {
        id: 'h2', slots: 2, label: '2 рядом в блоке', icon: '▐▌', cssClass: 'pat-h2',
        buildUnicode: (s) => `${s[0]}${EGY_CTRL.HORZ}${s[1]}`
    }
};

function isEgyGlyphChar(ch) {
    if (!ch) return false;
    const cp = ch.codePointAt(0);
    return cp >= 0x13000 && cp <= 0x1342F;
}

function cpIsOrphanEgyControl(ch) {
    if (!ch) return false;
    const cp = ch.codePointAt(0);
    return (cp >= 0x2062 && cp <= 0x2064) || (cp >= 0x13430 && cp <= 0x1343F);
}

/**
 * Парсер невидимых маркеров группировки из текста / БД / буфера обмена.
 * Поддерживает как новые невидимые маркеры (\u2062..\u2064), так и старые (U+13430..13438).
 */
function parseEgyptianQuadratsFromString(str) {
    if (!str) return [];
    const cps = Array.from(str);
    const tokens = [];
    let textBuf = '';
    let i = 0;

    const isV = (c) => c === EGY_CTRL.VERT || c === EGY_CTRL.LEG_VERT;
    const isH = (c) => c === EGY_CTRL.HORZ || c === EGY_CTRL.LEG_HORZ;
    const isT = (c) => c === EGY_CTRL.TIER;

    const flushText = () => {
        if (textBuf) {
            tokens.push({ type: 'text', value: textBuf });
            textBuf = '';
        }
    };

    while (i < cps.length) {
        const c0 = cps[i];

        // Совместимость со старой скобочной записью «2 сверху, 1 снизу»: 𓐷 A 𓐱 B 𓐸 𓐰 C
        if (c0 === EGY_CTRL.LEG_SEGB &&
            i + 6 < cps.length &&
            isEgyGlyphChar(cps[i + 1]) &&
            isH(cps[i + 2]) &&
            isEgyGlyphChar(cps[i + 3]) &&
            cps[i + 4] === EGY_CTRL.LEG_SEGE &&
            isV(cps[i + 5]) &&
            isEgyGlyphChar(cps[i + 6])) {
            flushText();
            const g = [cps[i + 1], cps[i + 3], cps[i + 6]];
            tokens.push({ type: 'quad', pat: 'pat-2top1bot', glyphs: g, unicode: EGY_TEMPLATES['2top1bot'].buildUnicode(g) });
            i += 7;
            continue;
        }

        if (isEgyGlyphChar(c0)) {
            // Совместимость со старой записью «1 сверху, 2 снизу»: A 𓐰 𓐷 B 𓐱 C 𓐸
            if (i + 6 < cps.length &&
                isV(cps[i + 1]) &&
                cps[i + 2] === EGY_CTRL.LEG_SEGB &&
                isEgyGlyphChar(cps[i + 3]) &&
                isH(cps[i + 4]) &&
                isEgyGlyphChar(cps[i + 5]) &&
                cps[i + 6] === EGY_CTRL.LEG_SEGE) {
                flushText();
                const g = [c0, cps[i + 3], cps[i + 5]];
                tokens.push({ type: 'quad', pat: 'pat-1top2bot', glyphs: g, unicode: EGY_TEMPLATES['1top2bot'].buildUnicode(g) });
                i += 7;
                continue;
            }

            // 1. «1 сверху, 2 снизу»: A \u2064 B \u2062 C (или A : B * C)
            if (i + 4 < cps.length &&
                (isT(cps[i + 1]) || isV(cps[i + 1])) &&
                isEgyGlyphChar(cps[i + 2]) &&
                isH(cps[i + 3]) &&
                isEgyGlyphChar(cps[i + 4])) {
                flushText();
                const g = [c0, cps[i + 2], cps[i + 4]];
                tokens.push({ type: 'quad', pat: 'pat-1top2bot', glyphs: g, unicode: EGY_TEMPLATES['1top2bot'].buildUnicode(g) });
                i += 5;
                continue;
            }

            // 2. «2 сверху, 1 снизу»: A \u2062 B \u2064 C (или A * B : C)
            if (i + 4 < cps.length &&
                isH(cps[i + 1]) &&
                isEgyGlyphChar(cps[i + 2]) &&
                (isT(cps[i + 3]) || isV(cps[i + 3])) &&
                isEgyGlyphChar(cps[i + 4])) {
                flushText();
                const g = [c0, cps[i + 2], cps[i + 4]];
                tokens.push({ type: 'quad', pat: 'pat-2top1bot', glyphs: g, unicode: EGY_TEMPLATES['2top1bot'].buildUnicode(g) });
                i += 5;
                continue;
            }

            // 3. Стопка из 3 знаков: A \u2063 B \u2063 C
            if (i + 4 < cps.length &&
                isV(cps[i + 1]) &&
                isEgyGlyphChar(cps[i + 2]) &&
                isV(cps[i + 3]) &&
                isEgyGlyphChar(cps[i + 4])) {
                flushText();
                const g = [c0, cps[i + 2], cps[i + 4]];
                tokens.push({ type: 'quad', pat: 'pat-v3', glyphs: g, unicode: EGY_TEMPLATES.v3.buildUnicode(g) });
                i += 5;
                continue;
            }

            // 4. Стопка из 2 знаков: A \u2063 B
            if (i + 2 < cps.length &&
                isV(cps[i + 1]) &&
                isEgyGlyphChar(cps[i + 2])) {
                flushText();
                const g = [c0, cps[i + 2]];
                tokens.push({ type: 'quad', pat: 'pat-v2', glyphs: g, unicode: EGY_TEMPLATES.v2.buildUnicode(g) });
                i += 3;
                continue;
            }

            // 5. Горизонтальная пара в блоке: A \u2062 B
            if (i + 2 < cps.length &&
                isH(cps[i + 1]) &&
                isEgyGlyphChar(cps[i + 2])) {
                flushText();
                const g = [c0, cps[i + 2]];
                tokens.push({ type: 'quad', pat: 'pat-h2', glyphs: g, unicode: EGY_TEMPLATES.h2.buildUnicode(g) });
                i += 3;
                continue;
            }
        }

        if (cpIsOrphanEgyControl(c0)) {
            i++;
            continue;
        }

        textBuf += c0;
        i++;
    }

    flushText();
    return tokens;
}

/**
 * =============================================================================
 * ПИКСЕЛЬНО-ТОЧНЫЙ HTML5 CANVAS ДВИЖОК ЕГИПЕТСКИХ КВАДРАТОВ (КАЛЛИГРАФИЯ ГАРДИНЕРА)
 * Измеряет реальный контур чернил (ink bounding box) каждого иероглифа без пустых полей шрифта,
 * выравнивает квадрат строго по верхней и нижней линии стоящих знаков (𓋹, 𓄿, 𓍹),
 * равномерно балансирует размеры и исключает любое перекрытие знаков.
 * =============================================================================
 */
const EgyCanvasMetrics = {
    glyphCache: new Map(),
    lineCache: new Map(),
    probeCanvas: null,
    probeCtx: null,

    ensureProbe() {
        if (!this.probeCanvas) {
            this.probeCanvas = document.createElement('canvas');
            this.probeCanvas.width = 180;
            this.probeCanvas.height = 180;
            this.probeCtx = this.probeCanvas.getContext('2d', { willReadFrequently: true });
        }
        return this.probeCtx;
    },

    clear() {
        this.glyphCache.clear();
        this.lineCache.clear();
    },

    measureGlyph(ch, fontStack) {
        const key = `${fontStack}||${ch}`;
        if (this.glyphCache.has(key)) return this.glyphCache.get(key);

        const ctx = this.ensureProbe();
        const W = 180, H = 180, REF = 100, CX = 90, BASE_Y = 135;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#000000';
        ctx.font = `400 ${REF}px ${fontStack}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(ch, CX, BASE_Y);

        const data = ctx.getImageData(0, 0, W, H).data;
        let minX = W, maxX = -1, minY = H, maxY = -1;

        for (let y = 0; y < H; y++) {
            const rowOff = y * W * 4;
            for (let x = 0; x < W; x++) {
                if (data[rowOff + x * 4 + 3] > 18) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }

        let res;
        if (maxX < minX || maxY < minY) {
            res = { inkW: 0.55, inkH: 0.55, cxOff: 0, cyOff: -0.40, topOff: -0.68, botOff: -0.12 };
        } else {
            res = {
                inkW: Math.max(0.06, (maxX - minX + 1) / REF),
                inkH: Math.max(0.06, (maxY - minY + 1) / REF),
                cxOff: ((minX + maxX) / 2 - CX) / REF,
                cyOff: ((minY + maxY) / 2 - BASE_Y) / REF,
                topOff: (minY - BASE_Y) / REF,
                botOff: (maxY - BASE_Y) / REF
            };
        }

        this.glyphCache.set(key, res);
        return res;
    },

    getLineBox(fontStack) {
        if (this.lineCache.has(fontStack)) return this.lineCache.get(fontStack);
        // Эталонные полноростовые стоящие иероглифы строки: анх 𓋹, коршун 𓄿, тростник 𓇋, картуш 𓍹
        const refs = ['\u{132F9}', '\u{1313F}', '\u{131CB}', '\u{13379}'].map(g => this.measureGlyph(g, fontStack));
        const topEm = Math.min(...refs.map(r => r.topOff));
        const botEm = Math.max(...refs.map(r => r.botOff));
        const box = {
            topEm,
            botEm,
            heightEm: Math.max(0.58, botEm - topEm)
        };
        this.lineCache.set(fontStack, box);
        return box;
    }
};

/**
 * Алгоритм «водозаполнения» (water-filling) для распределения высоты между ярусами стопки:
 * плоские знаки (например 𓈖 или 𓂋) не тратят лишнюю высоту, отдавая её высоким знакам,
 * а два или три крупных знака равномерно делят высоту строки без малейшего перекрытия.
 */
function allocateRowHeights(desiredHeights, availH) {
    const n = desiredHeights.length;
    const weights = desiredHeights.map(h => Math.pow(Math.max(1, h), 0.52));
    const limits = new Array(n).fill(0);
    const locked = new Array(n).fill(false);
    let remainingH = availH;

    for (let pass = 0; pass < n; pass++) {
        let wSum = 0;
        for (let i = 0; i < n; i++) if (!locked[i]) wSum += weights[i];
        if (wSum <= 0) break;

        let anyLockedThisPass = false;
        for (let i = 0; i < n; i++) {
            if (locked[i]) continue;
            const share = remainingH * (weights[i] / wSum);
            if (desiredHeights[i] <= share) {
                limits[i] = desiredHeights[i];
                locked[i] = true;
                remainingH -= desiredHeights[i];
                anyLockedThisPass = true;
            }
        }
        if (!anyLockedThisPass) {
            for (let i = 0; i < n; i++) {
                if (!locked[i]) limits[i] = remainingH * (weights[i] / wSum);
            }
            break;
        }
    }
    return limits;
}

/**
 * Вычисляет точную геометрию квадрата в пределах [0, H] (где H — точная высота строки стоящих иероглифов)
 */
function computeQuadratGeometry(pat, items, fontSizePx, fontStack) {
    const line = EgyCanvasMetrics.getLineBox(fontStack);
    const H = line.heightEm * fontSizePx;
    const botPx = line.botEm * fontSizePx;

    const getItemRaw = (it, wideHint = false) => {
        if (it && typeof it === 'object' && it.placeholder) {
            return {
                isPlaceholder: true,
                num: it.placeholder,
                isCurrent: it.isCurrent,
                w0: (wideHint ? 0.68 : 0.38) * H,
                h0: (wideHint ? 0.34 : 0.38) * H
            };
        }
        const m = EgyCanvasMetrics.measureGlyph(it, fontStack);
        return {
            isPlaceholder: false,
            ch: it,
            m,
            w0: m.inkW * fontSizePx,
            h0: m.inkH * fontSizePx
        };
    };

    const placements = [];
    let quadW = 0.6 * H;

    if (pat === 'pat-v2' || pat === 'pat-v3') {
        const n = pat === 'pat-v2' ? 2 : 3;
        const raw = [];
        for (let i = 0; i < n; i++) raw.push(getItemRaw(items[i], true));

        const minGapY = Math.max(2, (n === 2 ? 0.085 : 0.062) * H);
        const availH = Math.max(4, H - (n - 1) * minGapY);
        const maxW = 0.96 * H;
        const maxScale = n === 2 ? 0.78 : 0.72;

        const scales = raw.map(r => r.isPlaceholder ? 1 : Math.min(maxScale, maxW / r.w0));
        const wantH = raw.map((r, i) => r.h0 * scales[i]);
        const rowLim = allocateRowHeights(wantH, availH);

        for (let i = 0; i < n; i++) {
            if (!raw[i].isPlaceholder) {
                scales[i] = Math.min(scales[i], rowLim[i] / raw[i].h0);
            } else {
                scales[i] = Math.min(1, rowLim[i] / raw[i].h0);
            }
        }

        const finalH = raw.map((r, i) => r.h0 * scales[i]);
        const finalW = raw.map((r, i) => r.w0 * scales[i]);
        quadW = Math.max(0.44 * H, ...finalW);

        const usedH = finalH.reduce((a, b) => a + b, 0) + (n - 1) * minGapY;
        const slack = Math.max(0, H - usedH);
        const edgePad = slack * 0.24;
        const gapY = minGapY + (slack * 0.52) / (n - 1);

        let curY = edgePad;
        for (let i = 0; i < n; i++) {
            placements.push({
                raw: raw[i],
                scale: scales[i],
                cx: quadW / 2,
                cy: curY + finalH[i] / 2,
                w: finalW[i],
                h: finalH[i]
            });
            curY += finalH[i] + gapY;
        }
    } else if (pat === 'pat-h2') {
        const r0 = getItemRaw(items[0], false);
        const r1 = getItemRaw(items[1], false);
        const gapX = Math.max(2.5, 0.085 * H);
        const maxW = 1.16 * H;
        const cellW = (maxW - gapX) / 2;

        const s0 = r0.isPlaceholder ? Math.min(1, cellW / r0.w0) : Math.min(0.86, cellW / r0.w0, H / r0.h0);
        const s1 = r1.isPlaceholder ? Math.min(1, cellW / r1.w0) : Math.min(0.86, cellW / r1.w0, H / r1.h0);

        const w0 = r0.w0 * s0, h0 = r0.h0 * s0;
        const w1 = r1.w0 * s1, h1 = r1.h0 * s1;
        quadW = w0 + gapX + w1;

        const cy0 = h0 > 0.72 * H ? (H - h0 / 2) : (H / 2);
        const cy1 = h1 > 0.72 * H ? (H - h1 / 2) : (H / 2);

        placements.push({ raw: r0, scale: s0, cx: w0 / 2, cy: cy0, w: w0, h: h0 });
        placements.push({ raw: r1, scale: s1, cx: w0 + gapX + w1 / 2, cy: cy1, w: w1, h: h1 });
    } else if (pat === 'pat-1top2bot' || pat === 'pat-2top1bot') {
        const is1Top = pat === 'pat-1top2bot';
        const rSingle = getItemRaw(is1Top ? items[0] : items[2], true);
        const rLeft   = getItemRaw(is1Top ? items[1] : items[0], false);
        const rRight  = getItemRaw(is1Top ? items[2] : items[1], false);

        const minGapY = Math.max(2.5, 0.085 * H);
        const availH = Math.max(4, H - minGapY);
        const baseGapX = Math.max(2.5, 0.085 * H);
        const maxW = 1.02 * H;
        const cellW = (maxW - baseGapX) / 2;

        let sSingle = rSingle.isPlaceholder ? 1 : Math.min(0.78, maxW / rSingle.w0);
        let sLeft   = rLeft.isPlaceholder   ? 1 : Math.min(0.76, cellW / rLeft.w0);
        let sRight  = rRight.isPlaceholder  ? 1 : Math.min(0.76, cellW / rRight.w0);

        const wantSingleH = rSingle.h0 * sSingle;
        const wantPairH = Math.max(rLeft.h0 * sLeft, rRight.h0 * sRight);

        const [limSingle, limPair] = allocateRowHeights([wantSingleH, wantPairH], availH);

        sSingle = Math.min(sSingle, limSingle / rSingle.h0);
        sLeft   = Math.min(sLeft,   limPair / rLeft.h0);
        sRight  = Math.min(sRight,  limPair / rRight.h0);

        const wS = rSingle.w0 * sSingle, hS = rSingle.h0 * sSingle;
        const wL = rLeft.w0 * sLeft,     hL = rLeft.h0 * sLeft;
        const wR = rRight.w0 * sRight,   hR = rRight.h0 * sRight;
        const hPair = Math.max(hL, hR);

        // Если широкий знак длиннее пары узких знаков, слегка раздвигаем пару под/над ним для гармонии квадрата
        let gapX = baseGapX;
        if (wS > wL + baseGapX + wR) {
            gapX = Math.min(baseGapX * 2.4, baseGapX + (wS - (wL + baseGapX + wR)) * 0.45);
        }
        const pairW = wL + gapX + wR;
        quadW = Math.max(0.48 * H, wS, pairW);

        const slack = Math.max(0, H - (hS + minGapY + hPair));
        const topPad = slack * 0.24;
        const gapY = minGapY + slack * 0.52;

        const pairLeftX = (quadW - pairW) / 2;
        const cxL = pairLeftX + wL / 2;
        const cxR = pairLeftX + wL + gapX + wR / 2;

        if (is1Top) {
            const cyTop = topPad + hS / 2;
            const botRowBottom = topPad + hS + gapY + hPair;
            // Выравниваем нижнюю пару по нижней линии строки (или по центру яруса для мелких знаков)
            const cyL = hL >= hPair * 0.75 ? (botRowBottom - hL / 2) : (topPad + hS + gapY + hPair / 2);
            const cyR = hR >= hPair * 0.75 ? (botRowBottom - hR / 2) : (topPad + hS + gapY + hPair / 2);

            placements.push({ raw: rSingle, scale: sSingle, cx: quadW / 2, cy: cyTop, w: wS, h: hS });
            placements.push({ raw: rLeft,   scale: sLeft,   cx: cxL,       cy: cyL,   w: wL, h: hL });
            placements.push({ raw: rRight,  scale: sRight,  cx: cxR,       cy: cyR,   w: wR, h: hR });
        } else {
            const cyL = topPad + hPair / 2;
            const cyR = topPad + hPair / 2;
            const cyBot = topPad + hPair + gapY + hS / 2;

            placements.push({ raw: rLeft,   scale: sLeft,   cx: cxL,       cy: cyL,   w: wL, h: hL });
            placements.push({ raw: rRight,  scale: sRight,  cx: cxR,       cy: cyR,   w: wR, h: hR });
            placements.push({ raw: rSingle, scale: sSingle, cx: quadW / 2, cy: cyBot, w: wS, h: hS });
        }
    }

    return { H, botPx, quadW, placements };
}

/**
 * Отрисовка рассчитанного квадрата на инлайновом <canvas> с точным выравниванием по базовой линии
 */
function paintQuadratOnInlineCanvas(wrapperSpan, pat, items, customFontSize = null, customFontStack = null, customColor = null) {
    let canvas = wrapperSpan.querySelector('canvas');
    if (!canvas) {
        wrapperSpan.innerHTML = '';
        canvas = document.createElement('canvas');
        wrapperSpan.appendChild(canvas);
    }

    const parentEl = wrapperSpan.parentElement || document.getElementById('output-editor') || document.body;
    const comp = window.getComputedStyle(parentEl);
    const fontSizePx = customFontSize || parseFloat(comp.fontSize) || 46;
    const fontStack = customFontStack || comp.fontFamily || "'Noto Sans Egyptian Hieroglyphs', sans-serif";
    const color = customColor || comp.color || '#0f172a';

    const geom = computeQuadratGeometry(pat, items, fontSizePx, fontStack);
    const PAD = 2;
    const cssW = Math.ceil(geom.quadW + PAD * 2);
    const cssH = Math.ceil(geom.H + PAD * 2);
    const dpr = Math.max(2, window.devicePixelRatio || 1);

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    // Точная посадка нижней границы квадрата (y = PAD + H) строго на базовую линию стоящих иероглифов!
    wrapperSpan.style.verticalAlign = `${-(geom.botPx + PAD).toFixed(2)}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    for (const p of geom.placements) {
        const drawCX = PAD + p.cx;
        const drawCY = PAD + p.cy;

        if (p.raw.isPlaceholder) {
            ctx.save();
            ctx.strokeStyle = p.raw.isCurrent ? '#4f46e5' : '#94a3b8';
            ctx.lineWidth = p.raw.isCurrent ? 1.5 : 1.1;
            ctx.setLineDash([3, 2]);
            const rx = drawCX - p.w / 2, ry = drawCY - p.h / 2;
            ctx.strokeRect(rx, ry, p.w, p.h);
            ctx.setLineDash([]);
            ctx.fillStyle = p.raw.isCurrent ? '#4f46e5' : '#94a3b8';
            ctx.font = `700 ${Math.max(10, Math.round(p.h * 0.62))}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(p.raw.num), drawCX, drawCY + 0.5);
            ctx.restore();
        } else {
            const sFont = p.scale * fontSizePx;
            ctx.fillStyle = color;
            ctx.font = `400 ${sFont.toFixed(2)}px ${fontStack}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(
                p.raw.ch,
                drawCX - p.raw.m.cxOff * sFont,
                drawCY - p.raw.m.cyOff * sFont
            );
        }
    }
}

function createQuadSpanElement(quadToken) {
    const span = document.createElement('span');
    span.contentEditable = 'false';
    span.className = `egy-quad-token ${quadToken.pat}`;
    span.dataset.pat = quadToken.pat;
    span.dataset.glyphs = quadToken.glyphs.join('|');
    span.dataset.unicode = quadToken.unicode;
    span.dataset.hydrated = '1';
    // Отрисовываем сразу и уточняем после вставки в DOM (для наследования точного font-size родителя)
    paintQuadratOnInlineCanvas(span, quadToken.pat, quadToken.glyphs);
    requestAnimationFrame(() => {
        if (span.isConnected) paintQuadratOnInlineCanvas(span, quadToken.pat, quadToken.glyphs);
    });
    return span;
}

/**
 * ГЛОБАЛЬНЫЙ МОДУЛЬ ЕГИПЕТСКИХ КВАДРАТОВ ДЛЯ ВСЕГО ПРИЛОЖЕНИЯ MULTILINGUA
 * Автоматически считывает невидимые маркеры из БД и рендерит их на HTML5 Canvas
 * в редакторе, словарных карточках и мультиязыковых облаках (FluidConceptCloud).
 */
window.MultilinguaEgyQuad = {
    hasControls: (str) => /[\u2062-\u2064\u{13430}-\u{1343F}]/u.test(String(str || '')),

    parse: parseEgyptianQuadratsFromString,

    clearCache() {
        EgyCanvasMetrics.clear();
    },

    formatHTML(str) {
        const tokens = parseEgyptianQuadratsFromString(String(str || ''));
        return tokens.map(t => {
            if (t.type === 'text') {
                return t.value.replace(/[&<>]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[m]));
            }
            return `<span class="egy-quad-token ${t.pat}" contenteditable="false" data-pat="${t.pat}" data-glyphs="${t.glyphs.join('|')}" data-unicode="${t.unicode}"></span>`;
        }).join('');
    },

    refreshAll(root = document.body) {
        if (!root) return;
        root.querySelectorAll('.egy-quad-token[data-pat]').forEach(span => {
            if (span.classList.contains('active-template') && state.activeEgyQuad && state.activeEgyQuad.domNode === span) {
                refreshEgyptianQuadratNode();
                return;
            }
            const pat = span.dataset.pat;
            const glyphs = (span.dataset.glyphs || '').split('|').filter(Boolean);
            if (pat && glyphs.length) {
                span.dataset.hydrated = '1';
                paintQuadratOnInlineCanvas(span, pat, glyphs);
            }
        });
    },

    drawOnCanvas(ctx, text, cx, cy, baseFontSize, fontStack, fillStyle) {
        const tokens = parseEgyptianQuadratsFromString(String(text || ''));
        ctx.save();
        ctx.fillStyle = fillStyle;

        const blocks = tokens.map(t => {
            if (t.type === 'text') {
                ctx.font = `400 ${baseFontSize}px ${fontStack}`;
                return { type: 'text', value: t.value, w: ctx.measureText(t.value).width };
            }
            const geom = computeQuadratGeometry(t.pat, t.glyphs, baseFontSize, fontStack);
            return { type: 'quad', geom, w: geom.quadW + baseFontSize * 0.08 };
        });

        const totalW = blocks.reduce((acc, b) => acc + b.w, 0);
        let curX = cx - totalW / 2;

        for (const b of blocks) {
            if (b.type === 'text') {
                ctx.font = `400 ${baseFontSize}px ${fontStack}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(b.value, curX + b.w / 2, cy);
            } else {
                const { geom } = b;
                const leftX = curX + (b.w - geom.quadW) / 2;
                const topY = cy - geom.H / 2;
                for (const p of geom.placements) {
                    if (p.raw.isPlaceholder) continue;
                    const sFont = p.scale * baseFontSize;
                    ctx.font = `400 ${sFont.toFixed(2)}px ${fontStack}`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'alphabetic';
                    ctx.fillText(
                        p.raw.ch,
                        leftX + p.cx - p.raw.m.cxOff * sFont,
                        topY + p.cy - p.raw.m.cyOff * sFont
                    );
                }
            }
            curX += b.w;
        }
        ctx.restore();
    },

    upgradeTextNodesInContainer(container) {
        if (!container) return;
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
        const toReplace = [];
        let n;
        while ((n = walker.nextNode())) {
            const p = n.parentElement;
            if (!p) continue;
            const tag = p.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') continue;
            if (p.closest('.egy-quad-token')) continue;
            if (/[\u2062-\u2064\u{13430}-\u{1343F}]/u.test(n.nodeValue)) {
                toReplace.push(n);
            }
        }
        for (const textNode of toReplace) {
            const parsed = parseEgyptianQuadratsFromString(textNode.nodeValue);
            const frag = document.createDocumentFragment();
            for (const tok of parsed) {
                if (tok.type === 'text') frag.appendChild(document.createTextNode(tok.value));
                else frag.appendChild(createQuadSpanElement(tok));
            }
            textNode.parentNode.replaceChild(frag, textNode);
        }
        // Также гидрируем любые пустые span[data-pat], вставленные через formatHTML() из БД
        container.querySelectorAll?.('.egy-quad-token[data-pat]:not([data-hydrated])').forEach(span => {
            const glyphs = (span.dataset.glyphs || '').split('|').filter(Boolean);
            if (glyphs.length) {
                span.dataset.hydrated = '1';
                paintQuadratOnInlineCanvas(span, span.dataset.pat, glyphs);
            }
        });
    }
};

// Автоматическая перекалибровка Canvas-квадратов после загрузки веб-шрифтов Google Fonts
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
        window.MultilinguaEgyQuad.clearCache();
        window.MultilinguaEgyQuad.refreshAll(document.body);
    });
}

/**
 * =============================================================================
 * 4. ЯПОНСКИЙ КОНВЕРТЕР «ЖИВАЯ КАНА НА ЛЕТУ» + ОБЩИЕ ФОНЕТИЧЕСКИЕ КОНВЕРТЕРЫ
 * =============================================================================
 */
const ROMAJI_SYLLABLES = {
    a:'あ', i:'い', u:'う', e:'え', o:'お',
    ka:'か', ki:'き', ku:'く', ke:'け', ko:'こ', kya:'きゃ', kyu:'きゅ', kyo:'きょ',
    sa:'さ', shi:'し', si:'し', su:'す', se:'せ', so:'そ', sha:'しゃ', shu:'しゅ', sho:'しょ', sya:'しゃ', syu:'しゅ', syo:'しょ',
    ta:'た', chi:'ち', ti:'ち', tsu:'つ', tu:'つ', te:'て', to:'と', cha:'ちゃ', chu:'ちゅ', cho:'ちょ', tya:'ちゃ', tyu:'ちゅ', tyo:'ちょ',
    na:'な', ni:'に', nu:'ぬ', ne:'ね', no:'の', nya:'にゃ', nyu:'にゅ', nyo:'にょ',
    ha:'は', hi:'ひ', fu:'ふ', hu:'ふ', he:'へ', ho:'ほ', hya:'ひゃ', hyu:'ひゅ', hyo:'ひょ',
    ma:'ま', mi:'み', mu:'む', me:'め', mo:'も', mya:'みゃ', myu:'みゅ', myo:'みょ',
    ya:'や', yu:'ゆ', yo:'よ',
    ra:'ら', ri:'り', ru:'る', re:'れ', ro:'ろ', rya:'りゃ', ryu:'りゅ', ryo:'りょ',
    wa:'わ', wi:'ゐ', we:'ゑ', wo:'を', nn:'ん', "n'":'ん',
    ga:'が', gi:'ぎ', gu:'ぐ', ge:'げ', go:'ご', gya:'ぎゃ', gyu:'ぎゅ', gyo:'ぎょ',
    za:'ざ', ji:'じ', zi:'じ', zu:'ず', ze:'ぜ', zo:'ぞ', ja:'じゃ', ju:'じゅ', jo:'じょ',
    da:'だ', di:'ぢ', du:'づ', dzu:'づ', de:'で', do:'ど',
    ba:'ば', bi:'び', bu:'ぶ', be:'べ', bo:'ぼ', bya:'びゃ', byu:'びゅ', byo:'びょ',
    pa:'ぱ', pi:'ぴ', pu:'ぷ', pe:'ぺ', po:'ぽ', pya:'ぴゃ', pyu:'ぴゅ', pyo:'ぴょ',
    fa:'ふぁ', fi:'ふぃ', fe:'ふぇ', fo:'ふぉ', va:'ゔぁ', vi:'ゔぃ', vu:'ゔ', ve:'ゔぇ', vo:'ゔぉ',
    ā:'ああ', ī:'いい', ū:'うう', ē:'ええ', ō:'おう'
};

/**
 * Конвертирует текущий буфер ромадзи в живую хирагану или катакану для вывода ПРЯМО В ТЕКСТ!
 * Если на конце стоит одиночная 'n' перед возможной гласной — держит её как 'n' до уточнения,
 * а при нажатии пробела/выбора превращает финальную 'n' в 'ん' / 'ン'.
 */
function romajiToKanaLive(romaji, toKatakana = false, finalizeTrailingN = false) {
    let s = romaji.toLowerCase();
    let out = '', i = 0;
    while (i < s.length) {
        // Удвоение согласной -> っ
        if (i + 1 < s.length && s[i] === s[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(s[i]) && s[i] !== 'n') {
            out += 'っ';
            i++;
            continue;
        }
        // 'n' перед согласной (кроме y) -> ん
        if (s[i] === 'n' && i + 1 < s.length && !/[aiueony']/.test(s[i + 1])) {
            out += 'ん';
            i++;
            continue;
        }
        let hit = false;
        for (let len = 3; len >= 1; len--) {
            if (i + len <= s.length) {
                const sub = s.slice(i, i + len);
                if (ROMAJI_SYLLABLES[sub]) {
                    out += ROMAJI_SYLLABLES[sub];
                    i += len;
                    hit = true;
                    break;
                }
            }
        }
        if (!hit) {
            if (s[i] === 'n' && finalizeTrailingN && i === s.length - 1) {
                out += 'ん';
            } else if (s[i] === '-') {
                out += 'ー';
            } else {
                out += s[i];
            }
            i++;
        }
    }
    return toKatakana ? hiraganaToKatakana(out) : out;
}

function hiraganaToKatakana(hira) {
    return hira.replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));
}

function kanaToRomaji(kana) {
    const hira = kana.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60)).replace(/[.\-]/g, '');
    const rev = {
        'きゃ':'kya','きゅ':'kyu','きょ':'kyo','しゃ':'sha','しゅ':'shu','しょ':'sho',
        'ちゃ':'cha','ちゅ':'chu','ちょ':'cho','にゃ':'nya','にゅ':'nyu','にょ':'nyo',
        'ひゃ':'hya','ひゅ':'hyu','ひょ':'hyo','みゃ':'mya','みゅ':'myu','みょ':'myo',
        'りゃ':'rya','りゅ':'ryu','りょ':'ryo','ぎゃ':'gya','ぎゅ':'gyu','ぎょ':'gyo',
        'じゃ':'ja','じゅ':'ju','じょ':'jo','びゃ':'bya','びゅ':'byu','びょ':'byo',
        'ぴゃ':'pya','ぴゅ':'pyu','ぴょ':'pyo',
        'あ':'a','い':'i','う':'u','え':'e','お':'o','か':'ka','き':'ki','く':'ku','け':'ke','こ':'ko',
        'さ':'sa','し':'shi','す':'su','せ':'se','そ':'so','た':'ta','ち':'chi','つ':'tsu','て':'te','と':'to',
        'な':'na','に':'ni','ぬ':'nu','ね':'ne','の':'no','は':'ha','ひ':'hi','ふ':'fu','へ':'he','ほ':'ho',
        'ま':'ma','み':'mi','む':'mu','め':'me','も':'mo','や':'ya','ゆ':'ゆ','よ':'yo',
        'ら':'ra','り':'ri','る':'ru','れ':'re','ろ':'ro','わ':'wa','ゐ':'wi','ゑ':'we','を':'wo','ん':'n',
        'が':'ga','ぎ':'gi','ぐ':'gu','げ':'ge','ご':'go','ざ':'za','じ':'ji','ず':'zu','ぜ':'ぜ','ぞ':'zo',
        'だ':'da','ぢ':'ji','づ':'zu','で':'de','ど':'do','ば':'ba','び':'bi','ぶ':'bu','べ':'be','ぼ':'bo',
        'ぱ':'pa','ぴ':'pi','ぷ':'pu','ぺ':'pe','ぽ':'po'
    };
    rev['ゆ'] = 'yu'; rev['ぜ'] = 'ze';
    let res = '', i = 0;
    while (i < hira.length) {
        if (hira[i] === 'っ' && i + 1 < hira.length) {
            const nxt = rev[hira.slice(i + 1, i + 3)] || rev[hira[i + 1]] || '';
            if (nxt) res += nxt[0];
            i++; continue;
        }
        if (rev[hira.slice(i, i + 2)]) { res += rev[hira.slice(i, i + 2)]; i += 2; continue; }
        if (rev[hira[i]]) { res += rev[hira[i]]; i++; continue; }
        i++;
    }
    return res;
}

function iastToDevanagari(input) {
    let s = input.toLowerCase().trim()
        .replace(/sh/g, 'ś').replace(/ṣh/g, 'ṣ').replace(/aa/g, 'ā').replace(/ii/g, 'ī').replace(/uu/g, 'ū').replace(/rr/g, 'ṛ');
    if (s === 'om' || s === 'aum') return 'ओम्';
    const indep = [['ai','ऐ'],['au','औ'],['ā','आ'],['ī','ई'],['ū','ऊ'],['ṝ','ॠ'],['ṛ','ऋ'],['ḹ','ॡ'],['ḷ','ऌ'],['a','अ'],['i','इ'],['u','उ'],['e','ए'],['o','ओ']];
    const matras = [['ai','ै'],['au','ौ'],['ā','ा'],['ī','ी'],['ū','ू'],['ṝ','ॄ'],['ṛ','ृ'],['ḹ','ॣ'],['ḷ','ॢ'],['a',''],['i','ि'],['u','ु'],['e','े'],['o','ो']];
    const cons = [['kh','ख'],['gh','घ'],['ch','छ'],['jh','झ'],['ṭh','ठ'],['ḍh','ढ'],['th','थ'],['dh','ध'],['ph','फ'],['bh','भ'],['ṅ','ङ'],['ñ','ञ'],['ṇ','ण'],['ṭ','ट'],['ḍ','ड'],['ś','श'],['ṣ','ष'],['k','क'],['g','ग'],['c','च'],['j','ज'],['t','त'],['d','द'],['n','न'],['p','प'],['b','ब'],['m','म'],['y','य'],['r','र'],['l','ल'],['v','व'],['w','व'],['s','स'],['h','ह']];
    let res = '', i = 0, prevC = false;
    while (i < s.length) {
        if (s[i] === 'ṃ' || s[i] === 'ṁ') { res += 'ं'; prevC = false; i++; continue; }
        if (s[i] === 'ḥ') { res += 'ः'; prevC = false; i++; continue; }
        let cHit = cons.find(([lat]) => s.startsWith(lat, i));
        if (cHit) { if (prevC) res += '्'; res += cHit[1]; prevC = true; i += cHit[0].length; continue; }
        let vHit = (prevC ? matras : indep).find(([lat]) => s.startsWith(lat, i));
        if (vHit) { res += vHit[1]; prevC = false; i += vHit[0].length; continue; }
        i++;
    }
    if (prevC) res += '्';
    return res;
}

function phoneticToHebrew(input, withVowels = false) {
    const s = input.toLowerCase().trim();
    if (!s) return '';
    const map = [['sh','שׁ'],['ch','ח'],['kh','כ'],['ts','צ'],['tz','צ'],['š','שׁ'],['ś','שׂ'],['ṣ','צ'],['ṭ','ט'],['ḥ','ח'],['ḫ','כ'],['ʾ','א'],['ʿ','ע'],["'",'א'],['b','ב'],['v','ב'],['g','ג'],['d','ד'],['h','ה'],['w','ו'],['z','ז'],['t','ת'],['y','י'],['k','כ'],['l','ל'],['m','מ'],['n','נ'],['s','ס'],['p','פ'],['f','פ'],['q','ק'],['r','ר'],['ō','וֹ'],['ū','וּ'],['î','ִי'],['ī','ִי'],['a',withVowels?'ַ':''],['ā',withVowels?'ָ':'א'],['e',withVowels?'ֶ':''],['ē',withVowels?'ֵ':''],['i',withVowels?'ִ':'י'],['o',withVowels?'ֹ':'ו'],['u',withVowels?'ֻ':'ו']];
    let out = '', i = 0;
    while (i < s.length) {
        if (i === 0 && /^[aeiou]/.test(s[0])) out += 'א';
        const hit = map.find(([k]) => s.startsWith(k, i));
        if (hit) { out += hit[1]; i += hit[0].length; } else i++;
    }
    return out.replace(/כ$/, 'ך').replace(/מ$/, 'ם').replace(/נ$/, 'ן').replace(/פ$/, 'ף').replace(/צ$/, 'ץ');
}

function phoneticToArabic(input, withHarakat = false) {
    const s = input.toLowerCase().trim();
    if (!s) return '';
    const map = [['sh','ش'],['kh','خ'],['gh','غ'],['th','ث'],['dh','ذ'],['aa','ا'],['ee','ي'],['oo','و'],['š','ش'],['ṣ','ص'],['ḍ','ض'],['ṭ','ط'],['ẓ','ظ'],['ḥ','ح'],['ḫ','خ'],['ḡ','غ'],['ġ','غ'],['ṯ','ث'],['ḏ','ذ'],['ʾ','أ'],['ʿ','ع'],["'",'ء'],['ā','ا'],['ī','ي'],['ū','و'],['b','ب'],['t','ت'],['j','ج'],['d','د'],['r','ر'],['z','ز'],['s','س'],['f','ف'],['q','ق'],['k','ك'],['l','ل'],['m','م'],['n','ن'],['h','ه'],['w','و'],['y','ي'],['a',withHarakat?'َ':''],['i',withHarakat?'ِ':''],['u',withHarakat?'ُ':'']];
    let out = '', i = 0;
    while (i < s.length) {
        if (i === 0 && /^[aiu]/.test(s[0])) out += 'ا';
        const hit = map.find(([k]) => s.startsWith(k, i));
        if (hit) { out += hit[1]; i += hit[0].length; } else i++;
    }
    return out;
}

/**
 * =============================================================================
 * 5. СИНХРОННАЯ СТРОКА ТРАНСКРИПЦИИ
 * =============================================================================
 */
const glyphReadingMemory = new Map();

function transcribeGreekErasmian(text) {
    let res = '';
    const chars = Array.from(text);
    const analyzeGreekChar = (ch) => {
        if (!ch) return null;
        const isUpper = ch !== ch.toLowerCase() && ch === ch.toUpperCase();
        const nfd = ch.toLowerCase().normalize('NFD');
        return { base: nfd[0], isUpper, hasRough: nfd.includes('\u0314'), hasIotaSub: nfd.includes('\u0345') };
    };
    const VOWEL_MAP = { 'α':'a', 'ε':'e', 'η':'e', 'ι':'i', 'ο':'o', 'υ':'y', 'ω':'o' };
    const CONS_MAP = { 'β':'b','γ':'g','δ':'d','ζ':'z','θ':'th','κ':'k','λ':'l','μ':'m','ν':'n','ξ':'x','π':'p','ρ':'r','σ':'s','ς':'s','τ':'t','φ':'ph','χ':'ch','ψ':'ps','ϝ':'w' };

    for (let i = 0; i < chars.length; i++) {
        const info = analyzeGreekChar(chars[i]);
        const nextInfo = i + 1 < chars.length ? analyzeGreekChar(chars[i + 1]) : null;
        if (!info || (!VOWEL_MAP[info.base] && !CONS_MAP[info.base])) { res += chars[i]; continue; }

        if (VOWEL_MAP[info.base] && nextInfo && VOWEL_MAP[nextInfo.base] && !info.hasIotaSub) {
            const pair = info.base + nextInfo.base;
            const hasDiaeresis = chars[i + 1].normalize('NFD').includes('\u0308');
            const DIPHTHONGS = { 'αι':'ai', 'ει':'ei', 'οι':'oi', 'υι':'yi', 'αυ':'au', 'ευ':'eu', 'ηυ':'eu', 'ου':'ou' };
            if (!hasDiaeresis && DIPHTHONGS[pair]) {
                let chunk = ((info.hasRough || nextInfo.hasRough) ? 'h' : '') + DIPHTHONGS[pair];
                if (info.isUpper) chunk = chunk[0].toUpperCase() + chunk.slice(1);
                res += chunk; i++; continue;
            }
        }
        if (VOWEL_MAP[info.base]) {
            let chunk = (info.hasRough ? 'h' : '') + VOWEL_MAP[info.base] + (info.hasIotaSub ? 'i' : '');
            if (info.isUpper) chunk = chunk[0].toUpperCase() + chunk.slice(1);
            res += chunk; continue;
        }
        if (info.base === 'γ' && nextInfo && ['γ', 'κ', 'χ', 'ξ'].includes(nextInfo.base)) {
            res += info.isUpper ? 'N' : 'n'; continue;
        }
        if (info.base === 'ρ') {
            let chunk = info.hasRough ? 'rh' : 'r';
            if (info.isUpper) chunk = chunk[0].toUpperCase() + chunk.slice(1);
            res += chunk; continue;
        }
        let chunk = CONS_MAP[info.base] || chars[i];
        if (info.isUpper) chunk = chunk[0].toUpperCase() + chunk.slice(1);
        res += chunk;
    }
    return res;
}

const CYR_TRANSC_MAP = {
    'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ѣ':'e','ж':'zh','з':'z','ѕ':'dz','и':'i','і':'i','ї':'yi','й':'j',
    'к':'k','л':'l','м':'m','н':'n','о':'o','ѡ':'o','ѿ':'ot','п':'p','р':'r','с':'s','т':'t','у':'u','ꙋ':'u','ф':'f','ѳ':'th',
    'х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ъ':'','ы':'y','ꙑ':'y','ь':"'",'э':'e','ю':'yu','я':'ya',
    'ѫ':'o','ѧ':'e','ѭ':'jo','ѩ':'je','ѯ':'ks','ѱ':'ps','ѵ':'y','ꙗ':'ja'
};

function getEditorPlainUnicodeText() {
    const editor = document.getElementById('output-editor');
    let out = '';
    editor.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
            out += node.nodeValue;
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.dataset && node.dataset.unicode) {
                out += node.dataset.unicode;
            } else if (node.tagName === 'BR') {
                out += '\n';
            } else {
                out += node.innerText || node.textContent || '';
            }
        }
    });
    return out;
}

function syncParallelTranscriptionFromText() {
    const transcEl = document.getElementById('parallel-transc-field');
    const text = getEditorPlainUnicodeText();

    if (!text.trim()) { transcEl.value = ''; return; }
    if (state.lang === 'GRC') { transcEl.value = transcribeGreekErasmian(text); return; }
    if (state.lang === 'LAT') { transcEl.value = text; return; }

    if (state.lang === 'CYR') {
        let out = '';
        for (const ch of Array.from(text)) {
            if (/^[\u0483-\u0487]$/.test(ch)) continue;
            const low = ch.toLowerCase();
            if (low in CYR_TRANSC_MAP) {
                const tr = CYR_TRANSC_MAP[low];
                out += (ch !== low && tr) ? tr[0].toUpperCase() + tr.slice(1) : tr;
            } else out += ch;
        }
        transcEl.value = out;
        return;
    }

    if (state.lang === 'ZH' && window.pinyinPro?.pinyin) {
        transcEl.value = window.pinyinPro.pinyin(text, { nonZh: 'consecutive' }).replace(/\s+/g, ' ').trim();
        return;
    }

    const cps = Array.from(text);
    const tokens = [];
    let i = 0;

    while (i < cps.length) {
        const ch = cps[i];
        if (/[\u2062-\u2064\u{13430}-\u{1343F}]/u.test(ch)) { i++; continue; }
        if (/\s/.test(ch)) { tokens.push(' '); i++; continue; }

        let matchedLen = 0, matchedReading = '';
        for (let len = Math.min(9, cps.length - i); len >= 1; len--) {
            const sub = cps.slice(i, i + len).join('');
            if (glyphReadingMemory.has(sub)) {
                matchedLen = len;
                matchedReading = glyphReadingMemory.get(sub);
                break;
            }
        }

        if (matchedLen > 0) {
            tokens.push(matchedReading);
            i += matchedLen;
        } else {
            if (state.lang === 'JA' && /[\u3040-\u30ff]/.test(ch)) {
                let kanaRun = ch;
                while (i + 1 < cps.length && /[\u3040-\u30ff]/.test(cps[i + 1])) kanaRun += cps[++i];
                tokens.push(kanaToRomaji(kanaRun));
            } else {
                tokens.push(ch);
            }
            i++;
        }
    }

    let res = '';
    for (const t of tokens) {
        if (t === ' ') { if (!res.endsWith(' ')) res += ' '; }
        else if (/^[.,!?;:·।॥،؛؟。、」』》）\]\)]$/.test(t)) { res = res.trimEnd() + t + ' '; }
        else {
            if (res && !res.endsWith(' ') && !res.endsWith('(') && !res.endsWith('[')) res += ' ';
            res += t;
        }
    }
    transcEl.value = res.trim();
}

/**
 * =============================================================================
 * 6. БАЗЫ ЗНАКОВ И ПОЛНЫЙ ПОИСК КАНДИДАТОВ (КУН + ОН ЧТЕНИЯ КАНДЗИ В ЯПОНСКОМ!)
 * =============================================================================
 */
const LEXICON_INDEX = {
    ZH: [], JA: [], AKK: [], EGY: [], HE: [], AR: [], SA: [], GRC: [], CYR: [], LAT: []
};

let openccS2T = null, openccT2S = null;
const dictSyncState = { loading: false };

function stripToPlain(str) {
    if (!str) return '';
    return String(str)
        .toLowerCase()
        .replace(/[ꜣꜥʾʿ']/g, 'a').replace(/[šś]/g, 'sh').replace(/[ṣ]/g, 's')
        .replace(/[ṭṯ]/g, 't').replace(/[ḏḍ]/g, 'd').replace(/[ḫḥẖ]/g, 'h')
        .replace(/[ĝḡġ]/g, 'g').replace(/[üǖǘǚǜ]/g, 'v')
        .replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

function registerEntries(lang, rows, defaultFreqScore = 100) {
    const target = LEXICON_INDEX[lang];
    for (const row of rows) {
        const [g, r, ks, customFreq, scriptType] = row;
        const cleanR = String(r).replace(/\s*\([A-Za-z0-9]+\)\s*$/, '').split(/\s*[\/·]\s*/)[0].trim();
        if (g && cleanR && !glyphReadingMemory.has(g)) glyphReadingMemory.set(g, cleanR);

        const lowerKeys = ks.map(k => String(k).toLowerCase());
        const plainKeys = [];
        for (const lk of lowerKeys) {
            const p = stripToPlain(lk);
            if (p && !plainKeys.includes(p)) plainKeys.push(p);
            if (lang === 'ZH' && p.includes('v')) {
                const uVar = p.replace(/v/g, 'u');
                if (!plainKeys.includes(uVar)) plainKeys.push(uVar);
            }
        }
        target.push({ g, r, keys: lowerKeys, plainKeys, freq: customFreq ?? defaultFreqScore, sc: scriptType || 'both' });
    }
}

(function initBuiltInAncientAndCoreLexicons() {
    const akkCore = [
        ['𒀭', 'AN / DINGIR / ilum', ['an', 'dingir', 'diĝir', 'ilum', 'ilu'], 500],
        ['𒀭𒌓', 'ᵈUTU / Šamaš', ['utu', 'dutu', 'shamash', 'šamaš', 'samas'], 480],
        ['𒌓', 'UD / ūmum', ['ud', 'u4', 'umu', 'umum', 'babbar'], 470],
        ['𒀭𒈹', 'ᵈINANNA / Ištar', ['inanna', 'ishtar', 'ištar'], 460],
        ['𒀭𒄑𒉋𒂵𒈨𒌍', 'Gilgameš', ['gilgamesh', 'gilgames', 'bilgames'], 450],
        ['𒀀', 'a / mû', ['a', 'mu', 'mû'], 490],
        ['𒀀𒈨𒌍', 'A.MEŠ / mû', ['amesh', 'mu'], 450],
        ['𒈗', 'LUGAL / šarrum', ['lugal', 'sharrum', 'šarrum', 'sharru'], 490],
        ['𒂍', 'É / bītum', ['e2', 'bitum', 'bītum', 'bitu'], 485],
        ['𒂍𒃲', 'É.GAL / ēkallum', ['egal', 'ekallum', 'ēkallum'], 460],
        ['𒂗', 'EN / bēlum', ['en', 'belum', 'bēlum'], 470],
        ['𒊩𒌆', 'NIN / bēltum', ['nin', 'eresh', 'ereš', 'beltum'], 460],
        ['𒇽', 'LÚ / awīlum', ['lu2', 'lu', 'awilum', 'awīlum'], 475],
        ['𒊩', 'MUNUS / sinništum', ['munus', 'sal', 'sinnishtum'], 465],
        ['𒂼', 'AMA / ummum', ['ama', 'ummum'], 455],
        ['𒀜', 'AD / abum', ['ad', 'abum'], 455],
        ['𒌉', 'DUMU / mārum', ['dumu', 'tur', 'marum', 'mārum'], 465],
        ['𒆳', 'KUR / mātum', ['kur', 'matum', 'mātum', 'shadum'], 480],
        ['𒆠', 'KI / erṣetum', ['ki', 'ersetum', 'erṣetum'], 475],
        ['𒌷', 'URU / ālum', ['uru', 'alum', 'ālum'], 470],
        ['𒆍𒀭𒊏𒆠', 'Bābilim', ['babilim', 'babylon', 'kadingirra'], 465],
        ['𒄑', 'GIŠ / iṣum', ['gish', 'giš', 'gesh', 'ĝeš'], 460],
        ['𒆪', 'TUKUL / kakkum', ['tukul', 'ku', 'kakkum'], 450],
        ['𒁾', 'DUB / ṭuppum', ['dub', 'tuppum', 'ṭuppum'], 455],
        ['𒁾𒊬', 'DUB.SAR / ṭupšarrum', ['dubsar', 'tupsarrum'], 450],
        ['𒆬𒄀', 'KU₃.GI / ḫurāṣum', ['kugi', 'hurasum', 'ḫurāṣum'], 450],
        ['𒆬𒌓', 'KU₃.BABBAR / kaspum', ['kubabbar', 'kaspum'], 450],
        ['𒅆', 'IGI / īnum', ['igi', 'shi', 'ši', 'inum', 'īnum'], 455],
        ['𒊮', 'ŠÀ / libbum', ['sha3', 'ša3', 'libbum'], 455],
        ['𒋗', 'ŠU / qātum', ['shu', 'šu', 'qatum', 'qātum'], 460],
        ['𒃲', 'GAL / rabûm', ['gal', 'rabum', 'rabûm'], 465],
        ['𒁀','ba',['ba'],440],['𒁉','bi',['bi'],440],['𒁍','bu',['bu','pu'],440],
        ['𒁕','da',['da','ṭa'],440],['𒁲','di',['di','ṭi'],440],['𒁺','du',['du','gub'],440],
        ['𒂊','e',['e'],440],['𒂵','ga',['ga'],440],['𒄀','gi',['gi'],440],['𒄖','gu',['gu'],440],
        ['𒄩','ḫa',['ha','ḫa'],440],['𒄭','ḫi',['hi','ḫi','ṭābum'],440],['𒄷','ḫu',['hu','ḫu'],440],
        ['𒄿','i',['i'],440],['𒅁','ib',['ib','ip'],430],['𒅅','ig',['ig','ik'],430],
        ['𒅋','il',['il'],430],['𒅎','im',['im'],435],['𒅔','in',['in','ina'],440],
        ['𒅕','ir',['ir','er'],435],['𒅖','iš',['ish','iš'],435],['𒅗','ka',['ka','inim','pûm'],445],
        ['𒆍','ka₂',['ka2','babum'],435],['𒆷','la',['la','lā'],445],['𒇷','li',['li'],435],
        ['𒇻','lu',['lu','udu'],440],['𒈝','lum',['lum'],435],['𒈠','ma',['ma'],445],
        ['𒈨','me',['me'],440],['𒎌','meš',['mesh','meš'],445],['𒈪','mi',['mi','mūšum'],440],
        ['𒈬','mu',['mu','šumum'],445],['𒈾','na',['na','ana'],445],['𒉈','ne',['ne','izi'],435],
        ['𒉌','ni',['ni','šamnum'],445],['𒉡','nu',['nu','ul'],440],['𒉺','pa',['pa'],440],
        ['𒉿','pi',['pi','wa','uznum'],435],['𒊏','ra',['ra'],440],['𒊑','ri',['ri'],440],
        ['𒊒','ru',['ru'],440],['𒊓','sa',['sa'],440],['𒊕','saĝ',['sag','saĝ','qaqqadum'],440],
        ['𒊬','sar',['sar','šaṭārum'],435],['𒊭','ša',['sha','ša'],450],['𒊺','še',['she','še'],440],
        ['𒋛','si',['si'],440],['𒋢','su',['su'],440],['𒋫','ta',['ta','ištu'],440],
        ['𒋼','te',['te'],435],['𒋾','ti',['ti','balāṭum'],445],['𒌅','tu',['tu'],440],
        ['𒌈','tum',['tum'],440],['𒌋','u',['u'],450],['𒌑','u₂',['u2','šammum'],435],
        ['𒌝','um',['um'],440],['𒌦','un',['un','nišū'],435],['𒌨','ur',['ur'],435],
        ['𒍑','uš',['ush','uš','zikarum'],435],['𒍝','za',['za','ṣa'],440],['𒍣','zi',['zi','napištum'],440],
        ['𒍪','zu',['zu','nēmequm'],440]
    ];
    registerEntries('AKK', akkCore, 400);
    for (let cp = 0x12000; cp <= 0x12543; cp++) {
        const ch = String.fromCodePoint(cp);
        const hexKey = 'u' + cp.toString(16);
        LEXICON_INDEX.AKK.push({ g: ch, r: hexKey.toUpperCase(), keys: [hexKey], plainKeys: [hexKey], freq: 10, sc: 'both' });
    }

    const egyCore = [
        ['𓄿','ꜣ',['a','ꜣ','3','g1','alef'],500],['𓇋','j',['j','i','m17'],500],['𓇌','y',['y','ii','m17a'],490],
        ['𓂝','ꜥ',['a','ꜥ','d36','ayin'],500],['𓅱','w',['w','u','g43'],500],['𓃀','b',['b','d58'],500],
        ['𓊪','p',['p','q3'],500],['𓆑','f',['f','i9'],500],['𓅓','m',['m','g17'],500],
        ['𓈖','n',['n','n35'],500],['𓂋','r',['r','d21'],500],['𓉔','h',['h','o4'],495],
        ['𓎛','ḥ',['h','ḥ','v28'],500],['𓐍','ḫ',['kh','x','ḫ','aa1'],495],['𓄡','ẖ',['kh','x','ẖ','f32'],490],
        ['𓊃','z',['z','s','o34'],495],['𓋴','s',['s','s29'],500],['𓈙','š',['sh','š','n37'],495],
        ['𓈎','q',['q','n29'],495],['𓎡','k',['k','v31'],500],['𓎼','g',['g','w11'],495],
        ['𓏏','t',['t','x1'],500],['𓍿','ṯ',['tj','ṯ','v13'],495],['𓂧','d',['d','d46'],500],['𓆓','ḏ',['dj','ḏ','i10'],500],
        ['𓋹','ꜥnḫ',['ankh','ꜥnḫ','anh','s34'],490],['𓄤','nfr',['nfr','nefer','f35'],490],
        ['𓊹','nṯr',['ntr','nṯr','netjer','r8'],490],['𓇳','rꜥ',['ra','rꜥ','re','hrw','n5'],490],
        ['𓉐','pr',['pr','per','o1'],490],['𓊵','ḥtp',['htp','ḥtp','hotep','r4'],485],
        ['𓎟','nb',['nb','neb','v30'],490],['𓋞','nbw',['nbw','nebu','s12'],480],
        ['𓁹','jr',['jr','ir','jrt','irt','d4'],490],['𓂀','wḏꜣt',['wdjat','wḏꜣt','d10'],480],
        ['𓄣','jb',['jb','ib','f34'],485],['𓇯','pt',['pt','pet','n1'],485],['𓇾','tꜣ',['ta','tꜣ','n16'],485],
        ['𓈗','mw',['mw','mu','n35a'],485],['𓈘','jtrw',['itrw','jtrw','n36'],480],
        ['𓇼','sbꜣ',['sba','sbꜣ','dwa','n14'],480],['𓇹','jꜥḥ',['iah','jah','jꜥḥ','n11'],480],
        ['𓅃','ḥr',['hor','hr','ḥr','g5'],485],['𓁷','ḥr',['hr','ḥr','d2'],480],
        ['𓀀','z',['a1','rmt'],485],['𓁐','zt',['b1','zt','hmt'],485],['𓏞','zẖꜣ',['ssh','sš','zẖꜣ','y3'],480],
        ['𓏛','mḏꜣt',['mdjat','y1'],480],['𓌉','ḥḏ',['hd','ḥḏ','t3'],480],['𓊨','st',['st','wsjr','q1'],485],
        ['𓆣','ḫpr',['khpr','ḫpr','kheper','l1'],485],['𓇓','nsw',['nsw','sw','m23'],485],
        ['𓆤','bjt',['bjt','bit','l2'],480],['𓊖','njwt',['njwt','niwt','o49'],480],
        ['𓂋𓈖','rn',['rn','ren'],475],['𓆓𓂧','ḏd',['dd','ḏd','djed'],475],
        ['𓄔𓅓','sḏm',['sdm','sḏm'],475],['𓊹𓌃𓏪','mdw-nṯr',['mdwntr','mdwnṯr'],475],
        ['𓇓𓏏𓆤𓏏','nsw-bjty',['nswbjty'],475],['𓊨𓁹𓀭','wsjr',['wsjr','wsir','osiris'],475]
    ];
    registerEntries('EGY', egyCore, 450);

    const gardinerRanges = [
        ['A',0x13000,0x1304F],['B',0x13050,0x13059],['C',0x1305A,0x13075],['D',0x13076,0x130D1],
        ['E',0x130D2,0x130FD],['F',0x130FE,0x1313E],['G',0x1313F,0x1317E],['H',0x1317F,0x13187],
        ['I',0x13188,0x1319A],['K',0x1319B,0x131A2],['L',0x131A3,0x131AC],['M',0x131AD,0x131EE],
        ['N',0x131EF,0x1321F],['NL',0x13220,0x13235],['NU',0x13236,0x1324F],['O',0x13250,0x1329A],
        ['P',0x1329B,0x132A7],['Q',0x132A8,0x132AE],['R',0x132AF,0x132D0],['S',0x132D1,0x13306],
        ['T',0x13307,0x13332],['U',0x13333,0x13361],['V',0x13362,0x133AE],['W',0x133AF,0x133CF],
        ['X',0x133D0,0x133DA],['Y',0x133DB,0x133E3],['Z',0x133E4,0x1340C],['Aa',0x1340D,0x1342E]
    ];
    for (const [sec, sCp, eCp] of gardinerRanges) {
        let num = 1;
        for (let cp = sCp; cp <= eCp; cp++, num++) {
            const ch = String.fromCodePoint(cp);
            const code = `${sec}${num}`;
            LEXICON_INDEX.EGY.push({ g: ch, r: code, keys: [code.toLowerCase()], plainKeys: [code.toLowerCase()], freq: 30, sc: 'both' });
        }
    }

    registerEntries('HE', [
        ['שָׁלוֹם','šālôm',['shalom','šalom'],400],['בַּיִת','bayit',['bayit','bait'],390],
        ['מַיִם','mayim',['mayim','maim'],390],['שֶׁמֶשׁ','šemeš',['shemesh'],385],
        ['מֶלֶךְ','meleḵ',['melekh','melek'],390],['אִישׁ','ʾîš',['ish'],385],
        ['אִשָּׁה','ʾiššāh',['ishah','isha'],385],['נַעַר','naʿar',['naar'],375],
        ['זָקֵן','zāqēn',['zaqen','zaken'],375],['נָהָר','nāhār',['nahar'],375],
        ['שָׂדֶה','śādeh',['sade','sadeh'],375],['דֶּרֶךְ','dereḵ',['derekh','derek'],380],
        ['עִיר','ʿîr',['ir'],380],['הֵיכָל','hêḵāl',['hekhal','hekal'],370],
        ['סֵפֶר','sēp̄er',['sefer','sepher'],380],['אֱלֹהִים','ʾĕlōhîm',['elohim'],390],
        ['רוּחַ','rûaḥ',['ruach','ruah'],380],['לֵב','lēḇ',['lev','leb'],385],
        ['אֶרֶץ','ʾereṣ',['erets','eretz'],385],['שָׁמַיִם','šāmayim',['shamayim'],385],
        ['אוֹר','ʾôr',['or'],380],['חַיִּים','ḥayyîm',['hayyim','chayim'],385],
        ['תּוֹרָה','tôrāh',['torah','tora'],380],['טוֹב','ṭôḇ',['tov','tob'],385]
    ]);

    registerEntries('AR', [
        ['سَلَام','salām',['salam','salaam'],400],['مَاء','māʾ',['maa','ma'],395],
        ['شَمْس','šams',['shams'],390],['قَمَر','qamar',['qamar'],385],
        ['بَيْت','bayt',['bayt','bait'],390],['مَلِك','malik',['malik'],385],
        ['كِتَاب','kitāb',['kitab'],395],['قَلَم','qalam',['qalam'],380],
        ['عِلْم','ʿilm',['ilm'],385],['قَلْب','qalb',['qalb'],385],
        ['عَيْن','ʿayn',['ayn','ain'],385],['أَرْض','ʾarḍ',['ard'],385],
        ['سَمَاء','samāʾ',['sama','samaa'],385],['نَار','nār',['nar'],380],
        ['بَحْر','baḥr',['bahr'],380],['نَهْر','nahr',['nahr'],380],
        ['مَدِينَة','madīnah',['madina'],380],['طَرِيق','ṭarīq',['tariq'],380],
        ['حَيَاة','ḥayāh',['hayah','hayat'],385],['نُور','nūr',['nur','noor'],385],
        ['اللّٰه','Allāh',['allah'],400]
    ]);

    registerEntries('SA', [
        ['अहम्','aham',['aham'],400],['विद्या','vidyā',['vidya','vidyā'],395],
        ['अविद्या','avidyā',['avidya'],385],['उपनिषद्','upaniṣad',['upanishad'],385],
        ['ऋग्वेद','ṛgveda',['rigveda','rgveda'],385],['जल','jala',['jala'],390],
        ['अग्नि','agni',['agni'],390],['सूर्य','sūrya',['surya'],390],
        ['गृह','gṛha',['griha','grha'],385],['देव','deva',['deva'],390],
        ['आत्मन्','ātman',['atman','atma'],395],['ब्रह्मन्','brahman',['brahman'],390],
        ['धर्म','dharma',['dharma'],400],['कर्मन्','karman',['karma'],395],
        ['योग','yoga',['yoga'],395],['मनस्','manas',['manas'],385],
        ['हृदय','hṛdaya',['hridaya'],385],['सत्य','satya',['satya'],390],
        ['शान्ति','śānti',['shanti'],390],['नमस्ते','namaste',['namaste'],400],
        ['गुरु','guru',['guru'],390],['प्राण','prāṇa',['prana'],385],['ओम्','oṃ',['om','aum'],410]
    ]);

    // Японский: одновременно КУННЫЕ и ОННЫЕ чтения для каждого кандзи!
    registerEntries('JA', [
        ['私','watashi · SHI',['watashi','watasi','shi','si'],980],
        ['人','hito · JIN / NIN',['hito','jin','nin'],978],
        ['日','hi / bi · NICHI / JITSU',['hi','bi','ka','nichi','jitsu'],975],
        ['水','mizu · SUI',['mizu','sui'],970],
        ['本','moto · HON',['hon','moto'],965],
        ['家','ie / ya · KA / KE',['ie','uchi','ya','ka','ke'],960],
        ['心','kokoro · SHIN',['kokoro','shin'],958],
        ['道','michi · DŌ',['michi','dou','do'],955],
        ['山','yama · SAN / ZAN',['yama','san','zan'],952],
        ['川','kawa · SEN',['kawa','sen'],948],
        ['月','tsuki · GETSU / GATSU',['tsuki','getsu','gatsu'],950],
        ['火','hi · KA',['hi','ho','ka'],945],
        ['木','ki / ko · MOKU / BOKU',['ki','ko','moku','boku'],945],
        ['金','kane · KIN / KON',['kane','kana','kin','kon'],942],
        ['土','tsuchi · DO / TO',['tsuchi','do','to'],938],
        ['空','sora / a(ku) · KŪ',['sora','aku','kara','kuu','ku'],940],
        ['風','kaze · FŪ',['kaze','kaza','fuu','fu'],935],
        ['雨','ame / ama · U',['ame','ama','u'],935],
        ['神','kami · SHIN / JIN',['kami','kan','shin','jin'],932],
        ['王','Ō',['ou','o'],925],
        ['天','ame / ama · TEN',['ten','ame','ama'],930],
        ['地','CHI / JI',['chi','ji'],930],
        ['海','umi · KAI',['umi','kai'],935],
        ['花','hana · KA',['hana','ka'],935],
        ['草','kusa · SŌ',['kusa','sou','so'],928],
        ['犬','inu · KEN',['inu','ken'],928],
        ['猫','neko · BYŌ',['neko','byou'],928],
        ['鳥','tori · CHŌ',['tori','chou','cho'],928],
        ['魚','sakana / uo · GYO',['sakana','uo','gyo'],928],
        ['馬','uma · BA',['uma','ma','ba'],925],
        ['牛','ushi · GYŪ',['ushi','gyuu','gyu'],925],
        ['父','chichi · FU',['chichi','fu'],930],
        ['母','haha · BO',['haha','bo'],930],
        ['子','ko · SHI / SU',['ko','shi','su'],938],
        ['女','onna / me · JO / NYO',['onna','me','jo','nyo'],932],
        ['男','otoko · DAN / NAN',['otoko','dan','nan'],932],
        ['目','me · MOKU',['me','ma','moku','boku'],935],
        ['手','te · SHU',['te','ta','shu'],938],
        ['口','kuchi · KŌ / KU',['kuchi','kou','ku'],935],
        ['耳','mimi · JI',['mimi','ji'],925],
        ['足','ashi / ta(riru) · SOKU',['ashi','tariru','tasu','soku'],930],
        ['生','i(kiru) / u(mareru) / nama · SEI / SHŌ',['ikiru','umareru','umu','nama','haeru','sei','shou','sho'],955],
        ['学','mana(bu) · GAKU',['manabu','gaku'],948],
        ['校','KŌ',['kou','ko'],935],
        ['先','saki · SEN',['saki','sen'],945],
        ['年','toshi · NEN',['toshi','nen'],950],
        ['時','toki · JI',['toki','ji'],950],
        ['間','aida / ma · KAN / KEN',['aida','ma','kan','ken'],948],
        ['国','kuni · KOKU',['kuni','koku'],948],
        ['語','kata(ru) · GO',['kataru','katari','go'],945],
        ['言','i(u) / koto · GEN / GON',['iu','koto','gen','gon'],948],
        ['食','ta(beru) / ku(u) · SHOKU',['taberu','kuu','shoku'],945],
        ['飲','no(mu) · IN',['nomu','in'],938],
        ['見','mi(ru) · KEN',['miru','mieru','miseru','ken'],950],
        ['聞','ki(ku) · BUN / MON',['kiku','kikoeru','bun','mon'],942],
        ['読','yo(mu) · DOKU / TOKU',['yomu','doku','toku'],940],
        ['書','ka(ku) · SHO',['kaku','sho'],945],
        ['話','hana(su) / hanashi · WA',['hanasu','hanashi','wa'],945],
        ['行','i(ku) / yu(ku) / okona(u) · KŌ / GYŌ',['iku','yuku','okonau','kou','gyou'],952],
        ['来','ku(ru) / ki · RAI',['kuru','kitaru','ki','rai'],952],
        ['出','de(ru) / da(su) · SHUTSU',['deru','dasu','shutsu'],948],
        ['入','hai(ru) / i(ru) · NYŪ',['hairu','iru','ireru','nyuu','nyu'],948],
        ['大','ō(kii) · DAI / TAI',['ookii','oo','dai','tai'],955],
        ['小','chii(sai) / ko / o · SHŌ',['chiisai','ko','o','shou','sho'],948],
        ['高','taka(i) · KŌ',['takai','taka','kou'],942],
        ['新','atara(shii) / nii · SHIN',['atarashii','arata','nii','shin'],942],
        ['古','furu(i) · KO',['furui','furu','ko'],935],
        ['明','aka(rui) / a(keru) · MEI / MYŌ',['akarui','akeru','mei','myou'],938],
        ['白','shiro(i) · HAKU / BYAKU',['shiro','shiroi','haku','byaku'],935],
        ['黒','kuro(i) · KOKU',['kuro','kuroi','koku'],932],
        ['赤','aka(i) · SEKI / SHAKU',['aka','akai','seki','shaku'],932],
        ['青','ao(i) · SEI / SHŌ',['ao','aoi','sei','shou'],932],
        ['言葉','kotoba',['kotoba'],940],['日本語','Nihongo',['nihongo'],950],
        ['漢字','kanji',['kanji'],935],['元気','genki',['genki'],935],
        ['子ども','kodomo',['kodomo'],930],['会社','kaisha',['kaisha'],935],
        ['古池','furuike',['furuike'],900],['蛙','kawazu / kaeru',['kawazu','kaeru'],900],
        ['音','oto / ne · ON / IN',['oto','ne','on','in'],935]
    ]);

    registerEntries('ZH', [
        ['的','de',['de'],1000,'both'],['是','shì',['shi','shi4','shì'],995,'both'],
        ['不','bù',['bu','bu4','bù'],992,'both'],['了','le',['le'],990,'both'],
        ['在','zài',['zai','zai4','zài'],988,'both'],['人','rén',['ren','ren2','rén'],986,'both'],
        ['我','wǒ',['wo','wo3','wǒ'],985,'both'],['有','yǒu',['you','you3','yǒu'],984,'both'],
        ['他','tā',['ta','ta1','tā'],982,'both'],['这','zhè',['zhe','zhe4','zhè'],980,'simp'],
        ['這','zhè',['zhe','zhe4','zhè'],980,'trad'],['中','zhōng',['zhong','zhong1','zhōng'],978,'both'],
        ['大','dà',['da','da4','dà'],976,'both'],['来','lái',['lai','lai2','lái'],975,'simp'],
        ['來','lái',['lai','lai2','lái'],975,'trad'],['上','shàng',['shang','shang4','shàng'],974,'both'],
        ['国','guó',['guo','guo2','guó'],973,'simp'],['國','guó',['guo','guo2','guó'],973,'trad'],
        ['个','gè',['ge','ge4','gè'],972,'simp'],['個','gè',['ge','ge4','gè'],972,'trad'],
        ['说','shuō',['shuo','shuo1','shuō'],970,'simp'],['說','shuō',['shuo','shuo1','shuō'],970,'trad'],
        ['们','men',['men'],969,'simp'],['們','men',['men'],969,'trad'],
        ['为','wéi',['wei','wei2','wei4','wéi'],968,'simp'],['為','wéi',['wei','wei2','wei4','wéi'],968,'trad'],
        ['子','zǐ',['zi','zi3','zǐ'],966,'both'],['你','nǐ',['ni','ni3','nǐ'],965,'both'],
        ['好','hǎo',['hao','hao3','hǎo'],964,'both'],['水','shuǐ',['shui','shui3','shuǐ'],962,'both'],
        ['日','rì',['ri','ri4','rì'],958,'both'],['月','yuè',['yue','yue4','yuè'],956,'both'],
        ['山','shān',['shan','shan1','shān'],954,'both'],['天','tiān',['tian','tian1','tiān'],958,'both'],
        ['道','dào',['dao','dao4','dào'],955,'both'],['心','xīn',['xin','xin1','xīn'],955,'both'],
        ['王','wáng',['wang','wang2','wáng'],952,'both'],['家','jiā',['jia','jia1','jiā'],954,'both'],
        ['学','xué',['xue','xue2','xué'],952,'simp'],['學','xué',['xue','xue2','xué'],952,'trad'],
        ['语','yǔ',['yu','yu3','yǔ'],948,'simp'],['語','yǔ',['yu','yu3','yǔ'],948,'trad'],
        ['清','qīng',['qing','qing1','qīng'],940,'both'],['青','qīng',['qing','qing1','qīng'],938,'both'],
        ['情','qíng',['qing','qing2','qíng'],944,'both'],['晴','qíng',['qing','qing2','qíng'],930,'both'],
        ['请','qǐng',['qing','qing3','qǐng'],946,'simp'],['請','qǐng',['qing','qing3','qǐng'],946,'trad'],
        ['龙','lóng',['long','long2','lóng'],940,'simp'],['龍','lóng',['long','long2','lóng'],940,'trad'],
        ['书','shū',['shu','shu1','shū'],945,'simp'],['書','shū',['shu','shu1','shū'],945,'trad'],
        ['门','mén',['men','men2','mén'],944,'simp'],['門','mén',['men','men2','mén'],944,'trad'],
        ['风','fēng',['feng','feng1','fēng'],942,'simp'],['風','fēng',['feng','feng1','fēng'],942,'trad'],
        ['车','chē',['che','che1','chē'],942,'simp'],['車','chē',['che','che1','chē'],942,'trad'],
        ['马','mǎ',['ma','ma3','mǎ'],940,'simp'],['馬','mǎ',['ma','ma3','mǎ'],940,'trad'],
        ['鱼','yú',['yu','yu2','yú'],936,'simp'],['魚','yú',['yu','yu2','yú'],936,'trad'],
        ['鸟','niǎo',['niao','niao3','niǎo'],932,'simp'],['鳥','niǎo',['niao','niao3','niǎo'],932,'trad']
    ]);
})();

const DictCacheDB = {
    open() {
        return new Promise((resolve) => {
            if (!window.indexedDB) return resolve(null);
            const req = indexedDB.open('MultilinguaIMEDicts_v4', 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('packs')) db.createObjectStore('packs', { keyPath: 'id' });
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        });
    },
    async get(id) {
        const db = await this.open();
        if (!db) return null;
        return new Promise((resolve) => {
            const req = db.transaction('packs', 'readonly').objectStore('packs').get(id);
            req.onsuccess = () => resolve(req.result ? req.result.rows : null);
            req.onerror = () => resolve(null);
        });
    },
    async set(id, rows) {
        const db = await this.open();
        if (!db) return;
        return new Promise((resolve) => {
            const tx = db.transaction('packs', 'readwrite');
            tx.objectStore('packs').put({ id, rows });
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
    }
};

async function bootstrapOpenDictionaries() {
    dictSyncState.loading = true;
    updateSpacebarDot();

    try {
        for (let t = 0; t < 20 && !window.OpenCC; t++) await new Promise(r => setTimeout(r, 100));
        if (window.OpenCC) {
            openccS2T = window.OpenCC.Converter({ from: 'cn', to: 't' });
            openccT2S = window.OpenCC.Converter({ from: 't', to: 'cn' });
        }

        // 1. Китайский частотный словарь слов (HSK 3.0 + SUBTLEX-CH)
        let zhWords = await DictCacheDB.get('zh_freq_words_v4');
        if (!zhWords) {
            const res = await fetch('https://cdn.jsdelivr.net/gh/drkameleon/complete-hsk-vocabulary@main/complete.min.json');
            if (res.ok) {
                const raw = await res.json();
                zhWords = [];
                for (const e of raw) {
                    const rank = e.q ? Number(e.q) : 8000;
                    const freqScore = Math.max(120, Math.round(970 - Math.log10(rank + 1) * 195));
                    for (const form of (e.f || [])) {
                        const pyT = form.i?.y ? form.i.y.replace(/\s+/g, '').toLowerCase() : '';
                        const pyN = form.i?.n ? form.i.n.replace(/\s+/g, '').toLowerCase() : '';
                        if (!pyT && !pyN) continue;
                        const ks = [pyT, pyN].filter(Boolean);
                        const trad = form.t || e.s;
                        if (trad === e.s) {
                            zhWords.push([e.s, form.i.y || pyN, ks, freqScore, 'both']);
                        } else {
                            zhWords.push([e.s, form.i.y || pyN, ks, freqScore, 'simp']);
                            zhWords.push([trad, form.i.y || pyN, ks, freqScore, 'trad']);
                        }
                    }
                }
                await DictCacheDB.set('zh_freq_words_v4', zhWords);
            }
        }
        if (zhWords) {
            const seen = new Set(LEXICON_INDEX.ZH.map(x => `${x.g}|${x.sc}|${x.keys[0]}`));
            for (const [g, r, ks, fScore, sc] of zhWords) {
                const sig = `${g}|${sc}|${ks[0]}`;
                if (seen.has(sig)) continue;
                seen.add(sig);
                if (!glyphReadingMemory.has(g)) glyphReadingMemory.set(g, r);
                const plainKeys = [];
                ks.forEach(k => {
                    const p = stripToPlain(k);
                    if (p && !plainKeys.includes(p)) plainKeys.push(p);
                    const noN = p.replace(/[1-5]/g, '');
                    if (noN && !plainKeys.includes(noN)) plainKeys.push(noN);
                });
                LEXICON_INDEX.ZH.push({ g, r, keys: ks, plainKeys, freq: fScore, sc });
            }
        }

        // 2. Японский полный словарь кандзи KANJIDIC: индексируем ВСЕ КУННЫЕ (включая корень до окуриганы!) И ВСЕ ОННЫЕ ЧТЕНИЯ!
        let jaKanji = await DictCacheDB.get('ja_kun_on_kanji_v4');
        if (!jaKanji) {
            const resJa = await fetch('https://cdn.jsdelivr.net/gh/davidluzgouveia/kanji-data@master/kanji.json');
            if (resJa.ok) {
                const rawJa = await resJa.json();
                jaKanji = [];
                for (const [kanjiChar, info] of Object.entries(rawJa)) {
                    const kunList = info.readings_kun || [];
                    const onList = info.readings_on || [];
                    if (!kunList.length && !onList.length) continue;

                    const romajiKeys = [];
                    const addKey = (k) => { if (k && !romajiKeys.includes(k)) romajiKeys.push(k); };

                    // Кунъёми: индексируем И полное слово с окуриганой (taberu, atarashii), И чистую основу кандзи до точки (ta, atara)!
                    const kunLabels = [];
                    for (const kun of kunList) {
                        const cleanKun = kun.replace(/^-|-$/g, '');
                        const fullRom = kanaToRomaji(cleanKun.replace(/\./g, ''));
                        addKey(fullRom);
                        if (cleanKun.includes('.')) {
                            const stemRom = kanaToRomaji(cleanKun.split('.')[0]);
                            if (stemRom && stemRom.length >= 1) addKey(stemRom);
                        }
                        if (kunLabels.length < 2 && fullRom) kunLabels.push(fullRom);
                    }

                    // Онъёми: индексируем все онные чтения (SUI, JIN, GAKU, KOU->ko и т.д.)
                    const onLabels = [];
                    for (const on of onList) {
                        const cleanOn = on.replace(/^-|-$/g, '');
                        const onRom = kanaToRomaji(cleanOn);
                        addKey(onRom);
                        // Дополнительно поддерживаем ввод долгого онного чтения без 'u' (kou -> ko, shou -> sho)
                        if (onRom.endsWith('ou') && onRom.length > 2) addKey(onRom.slice(0, -1));
                        if (onLabels.length < 2 && onRom) onLabels.push(onRom.toUpperCase());
                    }

                    if (romajiKeys.length) {
                        let freqScore = 90;
                        if (info.freq) freqScore = Math.max(150, 910 - Math.round((info.freq / 2501) * 720));
                        else if (info.jlpt_new) freqScore = 300 + info.jlpt_new * 80;

                        const dispLabel = [kunLabels.join('/'), onLabels.join('/')].filter(Boolean).join(' · ');
                        jaKanji.push([kanjiChar, dispLabel || romajiKeys[0], romajiKeys, freqScore]);
                    }
                }
                await DictCacheDB.set('ja_kun_on_kanji_v4', jaKanji);
            }
        }
        if (jaKanji) {
            const existingMap = new Map(LEXICON_INDEX.JA.map(x => [x.g, x]));
            for (const [g, r, ks, fScore] of jaKanji) {
                if (existingMap.has(g)) {
                    // Обогащаем существующую запись всеми дополнительными онными и кунными ключами из KANJIDIC
                    const ex = existingMap.get(g);
                    ks.forEach(k => {
                        if (!ex.keys.includes(k)) ex.keys.push(k);
                        if (!ex.plainKeys.includes(k)) ex.plainKeys.push(k);
                    });
                } else {
                    if (!glyphReadingMemory.has(g)) glyphReadingMemory.set(g, ks[0]);
                    LEXICON_INDEX.JA.push({ g, r, keys: ks, plainKeys: ks, freq: fScore, sc: 'both' });
                }
            }
        }

        // 3. Все 20 902 китайских иероглифа Unicode CJK
        let zhChars = await DictCacheDB.get('zh_unihan_20902_v4');
        if (!zhChars) {
            for (let t = 0; t < 25 && !window.pinyinPro; t++) await new Promise(r => setTimeout(r, 120));
            if (window.pinyinPro?.pinyin) {
                zhChars = [];
                for (let start = 0x4E00; start <= 0x9FA5; start += 1024) {
                    const end = Math.min(0x9FA5, start + 1023);
                    let chunk = '';
                    for (let cp = start; cp <= end; cp++) chunk += String.fromCharCode(cp);
                    const tArr = window.pinyinPro.pinyin(chunk, { type: 'array' });
                    const nArr = window.pinyinPro.pinyin(chunk, { type: 'array', toneType: 'num' });
                    for (let k = 0; k < chunk.length; k++) {
                        const ch = chunk[k];
                        if (tArr[k] && tArr[k] !== ch) {
                            let sc = 'both';
                            if (openccS2T && openccT2S) {
                                const toT = openccS2T(ch), toS = openccT2S(ch);
                                if (toT !== ch && toS === ch) sc = 'simp';
                                else if (toS !== ch && toT === ch) sc = 'trad';
                            }
                            zhChars.push([ch, tArr[k], [tArr[k], nArr[k]], sc]);
                        }
                    }
                    await new Promise(r => setTimeout(r, 0));
                }
                await DictCacheDB.set('zh_unihan_20902_v4', zhChars);
            }
        }
        if (zhChars) {
            const seenZh = new Set(LEXICON_INDEX.ZH.filter(x => x.g.length === 1).map(x => `${x.g}|${x.keys[0]}`));
            for (let i = 0; i < zhChars.length; i++) {
                const [g, r, ks, sc] = zhChars[i];
                if (seenZh.has(`${g}|${ks[0]}`)) continue;
                const p0 = stripToPlain(ks[0]);
                const p1 = stripToPlain(ks[1] || '');
                const plainKeys = [p0];
                if (p1 && p1 !== p0) plainKeys.push(p1);
                if (p0.includes('v')) plainKeys.push(p0.replace(/v/g, 'u'));
                LEXICON_INDEX.ZH.push({ g, r, keys: ks, plainKeys, freq: i < 3500 ? 110 : 50, sc: sc || 'both' });
            }
        }
    } catch (err) {
        console.warn('[IME] Локальный режим словарей:', err);
    } finally {
        dictSyncState.loading = false;
        updateSpacebarDot();
        if (state.buffer) updateComposerUI();
    }
}

/**
 * =============================================================================
 * 7. СОСТОЯНИЕ КЛАВИАТУРЫ И ЖИВОЙ ВВОД ХИРАГАНЫ / КАТАКАНЫ ДЛЯ ЯПОНСКОГО
 * =============================================================================
 */
const state = {
    lang: localStorage.getItem('ml_ime_lang_v4') || 'ZH',
    fontIdxByLang: JSON.parse(localStorage.getItem('ml_ime_fonts_v4') || '{}'),
    zhVariant: localStorage.getItem('ml_zh_variant') || 'simp', // 'simp' (简) | 'trad' (繁)
    jaKana: localStorage.getItem('ml_ja_kana_v4') || 'hira',    // 'hira' (あ — по умолчанию!) | 'kata' (ア)
    buffer: '',
    liveJaSpan: null, // Текущий живой фрагмент хираганы/катаканы в тексте, который можно заменить на кандзи из строки кандидатов
    shift: false,
    capsLock: false,
    lastShiftTap: 0,
    activeEgyQuad: null,
    candidates: [],
    drawerOpen: false,
    pressTimer: null,
    popupOptions: [],
    popupHighlightIdx: -1
};

if (!LANGUAGES[state.lang]) state.lang = 'ZH';
if (state.jaKana !== 'hira' && state.jaKana !== 'kata') state.jaKana = 'hira';

function isUpperCaseActive() {
    return Boolean(state.shift ^ state.capsLock);
}

function searchCandidates(lang, rawInput, maxResults = 90) {
    const q = rawInput.trim().toLowerCase();
    if (!q) return [];

    const qPlain = stripToPlain(q);
    const dynamicSynth = [];

    if (lang === 'SA') {
        const deva = iastToDevanagari(q);
        if (deva) dynamicSynth.push({ g: deva, r: q, freq: 420 });
    } else if (lang === 'HE') {
        const hebVoc = phoneticToHebrew(q, true);
        const hebPl = phoneticToHebrew(q, false);
        if (hebVoc) dynamicSynth.push({ g: hebVoc, r: q, freq: 410 });
        if (hebPl && hebPl !== hebVoc) dynamicSynth.push({ g: hebPl, r: q, freq: 405 });
    } else if (lang === 'AR') {
        const arPl = phoneticToArabic(q, false);
        const arVoc = phoneticToArabic(q, true);
        if (arPl) dynamicSynth.push({ g: arPl, r: q, freq: 410 });
        if (arVoc && arVoc !== arPl) dynamicSynth.push({ g: arVoc, r: q, freq: 405 });
    }

    const list = LEXICON_INDEX[lang] || [];
    const matches = [];

    for (let i = 0; i < list.length; i++) {
        const entry = list[i];
        if (lang === 'ZH' && entry.sc !== 'both' && entry.sc !== state.zhVariant) continue;

        let matchTier = 0;
        let lenPenalty = 0;

        for (let k = 0; k < entry.keys.length; k++) {
            const key = entry.keys[k];
            if (key === q) { matchTier = 3; lenPenalty = 0; break; }
            if (key.startsWith(q) && matchTier < 1) {
                matchTier = 1;
                lenPenalty = Math.min(300, (key.length - q.length) * 60);
            }
        }

        if (matchTier < 2 && qPlain.length > 0) {
            for (let k = 0; k < entry.plainKeys.length; k++) {
                const pk = entry.plainKeys[k];
                if (pk === qPlain) { matchTier = 2; lenPenalty = 0; break; }
                if (pk.startsWith(qPlain) && matchTier < 1) {
                    matchTier = 1;
                    lenPenalty = Math.min(300, (pk.length - qPlain.length) * 60);
                }
            }
        }

        if (matchTier > 0) {
            const totalScore = matchTier * 10000 + (entry.freq || 100) - lenPenalty;
            matches.push({ entry, score: totalScore });
        }
    }

    // В японском режиме в самом конце списка кандидатов также предлагаем альтернативную азбуку (катакану при хирагане и наоборот)
    if (lang === 'JA') {
        const altKana = romajiToKanaLive(q, state.jaKana === 'hira', true);
        if (altKana) matches.push({ entry: { g: altKana, r: state.jaKana === 'hira' ? 'カタカナ' : 'ひらがな', freq: 500 }, score: 19500 });
    }

    for (const dyn of dynamicSynth) {
        matches.push({ entry: dyn, score: 20000 + dyn.freq });
    }

    matches.sort((a, b) => b.score - a.score);

    const unique = [];
    const seen = new Set();
    for (let i = 0; i < matches.length && unique.length < maxResults; i++) {
        let glyph = matches[i].entry.g;
        if (lang === 'ZH' && state.zhVariant === 'trad' && openccS2T && matches[i].entry.sc === 'both') {
            glyph = openccS2T(glyph);
        }
        if (!seen.has(glyph)) {
            seen.add(glyph);
            unique.push({ g: glyph, r: matches[i].entry.r });
        }
    }
    return unique;
}

/**

/**
 * =============================================================================
 * 8. ВСТРАИВАЕМЫЙ МОДУЛЬ КЛАВИАТУРЫ ДЛЯ MULTILINGUA (window.SmartKeyboard)
 * Поддерживает привязку к любому полю слова/фразы + параллельному полю транскрипции,
 * выдвижную панель (drawer) внутри #app без выхода за пределы ширины экрана смартфона!
 * =============================================================================
 */
let editorEl = null;
let transcEl = null;
let targetWordInput = null;
let targetTranscInput = null;
let onChangeCallback = null;
let drawerRootEl = null;
let bufferLineEl = null;
let bufferTextEl = null;
let quadStatusEl = null;
let trackEl = null;
let drawerEl = null;
let expandBtn = null;
let kbEl = null;
let popupEl = null;
let customFontInput = null;
let isInternalDomUpdate = false;
let isDrawerVisible = false;

function mapAppLangToImeCode(appLangId) {
    if (!appLangId) return state.lang || 'ZH';
    const up = String(appLangId).trim().toUpperCase();
    if (LANGUAGES[up]) return up;
    if (['EN', 'DE', 'FR', 'IT', 'ES', 'LA', 'PT', 'PL', 'CS'].includes(up)) return 'LAT';
    if (['RU', 'OCS', 'CU', 'UK', 'BE', 'SR', 'BG'].includes(up)) return 'CYR';
    if (['EL', 'GRE'].includes(up)) return 'GRC';
    if (['HI', 'SAN'].includes(up)) return 'SA';
    if (['SUM', 'HIT'].includes(up)) return 'AKK';
    if (['HEB', 'IW'].includes(up)) return 'HE';
    if (['ARA'].includes(up)) return 'AR';
    if (['JPN', 'JP'].includes(up)) return 'JA';
    if (['CHN', 'CN', 'WEN'].includes(up)) return 'ZH';
    return 'LAT';
}

function ensureImeDomMounted() {
    if (drawerRootEl && document.body.contains(drawerRootEl)) return;

    const host = document.getElementById('app') || document.body;

    drawerRootEl = document.createElement('div');
    drawerRootEl.id = 'ml-ime-drawer-root';
    drawerRootEl.className = 'ml-ime-drawer hidden';
    drawerRootEl.dataset.lang = state.lang;

    drawerRootEl.innerHTML = `
        <div class="ml-ime-top-handle">
            <div id="ml-ime-live-mirror" class="ml-ime-live-mirror" contenteditable="true" spellcheck="false"></div>
            <button type="button" id="ml-ime-close-btn" class="ml-ime-close-btn" title="Скрыть клавиатуру (Esc)">▾</button>
        </div>

        <div class="ime-composer-bar">
            <div id="ml-ime-buffer-line" class="buffer-line empty">
                <span id="ml-ime-buffer-phonetic" class="buffer-phonetic"></span>
                <span id="ml-ime-quad-pill" class="quad-status-pill hidden" title="Завершить квадрат"></span>
            </div>
            <div class="candidates-bar">
                <div id="ml-ime-candidates-track" class="candidates-track"></div>
                <button type="button" id="ml-ime-expand-btn" class="expand-btn hidden" title="Все варианты">▾</button>
            </div>
            <div id="ml-ime-candidates-drawer" class="candidates-grid-drawer hidden"></div>
        </div>

        <div id="ml-ime-keyboard" class="keyboard"></div>
    `;

    host.appendChild(drawerRootEl);

    if (!popupEl || !document.body.contains(popupEl)) {
        popupEl = document.createElement('div');
        popupEl.id = 'ml-ime-floating-popup';
        popupEl.className = 'floating-popup hidden';
        document.body.appendChild(popupEl);
    }

    if (!customFontInput || !document.body.contains(customFontInput)) {
        customFontInput = document.createElement('input');
        customFontInput.type = 'file';
        customFontInput.accept = '.ttf,.otf,.woff,.woff2';
        customFontInput.style.display = 'none';
        document.body.appendChild(customFontInput);

        customFontInput.addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
                const buf = await file.arrayBuffer();
                const familyName = 'UserFont_' + Date.now();
                const face = new FontFace(familyName, buf);
                await face.load();
                document.fonts.add(face);
                const cfg = LANGUAGES[state.lang];
                cfg.fonts.push({ name: `📁 ${file.name}`, css: `'${familyName}', serif` });
                state.fontIdxByLang[state.lang] = cfg.fonts.length - 1;
                applyLanguageTypography();
                updateComposerUI();
                renderKeyboard();
            } catch (err) {
                if (window.UI?.toast) window.UI.toast('Ошибка шрифта: ' + err.message, 'error');
            }
        });
    }

    editorEl = drawerRootEl.querySelector('#ml-ime-live-mirror');
    bufferLineEl = drawerRootEl.querySelector('#ml-ime-buffer-line');
    bufferTextEl = drawerRootEl.querySelector('#ml-ime-buffer-phonetic');
    quadStatusEl = drawerRootEl.querySelector('#ml-ime-quad-pill');
    trackEl = drawerRootEl.querySelector('#ml-ime-candidates-track');
    drawerEl = drawerRootEl.querySelector('#ml-ime-candidates-drawer');
    expandBtn = drawerRootEl.querySelector('#ml-ime-expand-btn');
    kbEl = drawerRootEl.querySelector('#ml-ime-keyboard');

    drawerRootEl.querySelector('#ml-ime-close-btn').onclick = () => closeImeDrawer();
    quadStatusEl.onclick = () => finalizeActiveEgyptianQuadrat();

    expandBtn.onclick = () => {
        state.drawerOpen = !state.drawerOpen;
        drawerEl.classList.toggle('hidden', !state.drawerOpen);
        expandBtn.textContent = state.drawerOpen ? '▴' : '▾';
    };

    editorEl.addEventListener('copy', (e) => handleClipboardCopyOrCut(e, false));
    editorEl.addEventListener('cut', (e) => handleClipboardCopyOrCut(e, true));
    editorEl.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData || window.clipboardData).getData('text/plain');
        if (!pasted) return;
        finalizeJapaneseLiveSpan();
        if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
        const tokens = parseEgyptianQuadratsFromString(pasted);
        for (const tok of tokens) {
            if (tok.type === 'text') insertNodeOrTextAtCaret(tok.value);
            else insertNodeOrTextAtCaret(createQuadSpanElement(tok));
        }
        pushMirrorToTargetInputs();
    });

    editorEl.addEventListener('input', () => {
        if (!isInternalDomUpdate && state.liveJaSpan && !editorEl.contains(state.liveJaSpan)) {
            state.liveJaSpan = null;
            state.buffer = '';
            updateComposerUI();
        }
        checkAndUpgradeEgyptianGrouping();
        pushMirrorToTargetInputs();
    });

    editorEl.addEventListener('pointerdown', () => {
        if (state.lang === 'JA' && state.liveJaSpan) finalizeJapaneseLiveSpan();
    });
}

// Переопределяем чтение текста и синхронизацию с внешними инпутами формы Multilingua
function getMirrorPlainUnicodeText() {
    if (!editorEl) return '';
    let out = '';
    editorEl.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) out += node.nodeValue;
        else if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.dataset && node.dataset.unicode) out += node.dataset.unicode;
            else if (node.tagName === 'BR') out += '\n';
            else out += node.innerText || node.textContent || '';
        }
    });
    return out;
}

function computeTranscriptionForString(text) {
    if (!text || !text.trim()) return '';
    if (state.lang === 'GRC') return transcribeGreekErasmian(text);
    if (state.lang === 'LAT') return '';
    if (state.lang === 'CYR') {
        let out = '';
        for (const ch of Array.from(text)) {
            if (/^[\u0483-\u0487]$/.test(ch)) continue;
            const low = ch.toLowerCase();
            if (low in CYR_TRANSC_MAP) {
                const tr = CYR_TRANSC_MAP[low];
                out += (ch !== low && tr) ? tr[0].toUpperCase() + tr.slice(1) : tr;
            } else out += ch;
        }
        return out;
    }
    if (state.lang === 'ZH' && window.pinyinPro?.pinyin) {
        return window.pinyinPro.pinyin(text, { nonZh: 'consecutive' }).replace(/\s+/g, ' ').trim();
    }

    const cps = Array.from(text);
    const tokens = [];
    let i = 0;
    while (i < cps.length) {
        const ch = cps[i];
        if (/[\u2062-\u2064\u{13430}-\u{1343F}]/u.test(ch)) { i++; continue; }
        if (/\s/.test(ch)) { tokens.push(' '); i++; continue; }

        let matchedLen = 0, matchedReading = '';
        for (let len = Math.min(9, cps.length - i); len >= 1; len--) {
            const sub = cps.slice(i, i + len).join('');
            if (glyphReadingMemory.has(sub)) {
                matchedLen = len;
                matchedReading = glyphReadingMemory.get(sub);
                break;
            }
        }
        if (matchedLen > 0) {
            tokens.push(matchedReading);
            i += matchedLen;
        } else {
            if (state.lang === 'JA' && /[\u3040-\u30ff]/.test(ch)) {
                let kanaRun = ch;
                while (i + 1 < cps.length && /[\u3040-\u30ff]/.test(cps[i + 1])) kanaRun += cps[++i];
                tokens.push(kanaToRomaji(kanaRun));
            } else {
                tokens.push(ch);
            }
            i++;
        }
    }
    let res = '';
    for (const t of tokens) {
        if (t === ' ') { if (!res.endsWith(' ')) res += ' '; }
        else if (/^[.,!?;:·।॥،؛؟。、」』》）\]\)]$/.test(t)) { res = res.trimEnd() + t + ' '; }
        else {
            if (res && !res.endsWith(' ') && !res.endsWith('(') && !res.endsWith('[')) res += ' ';
            res += t;
        }
    }
    return res.trim();
}

function pushMirrorToTargetInputs() {
    const plain = getMirrorPlainUnicodeText();
    if (targetWordInput) {
        if ('value' in targetWordInput) {
            targetWordInput.value = plain;
        } else {
            targetWordInput.textContent = plain;
        }
        targetWordInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (targetTranscInput && state.lang !== 'LAT') {
        const autoTransc = computeTranscriptionForString(plain);
        targetTranscInput.value = autoTransc;
        targetTranscInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (typeof onChangeCallback === 'function') {
        onChangeCallback(plain);
    }
}

function loadTargetInputIntoMirror() {
    if (!editorEl) return;
    isInternalDomUpdate = true;
    editorEl.innerHTML = '';
    const raw = targetWordInput ? ('value' in targetWordInput ? targetWordInput.value : targetWordInput.textContent) : '';
    if (raw) {
        const tokens = parseEgyptianQuadratsFromString(raw);
        for (const tok of tokens) {
            if (tok.type === 'text') editorEl.appendChild(document.createTextNode(tok.value));
            else editorEl.appendChild(createQuadSpanElement(tok));
        }
    }
    isInternalDomUpdate = false;
    placeCaretAtEnd(editorEl);
}

function placeCaretAtEnd(el) {
    if (!el) return;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

function insertNodeOrTextAtCaret(content) {
    if (!editorEl) return;
    isInternalDomUpdate = true;
    editorEl.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorEl.contains(sel.anchorNode)) {
        placeCaretAtEnd(editorEl);
    }
    const range = window.getSelection().getRangeAt(0);
    range.deleteContents();

    const node = typeof content === 'string' ? document.createTextNode(content) : content;
    range.insertNode(node);
    range.setStartAfter(node);
    range.setEndAfter(node);
    sel.removeAllRanges();
    sel.addRange(range);
    isInternalDomUpdate = false;

    checkAndUpgradeEgyptianGrouping();
    pushMirrorToTargetInputs();
}

function checkAndUpgradeEgyptianGrouping() {
    if (isInternalDomUpdate || !editorEl) return;
    isInternalDomUpdate = true;
    try {
        window.MultilinguaEgyQuad.upgradeTextNodesInContainer(editorEl);
    } finally {
        isInternalDomUpdate = false;
    }
}

const handleClipboardCopyOrCut = (e, isCut = false) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const frag = range.cloneContents();
    let plain = '';
    const walk = (root) => {
        root.childNodes.forEach(n => {
            if (n.nodeType === Node.TEXT_NODE) plain += n.nodeValue;
            else if (n.nodeType === Node.ELEMENT_NODE) {
                if (n.dataset && n.dataset.unicode) plain += n.dataset.unicode;
                else if (n.tagName === 'BR') plain += '\n';
                else walk(n);
            }
        });
    };
    walk(frag);
    if (plain) {
        e.preventDefault();
        e.clipboardData.setData('text/plain', plain);
        if (isCut) {
            isInternalDomUpdate = true;
            range.deleteContents();
            isInternalDomUpdate = false;
            checkAndUpgradeEgyptianGrouping();
            pushMirrorToTargetInputs();
        }
    }
};

function updateJapaneseLiveSpan(finalizeN = false) {
    if (!editorEl) return;
    if (!state.buffer) {
        if (state.liveJaSpan) {
            state.liveJaSpan.remove();
            state.liveJaSpan = null;
        }
        pushMirrorToTargetInputs();
        return;
    }
    const kanaText = romajiToKanaLive(state.buffer, state.jaKana === 'kata', finalizeN);
    isInternalDomUpdate = true;
    if (!state.liveJaSpan || !editorEl.contains(state.liveJaSpan)) {
        const span = document.createElement('span');
        span.style.borderBottom = '1.5px dotted var(--primary-color)';
        state.liveJaSpan = span;
        editorEl.focus();
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || !editorEl.contains(sel.anchorNode)) placeCaretAtEnd(editorEl);
        const range = window.getSelection().getRangeAt(0);
        range.deleteContents();
        range.insertNode(span);
    }
    state.liveJaSpan.textContent = kanaText;
    const r = document.createRange();
    r.setStartAfter(state.liveJaSpan);
    r.collapse(true);
    const s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
    isInternalDomUpdate = false;
    pushMirrorToTargetInputs();
}

function finalizeJapaneseLiveSpan() {
    if (!state.liveJaSpan) return;
    isInternalDomUpdate = true;
    const finalKana = romajiToKanaLive(state.buffer, state.jaKana === 'kata', true);
    const textNode = document.createTextNode(finalKana);
    if (state.liveJaSpan.parentNode) {
        state.liveJaSpan.parentNode.replaceChild(textNode, state.liveJaSpan);
        const r = document.createRange();
        r.setStartAfter(textNode);
        r.collapse(true);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
    }
    state.liveJaSpan = null;
    state.buffer = '';
    isInternalDomUpdate = false;
    updateComposerUI();
    pushMirrorToTargetInputs();
}

function startEgyptianQuadratTemplate(templateId) {
    const tpl = EGY_TEMPLATES[templateId];
    if (!tpl) return;
    if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();

    const span = document.createElement('span');
    span.contentEditable = 'false';
    span.className = `egy-quad-token ${tpl.cssClass} active-template`;
    span.dataset.pat = tpl.cssClass;

    state.activeEgyQuad = { template: tpl, filled: [], readings: [], domNode: span };
    insertNodeOrTextAtCaret(span);
    refreshEgyptianQuadratNode();
    updateQuadStatusBadge();
}

function refreshEgyptianQuadratNode() {
    const q = state.activeEgyQuad;
    if (!q) return;
    const { template, filled, domNode } = q;

    const canvasItems = [];
    for (let i = 0; i < template.slots; i++) {
        if (i < filled.length) canvasItems.push(filled[i]);
        else canvasItems.push({ placeholder: i + 1, isCurrent: i === filled.length });
    }

    isInternalDomUpdate = true;
    domNode.dataset.pat = template.cssClass;
    domNode.dataset.glyphs = filled.join('|');
    paintQuadratOnInlineCanvas(domNode, template.cssClass, canvasItems);
    isInternalDomUpdate = false;

    if (filled.length === template.slots) {
        const unicodeSeq = template.buildUnicode(filled);
        domNode.dataset.unicode = unicodeSeq;
        domNode.dataset.hydrated = '1';
        glyphReadingMemory.set(unicodeSeq, q.readings.join('-'));
        finalizeActiveEgyptianQuadrat();
    } else {
        domNode.dataset.unicode = filled.join('');
    }
}

function finalizeActiveEgyptianQuadrat() {
    if (!state.activeEgyQuad) return;
    isInternalDomUpdate = true;
    const { domNode, template, filled, readings } = state.activeEgyQuad;
    domNode.classList.remove('active-template');

    if (filled.length === 0) {
        domNode.remove();
    } else if (filled.length === 1) {
        const txt = document.createTextNode(filled[0]);
        if (domNode.parentNode) {
            domNode.parentNode.replaceChild(txt, domNode);
            const range = document.createRange();
            range.setStartAfter(txt);
            range.collapse(true);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }
        isInternalDomUpdate = false;
        state.activeEgyQuad = null;
        updateQuadStatusBadge();
        pushMirrorToTargetInputs();
        renderKeyboard();
        return;
    } else if (filled.length < template.slots) {
        const fallbackPat = (template.id === '2top1bot') ? 'pat-h2' : 'pat-v2';
        const joiner = (fallbackPat === 'pat-h2') ? EGY_CTRL.HORZ : EGY_CTRL.VERT;
        const partialSeq = `${filled[0]}${joiner}${filled[1]}`;
        domNode.className = `egy-quad-token ${fallbackPat}`;
        domNode.dataset.pat = fallbackPat;
        domNode.dataset.glyphs = filled.join('|');
        domNode.dataset.unicode = partialSeq;
        domNode.dataset.hydrated = '1';
        glyphReadingMemory.set(partialSeq, readings.join('-'));
        paintQuadratOnInlineCanvas(domNode, fallbackPat, filled);
    } else {
        domNode.dataset.hydrated = '1';
        paintQuadratOnInlineCanvas(domNode, template.cssClass, filled);
    }

    if (domNode.parentNode) {
        const range = document.createRange();
        range.setStartAfter(domNode);
        range.collapse(true);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }
    isInternalDomUpdate = false;

    state.activeEgyQuad = null;
    updateQuadStatusBadge();
    pushMirrorToTargetInputs();
    renderKeyboard();
}

function updateQuadStatusBadge() {
    if (!quadStatusEl || !bufferLineEl) return;
    const q = state.activeEgyQuad;
    if (!q) {
        quadStatusEl.classList.add('hidden');
        bufferLineEl.classList.toggle('empty', state.buffer.length === 0 || state.lang === 'JA');
        return;
    }
    bufferLineEl.classList.remove('empty');
    quadStatusEl.classList.remove('hidden');
    quadStatusEl.textContent = `${q.template.icon} ${q.filled.length + 1}/${q.template.slots} ✕`;
}

function applyGreekFinalSigmaIfNeeded() {
    if (state.lang !== 'GRC' || !editorEl) return;
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const node = sel.anchorNode;
    const offset = sel.anchorOffset;
    if (node && node.nodeType === Node.TEXT_NODE && offset > 0) {
        const before = node.nodeValue.slice(0, offset);
        if (before.endsWith('σ')) {
            isInternalDomUpdate = true;
            node.nodeValue = before.slice(0, -1) + 'ς' + node.nodeValue.slice(offset);
            const r = document.createRange();
            r.setStart(node, offset);
            r.collapse(true);
            sel.removeAllRanges();
            sel.addRange(r);
            isInternalDomUpdate = false;
        }
    }
}

const LATIN_ROWS = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'BKSP']
];

function getActiveFontObj(langCode) {
    const cfg = LANGUAGES[langCode];
    const idx = state.fontIdxByLang[langCode] || 0;
    return cfg.fonts[idx] || cfg.fonts[0];
}

function applyLanguageTypography() {
    const cfg = LANGUAGES[state.lang];
    const fontObj = getActiveFontObj(state.lang);
    if (drawerRootEl) drawerRootEl.dataset.lang = state.lang;
    document.documentElement.style.setProperty('--active-script-font', fontObj.css);
    if (editorEl) editorEl.dir = cfg.rtl ? 'rtl' : 'ltr';
    if (targetWordInput) {
        targetWordInput.style.fontFamily = `${fontObj.css}, var(--font-main)`;
        targetWordInput.dir = cfg.rtl ? 'rtl' : 'ltr';
    }
    if (window.MultilinguaEgyQuad && editorEl) {
        window.MultilinguaEgyQuad.clearCache();
        requestAnimationFrame(() => window.MultilinguaEgyQuad.refreshAll(editorEl));
    }
}

function renderKeyboard() {
    if (!kbEl) return;
    const cfg = LANGUAGES[state.lang];
    const upper = isUpperCaseActive();
    kbEl.innerHTML = '';

    const rows = cfg.mode === 'cyr_direct' ? cfg.rows : LATIN_ROWS;

    rows.forEach(row => {
        const rowEl = document.createElement('div');
        rowEl.className = 'kb-row';

        row.forEach(code => {
            const btn = document.createElement('button');
            btn.type = 'button';

            if (code === 'SHIFT') {
                const cls = state.capsLock ? 'caps-on' : (state.shift ? 'shift-on' : '');
                btn.className = `kb-key special ${cls}`;
                btn.title = 'Shift (двойной клик / удержание — Caps Lock)';
                btn.innerHTML = `${state.capsLock ? '<span class="caps-led"></span>⇪' : '⇧'}`;
                attachShiftCapsBehavior(btn);
            } else if (code === 'BKSP') {
                btn.className = 'kb-key special';
                btn.textContent = '⌫';
                attachBackspaceRepeat(btn);
            } else {
                btn.className = 'kb-key';
                let baseChar = code;
                let popupData = null;

                if (cfg.mode === 'grc_direct') {
                    btn.classList.add('script-key');
                    const mapped = cfg.keyMap[code] || code;
                    baseChar = upper ? mapped.toUpperCase() : mapped;
                    const tiers = upper ? GREEK_TIERED_UPPER[code] : GREEK_TIERED_LOWER[code];
                    if (tiers) popupData = { tiered: true, rows: tiers };
                } else if (cfg.mode === 'cyr_direct') {
                    btn.classList.add('script-key');
                    baseChar = upper ? code.toUpperCase() : code;
                    const rawAlts = cfg.diacritics[code] || [];
                    if (rawAlts.length) {
                        const mappedAlts = rawAlts.map(a => (upper && !/^[\u0483-\u0487]$/.test(a)) ? a.toUpperCase() : a);
                        popupData = { tiered: false, chars: [baseChar, ...mappedAlts] };
                    }
                } else {
                    baseChar = upper ? code.toUpperCase() : code;
                    const rawAlts = (cfg.diacritics && cfg.diacritics[code]) || [];
                    if (rawAlts.length) {
                        popupData = { tiered: false, chars: [baseChar, ...rawAlts.map(a => upper ? a.toUpperCase() : a)] };
                    }
                }

                btn.innerHTML = `<span>${baseChar}</span>${popupData ? '<span class="key-dot-hint"></span>' : ''}`;
                attachKeyLongPress(btn, baseChar, popupData);
            }

            rowEl.appendChild(btn);
        });

        kbEl.appendChild(rowEl);
    });

    const bottomRow = document.createElement('div');
    bottomRow.className = 'kb-row';

    const globeBtn = document.createElement('button');
    globeBtn.type = 'button';
    globeBtn.className = 'kb-key tool-key';
    globeBtn.title = 'Выбрать раскладку письма';
    globeBtn.innerHTML = GLOBE_SVG;
    globeBtn.onclick = (e) => { e.stopPropagation(); toggleLanguageMenu(globeBtn); };
    bottomRow.appendChild(globeBtn);

    const fontBtn = document.createElement('button');
    fontBtn.type = 'button';
    fontBtn.className = 'kb-key tool-key';
    fontBtn.title = 'Выбрать шрифт';
    fontBtn.textContent = 'Aa';
    fontBtn.onclick = (e) => { e.stopPropagation(); toggleFontMenu(fontBtn); };
    bottomRow.appendChild(fontBtn);

    if (state.lang === 'ZH') {
        const zhToggle = document.createElement('button');
        zhToggle.type = 'button';
        zhToggle.className = `kb-key tool-key ${state.zhVariant === 'trad' ? 'active-tool' : ''}`;
        zhToggle.title = 'Упрощённые (简) / Полные (繁)';
        zhToggle.textContent = state.zhVariant === 'simp' ? '简' : '繁';
        zhToggle.onclick = () => {
            state.zhVariant = state.zhVariant === 'simp' ? 'trad' : 'simp';
            localStorage.setItem('ml_zh_variant', state.zhVariant);
            updateComposerUI();
            renderKeyboard();
        };
        bottomRow.appendChild(zhToggle);
    } else if (state.lang === 'JA') {
        const jaToggle = document.createElement('button');
        jaToggle.type = 'button';
        jaToggle.className = `kb-key tool-key ${state.jaKana === 'kata' ? 'active-tool' : ''}`;
        jaToggle.title = 'Хирагана (あ) / Катакана (ア)';
        jaToggle.textContent = state.jaKana === 'hira' ? 'あ' : 'ア';
        jaToggle.onclick = () => {
            state.jaKana = state.jaKana === 'hira' ? 'kata' : 'hira';
            localStorage.setItem('ml_ja_kana_v4', state.jaKana);
            if (state.buffer) updateJapaneseLiveSpan(false);
            updateComposerUI();
            renderKeyboard();
        };
        bottomRow.appendChild(jaToggle);
    } else if (state.lang === 'EGY') {
        const egyBtn = document.createElement('button');
        egyBtn.type = 'button';
        egyBtn.className = `kb-key tool-key ${state.activeEgyQuad ? 'active-tool' : ''}`;
        egyBtn.title = 'Группировка иероглифов в квадрат';
        egyBtn.textContent = '⬒';
        egyBtn.onclick = (e) => { e.stopPropagation(); toggleEgyTemplateMenu(egyBtn); };
        bottomRow.appendChild(egyBtn);
    }

    const spaceBtn = document.createElement('button');
    spaceBtn.type = 'button';
    spaceBtn.className = 'kb-key space-key';
    spaceBtn.innerHTML = `${cfg.spaceLabel}<span id="sync-dot" class="sync-dot ${dictSyncState.loading ? '' : 'hidden'}"></span>`;
    spaceBtn.onclick = () => onSpace();
    bottomRow.appendChild(spaceBtn);

    const punctBtn = document.createElement('button');
    punctBtn.type = 'button';
    punctBtn.className = 'kb-key tool-key script-key';
    punctBtn.title = 'Знаки препинания';
    punctBtn.textContent = cfg.punctBtn || '.,?';
    punctBtn.onclick = (e) => { e.stopPropagation(); togglePunctuationMenu(punctBtn); };
    bottomRow.appendChild(punctBtn);

    const enterBtn = document.createElement('button');
    enterBtn.type = 'button';
    enterBtn.className = 'kb-key enter-key';
    enterBtn.title = 'Готово';
    enterBtn.textContent = '↵';
    enterBtn.onclick = () => onEnter();
    bottomRow.appendChild(enterBtn);

    kbEl.appendChild(bottomRow);
}

function updateSpacebarDot() {
    const dot = document.getElementById('sync-dot');
    if (dot) dot.classList.toggle('hidden', !dictSyncState.loading);
}

function attachShiftCapsBehavior(btn) {
    let holdFired = false, holdTimer = null;
    btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        holdFired = false;
        holdTimer = setTimeout(() => {
            holdFired = true;
            state.capsLock = !state.capsLock;
            state.shift = false;
            renderKeyboard();
        }, 380);
    });
    btn.addEventListener('pointerup', (e) => {
        e.preventDefault();
        clearTimeout(holdTimer);
        if (holdFired) return;
        const now = Date.now();
        if (now - state.lastShiftTap < 300) {
            state.capsLock = true; state.shift = false; state.lastShiftTap = 0;
        } else if (state.capsLock) {
            state.capsLock = false; state.shift = false; state.lastShiftTap = 0;
        } else {
            state.shift = !state.shift; state.lastShiftTap = now;
        }
        renderKeyboard();
    });
    btn.addEventListener('pointercancel', () => clearTimeout(holdTimer));
}

function attachKeyLongPress(btn, baseChar, popupData) {
    let longFired = false;
    btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        longFired = false;
        btn.classList.add('pressed');
        if (popupData) {
            clearTimeout(state.pressTimer);
            state.pressTimer = setTimeout(() => {
                longFired = true;
                showDiacriticPopup(btn, popupData, baseChar);
            }, 250);
        }
    });
    btn.addEventListener('pointerup', (e) => {
        e.preventDefault();
        btn.classList.remove('pressed');
        clearTimeout(state.pressTimer);
        if (longFired) {
            if (state.popupHighlightIdx >= 0 && state.popupOptions[state.popupHighlightIdx]) {
                onKeyCharacterInput(state.popupOptions[state.popupHighlightIdx]);
                hidePopup();
            }
            return;
        }
        hidePopup();
        onKeyCharacterInput(baseChar);
    });
    btn.addEventListener('pointercancel', () => { btn.classList.remove('pressed'); clearTimeout(state.pressTimer); });
}

function clampPopupPosition(anchorRect, popupWidthEst) {
    const shell = document.getElementById('app') || document.body;
    const sRect = shell.getBoundingClientRect();
    const half = popupWidthEst / 2;
    const minX = sRect.left + half + 6;
    const maxX = sRect.right - half - 6;
    const center = anchorRect.left + anchorRect.width / 2;
    return Math.max(minX, Math.min(maxX, center));
}

function showDiacriticPopup(anchorBtn, popupData, defaultChar) {
    const r = anchorBtn.getBoundingClientRect();
    state.popupOptions = [];

    if (popupData.tiered) {
        popupEl.className = 'floating-popup tiered-rows';
        popupEl.dataset.mode = 'diacritics';
        let flatIdx = 0, defaultFlatIdx = 0;
        popupEl.innerHTML = popupData.rows.map(tierChars => {
            const btns = tierChars.map(c => {
                const myIdx = flatIdx++;
                state.popupOptions.push(c);
                if (c === defaultChar) defaultFlatIdx = myIdx;
                return `<button type="button" class="popup-opt" data-idx="${myIdx}" data-char="${c}">${c}</button>`;
            }).join('');
            return `<div class="tier-row">${btns}</div>`;
        }).join('');
        state.popupHighlightIdx = defaultFlatIdx;
    } else {
        popupEl.className = 'floating-popup';
        popupEl.dataset.mode = 'diacritics';
        state.popupOptions = popupData.chars;
        state.popupHighlightIdx = 0;
        popupEl.innerHTML = popupData.chars.map((c, idx) => {
            const lbl = /^[\u0483-\u0487]$/.test(c) ? `◌${c}` : c;
            return `<button type="button" class="popup-opt ${idx === 0 ? 'active' : ''}" data-idx="${idx}" data-char="${c}">${lbl}</button>`;
        }).join('');
    }

    popupEl.style.left = `${clampPopupPosition(r, 280)}px`;
    popupEl.style.top = `${r.top}px`;

    const allBtns = popupEl.querySelectorAll('.popup-opt');
    if (allBtns[state.popupHighlightIdx]) allBtns[state.popupHighlightIdx].classList.add('active');

    allBtns.forEach(opt => {
        opt.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            onKeyCharacterInput(opt.dataset.char);
            hidePopup();
        });
    });
}

function togglePunctuationMenu(anchorBtn) {
    if (!popupEl.classList.contains('hidden') && popupEl.dataset.mode === 'punct') { hidePopup(); return; }
    const cfg = LANGUAGES[state.lang];
    const r = anchorBtn.getBoundingClientRect();

    popupEl.className = 'floating-popup';
    popupEl.dataset.mode = 'punct';
    popupEl.style.left = `${clampPopupPosition(r, 260)}px`;
    popupEl.style.top = `${r.top}px`;

    popupEl.innerHTML = (cfg.punctuation || []).map(p =>
        `<button type="button" class="popup-opt" data-p="${p.replace(/"/g, '&quot;')}">${p}</button>`
    ).join('');

    popupEl.querySelectorAll('.popup-opt').forEach(opt => {
        opt.onclick = (e) => {
            e.stopPropagation();
            if (state.lang === 'JA' && state.liveJaSpan) finalizeJapaneseLiveSpan();
            else if (state.buffer && state.candidates.length > 0) commitCandidateItem(state.candidates[0]);
            if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
            applyGreekFinalSigmaIfNeeded();
            insertNodeOrTextAtCaret(opt.dataset.p);
            hidePopup();
        };
    });
}

function toggleLanguageMenu(anchorBtn) {
    if (!popupEl.classList.contains('hidden') && popupEl.dataset.mode === 'langs') { hidePopup(); return; }
    const r = anchorBtn.getBoundingClientRect();
    const shell = document.getElementById('app') || document.body;
    const sRect = shell.getBoundingClientRect();

    popupEl.className = 'floating-popup kb-styled-grid';
    popupEl.dataset.mode = 'langs';
    const menuW = Math.min(344, sRect.width - 16);
    popupEl.style.width = `${menuW}px`;
    popupEl.style.left = `${Math.max(sRect.left + 8, Math.min(sRect.right - menuW - 8, r.left))}px`;
    popupEl.style.top = `${r.top}px`;

    popupEl.innerHTML = LANG_ORDER.map(code => {
        const l = LANGUAGES[code];
        return `
            <button type="button" class="kb-lang-tile ${code === state.lang ? 'active' : ''}" data-lang="${code}">
                <span class="kb-tile-name">${l.label}</span>
                <span class="kb-tile-badge">${l.badge || code}</span>
            </button>
        `;
    }).join('');

    popupEl.querySelectorAll('.kb-lang-tile').forEach(opt => {
        opt.onclick = (e) => { e.stopPropagation(); setLanguage(opt.dataset.lang); hidePopup(); };
    });
}

function toggleFontMenu(anchorBtn) {
    if (!popupEl.classList.contains('hidden') && popupEl.dataset.mode === 'fonts') { hidePopup(); return; }
    const cfg = LANGUAGES[state.lang];
    const curIdx = state.fontIdxByLang[state.lang] || 0;
    const r = anchorBtn.getBoundingClientRect();
    const shell = document.getElementById('app') || document.body;
    const sRect = shell.getBoundingClientRect();

    popupEl.className = 'floating-popup kb-styled-fonts';
    popupEl.dataset.mode = 'fonts';
    const menuW = Math.min(310, sRect.width - 16);
    popupEl.style.width = `${menuW}px`;
    popupEl.style.left = `${Math.max(sRect.left + 8, Math.min(sRect.right - menuW - 8, r.left))}px`;
    popupEl.style.top = `${r.top}px`;

    popupEl.innerHTML = cfg.fonts.map((f, idx) => `
        <button type="button" class="kb-lang-tile ${idx === curIdx ? 'active' : ''}" data-fidx="${idx}" style="font-family:${f.css}; min-height:38px;">
            <span class="kb-tile-name">${f.name}</span>
            <span class="kb-tile-badge">${idx === curIdx ? '✓' : ''}</span>
        </button>
    `).join('') + `
        <button type="button" class="kb-lang-tile" id="load-local-font-btn" style="min-height:38px; background:var(--primary-light); color:var(--primary-color);">
            <span class="kb-tile-name">＋ Свой шрифт (.ttf / .woff2)</span>
        </button>
    `;

    popupEl.querySelectorAll('.kb-lang-tile[data-fidx]').forEach(opt => {
        opt.onclick = (e) => {
            e.stopPropagation();
            state.fontIdxByLang[state.lang] = Number(opt.dataset.fidx);
            localStorage.setItem('ml_ime_fonts_v4', JSON.stringify(state.fontIdxByLang));
            applyLanguageTypography();
            updateComposerUI();
            renderKeyboard();
            hidePopup();
        };
    });

    popupEl.querySelector('#load-local-font-btn').onclick = (e) => {
        e.stopPropagation();
        hidePopup();
        customFontInput.click();
    };
}

function toggleEgyTemplateMenu(anchorBtn) {
    if (!popupEl.classList.contains('hidden') && popupEl.dataset.mode === 'egy-group') { hidePopup(); return; }
    const r = anchorBtn.getBoundingClientRect();
    const shell = document.getElementById('app') || document.body;
    const sRect = shell.getBoundingClientRect();

    popupEl.className = 'floating-popup egy-group-menu';
    popupEl.dataset.mode = 'egy-group';
    const menuW = Math.min(276, sRect.width - 16);
    popupEl.style.width = `${menuW}px`;
    popupEl.style.transform = 'translate(0, -100%)';
    popupEl.style.left = `${Math.max(sRect.left + 8, Math.min(sRect.right - menuW - 8, r.left - 40))}px`;
    popupEl.style.top = `${r.top}px`;

    popupEl.innerHTML = Object.values(EGY_TEMPLATES).map(t => `
        <button type="button" class="egy-group-btn" data-tid="${t.id}">
            <span class="egy-group-icon">${t.icon}</span>
            <span class="egy-group-lbl">${t.label}</span>
        </button>
    `).join('') + (state.activeEgyQuad ? `
        <button type="button" class="egy-group-btn" id="cancel-egy-quad-btn" style="background:#fee2e2; color:#dc2626;">
            <span class="egy-group-icon">✕</span>
            <span class="egy-group-lbl">Завершить</span>
        </button>
    ` : '');

    popupEl.querySelectorAll('.egy-group-btn[data-tid]').forEach(b => {
        b.onclick = (e) => {
            e.stopPropagation();
            if (state.buffer && state.candidates.length > 0) commitCandidateItem(state.candidates[0]);
            startEgyptianQuadratTemplate(b.dataset.tid);
            renderKeyboard();
            hidePopup();
        };
    });

    const cancelBtn = popupEl.querySelector('#cancel-egy-quad-btn');
    if (cancelBtn) cancelBtn.onclick = (e) => { e.stopPropagation(); finalizeActiveEgyptianQuadrat(); hidePopup(); };
}

function hidePopup() {
    if (!popupEl) return;
    popupEl.classList.add('hidden');
    popupEl.style.transform = '';
    popupEl.style.width = '';
    popupEl.dataset.mode = '';
    state.popupOptions = [];
    state.popupHighlightIdx = -1;
}

window.addEventListener('pointermove', (e) => {
    if (!popupEl || popupEl.classList.contains('hidden') || popupEl.dataset.mode !== 'diacritics') return;
    const opts = popupEl.querySelectorAll('.popup-opt');
    let best = -1, minD = Infinity;
    opts.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
        if (dist < minD && dist < 32) { minD = dist; best = idx; }
    });
    if (best !== -1 && best !== state.popupHighlightIdx) {
        state.popupHighlightIdx = best;
        opts.forEach((el, idx) => el.classList.toggle('active', idx === best));
    }
});

document.addEventListener('pointerdown', (e) => {
    if (popupEl && !popupEl.classList.contains('hidden') && !popupEl.contains(e.target) && !e.target.closest('.kb-key')) {
        hidePopup();
    }
});

function attachBackspaceRepeat(btn) {
    let rep = null;
    const stop = () => { btn.classList.remove('pressed'); clearTimeout(state.pressTimer); clearInterval(rep); };
    btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.classList.add('pressed');
        onBackspace();
        state.pressTimer = setTimeout(() => { rep = setInterval(onBackspace, 65); }, 360);
    });
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('pointerleave', stop);
}

function onKeyCharacterInput(ch) {
    const cfg = LANGUAGES[state.lang];
    if (state.shift && !state.capsLock) {
        state.shift = false;
        renderKeyboard();
    }
    if (cfg.mode === 'direct' || cfg.mode === 'grc_direct' || cfg.mode === 'cyr_direct') {
        insertNodeOrTextAtCaret(ch);
        return;
    }
    if (cfg.mode === 'ja_live_kana') {
        state.buffer += ch.toLowerCase();
        updateJapaneseLiveSpan(false);
        updateComposerUI();
        return;
    }
    state.buffer += ch;
    updateComposerUI();
}

function onBackspace() {
    const cfg = LANGUAGES[state.lang];
    if (cfg.mode === 'ja_live_kana' && state.buffer.length > 0) {
        const arr = Array.from(state.buffer);
        arr.pop();
        state.buffer = arr.join('');
        updateJapaneseLiveSpan(false);
        updateComposerUI();
        return;
    }
    if (cfg.mode === 'ime' && state.buffer.length > 0) {
        const arr = Array.from(state.buffer);
        arr.pop();
        state.buffer = arr.join('');
        updateComposerUI();
        return;
    }
    if (state.activeEgyQuad) {
        if (state.activeEgyQuad.filled.length > 0) {
            state.activeEgyQuad.filled.pop();
            state.activeEgyQuad.readings.pop();
            refreshEgyptianQuadratNode();
            updateQuadStatusBadge();
            pushMirrorToTargetInputs();
        } else {
            state.activeEgyQuad.domNode.remove();
            state.activeEgyQuad = null;
            updateQuadStatusBadge();
            renderKeyboard();
            pushMirrorToTargetInputs();
        }
        return;
    }
    if (!editorEl) return;

    isInternalDomUpdate = true;
    editorEl.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount) {
        const range = sel.getRangeAt(0);
        if (!range.collapsed) {
            range.deleteContents();
        } else {
            const node = range.startContainer;
            const off = range.startOffset;
            if (node.nodeType === Node.TEXT_NODE && off > 0) {
                const cps = Array.from(node.nodeValue.slice(0, off));
                cps.pop();
                const newLeft = cps.join('');
                node.nodeValue = newLeft + node.nodeValue.slice(off);
                range.setStart(node, newLeft.length);
                range.collapse(true);
            } else if (node === editorEl && off > 0) {
                const prevChild = editorEl.childNodes[off - 1];
                if (prevChild) prevChild.remove();
            } else if (node.nodeType === Node.TEXT_NODE && off === 0 && node.previousSibling) {
                node.previousSibling.remove();
            }
        }
    }
    isInternalDomUpdate = false;
    checkAndUpgradeEgyptianGrouping();
    pushMirrorToTargetInputs();
}

function onSpace() {
    const cfg = LANGUAGES[state.lang];
    if (cfg.mode === 'ja_live_kana') {
        if (state.buffer.length > 0) finalizeJapaneseLiveSpan();
        else insertNodeOrTextAtCaret(' ');
        return;
    }
    if (cfg.mode === 'ime' && state.buffer.length > 0) {
        if (state.candidates.length > 0) commitCandidateItem(state.candidates[0]);
        else { insertNodeOrTextAtCaret(state.buffer + ' '); state.buffer = ''; updateComposerUI(); }
        return;
    }
    if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
    applyGreekFinalSigmaIfNeeded();
    insertNodeOrTextAtCaret(' ');
}

function onEnter() {
    const cfg = LANGUAGES[state.lang];
    if (cfg.mode === 'ja_live_kana' && state.buffer.length > 0) {
        finalizeJapaneseLiveSpan();
        return;
    }
    if (cfg.mode === 'ime' && state.buffer.length > 0) {
        insertNodeOrTextAtCaret(state.buffer);
        state.buffer = '';
        updateComposerUI();
        return;
    }
    if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
    applyGreekFinalSigmaIfNeeded();
    closeImeDrawer();
}

function commitCandidateItem(item) {
    const cleanR = String(item.r || state.buffer).replace(/\s*\([A-Za-z0-9]+\)\s*$/, '').split(/\s*[\/·]\s*/)[0].trim();
    if (item.g && cleanR && cleanR !== 'カタカナ' && cleanR !== 'ひらがな') {
        glyphReadingMemory.set(item.g, state.lang === 'JA' ? state.buffer : cleanR);
    }

    if (state.lang === 'JA' && state.liveJaSpan && state.liveJaSpan.parentNode) {
        isInternalDomUpdate = true;
        const textNode = document.createTextNode(item.g);
        state.liveJaSpan.parentNode.replaceChild(textNode, state.liveJaSpan);
        const r = document.createRange();
        r.setStartAfter(textNode);
        r.collapse(true);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        state.liveJaSpan = null;
        isInternalDomUpdate = false;
    } else if (state.lang === 'EGY' && state.activeEgyQuad) {
        const firstGlyph = Array.from(item.g)[0] || item.g;
        state.activeEgyQuad.filled.push(firstGlyph);
        state.activeEgyQuad.readings.push(cleanR);
        refreshEgyptianQuadratNode();
        updateQuadStatusBadge();
    } else {
        insertNodeOrTextAtCaret(item.g);
    }

    state.buffer = '';
    state.drawerOpen = false;
    if (drawerEl) drawerEl.classList.add('hidden');
    updateComposerUI();
    checkAndUpgradeEgyptianGrouping();
    pushMirrorToTargetInputs();
}

function updateComposerUI() {
    if (!bufferTextEl || !bufferLineEl || !trackEl || !drawerEl || !expandBtn) return;
    bufferTextEl.textContent = state.lang === 'JA' ? '' : state.buffer;
    const showBufLine = (state.lang !== 'JA' && state.buffer.length > 0) || Boolean(state.activeEgyQuad);
    bufferLineEl.classList.toggle('empty', !showBufLine);

    if (!state.buffer) {
        state.candidates = [];
        trackEl.innerHTML = '';
        drawerEl.innerHTML = '';
        drawerEl.classList.add('hidden');
        expandBtn.classList.add('hidden');
        return;
    }

    // Дополнительно учитываем уже существующие слова в базе Multilingua (APP_STATE.words)
    const dictCands = searchCandidates(state.lang, state.buffer, 85);
    state.candidates = dictCands;

    const html = state.candidates.map((item, idx) => `
        <button type="button" class="cand-item ${idx === 0 && state.lang !== 'JA' ? 'first' : ''}" data-idx="${idx}">
            <span class="cand-glyph">${item.g}</span>
            <span class="cand-sub">${item.r}</span>
        </button>
    `).join('');

    trackEl.innerHTML = html;
    drawerEl.innerHTML = html;
    trackEl.scrollLeft = 0;
    expandBtn.classList.toggle('hidden', state.candidates.length <= 6);

    const bind = (root) => {
        root.querySelectorAll('.cand-item').forEach(b => {
            b.onclick = () => {
                const picked = state.candidates[Number(b.dataset.idx)];
                if (picked) commitCandidateItem(picked);
            };
        });
    };
    bind(trackEl);
    bind(drawerEl);
}

function setLanguage(code) {
    const mapped = mapAppLangToImeCode(code);
    if (!LANGUAGES[mapped]) return;
    if (state.liveJaSpan) finalizeJapaneseLiveSpan();
    if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();

    state.lang = mapped;
    localStorage.setItem('ml_ime_lang_v4', mapped);
    state.buffer = '';
    state.drawerOpen = false;
    if (drawerEl) drawerEl.classList.add('hidden');

    applyLanguageTypography();
    checkAndUpgradeEgyptianGrouping();
    updateComposerUI();
    renderKeyboard();
}

function openImeDrawer({ wordInput, transcInput = null, langId = null, onChange = null } = {}) {
    ensureImeDomMounted();
    targetWordInput = wordInput || targetWordInput;
    targetTranscInput = transcInput || null;
    onChangeCallback = onChange || null;

    if (langId) setLanguage(langId);
    else {
        applyLanguageTypography();
        renderKeyboard();
    }

    loadTargetInputIntoMirror();
    drawerRootEl.classList.remove('hidden');
    isDrawerVisible = true;
    document.body.classList.add('ml-ime-open');
}

function closeImeDrawer() {
    if (state.liveJaSpan) finalizeJapaneseLiveSpan();
    if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
    hidePopup();
    if (drawerRootEl) drawerRootEl.classList.add('hidden');
    isDrawerVisible = false;
    document.body.classList.remove('ml-ime-open');
}

function toggleImeDrawer(opts = {}) {
    if (isDrawerVisible && (!opts.wordInput || opts.wordInput === targetWordInput)) {
        closeImeDrawer();
    } else {
        openImeDrawer(opts);
    }
}

// Перехват физической клавиатуры ПК, когда открыта умная клавиатура и фокус внутри её зеркала или целевого инпута
window.addEventListener('keydown', (e) => {
    if (!isDrawerVisible) return;

    if (e.key === 'CapsLock') {
        state.capsLock = !state.capsLock;
        renderKeyboard();
        return;
    }
    if (typeof e.getModifierState === 'function') {
        const hwCaps = e.getModifierState('CapsLock');
        if (hwCaps !== state.capsLock && e.key.length === 1) {
            state.capsLock = hwCaps;
            renderKeyboard();
        }
    }

    if (e.key === 'Escape') {
        e.preventDefault();
        if (state.liveJaSpan) finalizeJapaneseLiveSpan();
        else if (state.buffer.length > 0) { state.buffer = ''; updateComposerUI(); }
        else if (state.activeEgyQuad) finalizeActiveEgyptianQuadrat();
        else closeImeDrawer();
        return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const active = document.activeElement;
    const isRelevantFocus = active === editorEl || active === targetWordInput;
    if (!isRelevantFocus) return;

    const cfg = LANGUAGES[state.lang];
    const upper = Boolean(e.shiftKey ^ state.capsLock);

    if (cfg.mode === 'grc_direct') {
        const kLow = e.key.toLowerCase();
        if (/^[a-z]$/.test(kLow) && cfg.keyMap[kLow]) {
            e.preventDefault();
            insertNodeOrTextAtCaret(upper ? cfg.keyMap[kLow].toUpperCase() : cfg.keyMap[kLow]);
            return;
        }
        if (e.key === ' ' || /^[.,;·!?]$/.test(e.key)) applyGreekFinalSigmaIfNeeded();
        return;
    }

    if (cfg.mode === 'cyr_direct') {
        const kLow = e.key.toLowerCase();
        if (cfg.qwertyToCyr[kLow]) {
            e.preventDefault();
            const cyr = cfg.qwertyToCyr[kLow];
            insertNodeOrTextAtCaret(upper ? cyr.toUpperCase() : cyr);
            return;
        }
        return;
    }

    if (cfg.mode !== 'ime' && cfg.mode !== 'ja_live_kana') return;

    if (state.buffer.length > 0 && /^[1-9]$/.test(e.key)) {
        if (cfg.mode === 'ime') {
            const withDigit = searchCandidates(state.lang, state.buffer + e.key, 5);
            if (withDigit.length > 0 && ['1', '2', '3', '4'].includes(e.key)) {
                e.preventDefault();
                onKeyCharacterInput(e.key);
                return;
            }
        }
        const pick = state.candidates[Number(e.key) - 1];
        if (pick) {
            e.preventDefault();
            commitCandidateItem(pick);
            return;
        }
    }

    if (/^[a-zA-Z'-]$/.test(e.key)) {
        e.preventDefault();
        onKeyCharacterInput(upper ? e.key.toUpperCase() : e.key.toLowerCase());
    } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace();
    } else if (e.key === ' ' && state.buffer.length > 0) {
        e.preventDefault();
        onSpace();
    } else if (e.key === 'Enter' && state.buffer.length > 0) {
        e.preventDefault();
        onEnter();
    }
});

// Автозагрузка открытых словарей в фоне при старте приложения
setTimeout(() => {
    bootstrapOpenDictionaries();
}, 300);

window.SmartKeyboard = {
    open: openImeDrawer,
    close: closeImeDrawer,
    toggle: toggleImeDrawer,
    setLanguage,
    isOpen: () => isDrawerVisible,
    syncFromInput: loadTargetInputIntoMirror
};

})();
