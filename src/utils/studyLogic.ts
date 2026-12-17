export interface TableRow {
  multiplicand: number;
  multiplier: number;
  product: number;
}

export type MathEvalResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; error: string };

export type SubjectKey = 'math' | 'science' | 'hindi' | 'sst' | 'english' | 'gk';

export interface SubjectNote {
  key: SubjectKey;
  label: string;
  englishLabel: string;
  summary: string;
  points: { title: string; detail: string; example?: string }[];
}

export function generateMultiplicationTable(rawNumber: number): TableRow[] {
  const n = Number.isFinite(rawNumber) ? Math.min(100, Math.max(1, Math.trunc(rawNumber))) : 2;
  const rows: TableRow[] = [];
  for (let i = 1; i <= 10; i++) {
    rows.push({
      multiplicand: n,
      multiplier: i,
      product: n * i,
    });
  }
  return rows;
}

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '%' }
  | { type: 'paren'; value: '(' | ')' };

function tokenize(expr: string): Token[] {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!cleaned) {
    throw new Error('EMPTY');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < cleaned.length && ((cleaned[i] >= '0' && cleaned[i] <= '9') || cleaned[i] === '.')) {
        if (cleaned[i] === '.') {
          dotCount++;
          if (dotCount > 1) throw new Error('INVALID_NUMBER');
        }
        numStr += cleaned[i];
        i++;
      }
      const value = Number(numStr);
      if (!Number.isFinite(value) || numStr === '.') {
        throw new Error('INVALID_NUMBER');
      }
      tokens.push({ type: 'number', value });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '%') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    throw new Error('UNEXPECTED_CHAR');
  }

  return tokens;
}

export function evaluateMathExpression(expr: string): MathEvalResult {
  try {
    const tokens = tokenize(expr);
    let pos = 0;

    function peek(): Token | undefined {
      return tokens[pos];
    }

    function consume(): Token {
      const tok = tokens[pos];
      pos++;
      return tok;
    }

    function parseExpression(): number {
      let left = parseTerm();
      while (true) {
        const tok = peek();
        if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
          consume();
          const right = parseTerm();
          left = tok.value === '+' ? left + right : left - right;
        } else {
          break;
        }
      }
      return left;
    }

    function parseTerm(): number {
      let left = parseUnary();
      while (true) {
        const tok = peek();
        if (tok?.type === 'op' && (tok.value === '*' || tok.value === '/' || tok.value === '%')) {
          consume();
          const right = parseUnary();
          if ((tok.value === '/' || tok.value === '%') && right === 0) {
            throw new Error('DIV_ZERO');
          }
          if (tok.value === '*') left *= right;
          else if (tok.value === '/') left /= right;
          else left %= right;
        } else {
          break;
        }
      }
      return left;
    }

    function parseUnary(): number {
      const tok = peek();
      if (tok?.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const val = parseUnary();
        return tok.value === '-' ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) {
        throw new Error('UNEXPECTED_END');
      }
      if (tok.type === 'number') {
        consume();
        return tok.value;
      }
      if (tok.type === 'paren' && tok.value === '(') {
        consume();
        const inner = parseExpression();
        const closing = peek();
        if (!closing || closing.type !== 'paren' || closing.value !== ')') {
          throw new Error('UNMATCHED_PAREN');
        }
        consume();
        return inner;
      }
      throw new Error('SYNTAX_ERROR');
    }

    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) {
      throw new Error('SYNTAX_ERROR');
    }

    const rounded = Math.abs(result - Math.round(result)) < 1e-10
      ? Math.round(result)
      : Number(result.toFixed(6));

    return {
      ok: true,
      value: rounded,
      formatted: String(rounded),
    };
  } catch (err) {
    const code = err instanceof Error ? err.message : 'SYNTAX_ERROR';
    if (code === 'DIV_ZERO') {
      return { ok: false, error: 'शून्य (0) से भाग नहीं दिया जा सकता।' };
    }
    if (code === 'EMPTY') {
      return { ok: false, error: 'कृपया कोई गणितीय समीकरण लिखें (जैसे: 25 * 4 + 10)।' };
    }
    return {
      ok: false,
      error: 'सही गणितीय समीकरण लिखें (जैसे: 25 * 4 + 10 या (12 + 8) / 4)।',
    };
  }
}

export const SUBJECT_NOTES: Record<SubjectKey, SubjectNote> = {
  math: {
    key: 'math',
    label: 'गणित',
    englishLabel: 'Mathematics',
    summary: 'बीजगणित के मुख्य सूत्र, ज्यामिति और क्षेत्रफल से जुड़े आवश्यक नियम।',
    points: [
      {
        title: 'बीजगणित सर्वसमिकाएँ',
        detail: '(a + b)² = a² + 2ab + b² तथा (a - b)² = a² - 2ab + b² और a² - b² = (a + b)(a - b)',
        example: '(10 + 2)² = 100 + 40 + 4 = 144',
      },
      {
        title: 'ज्यामिति व क्षेत्रफल',
        detail: 'आयत का क्षेत्रफल = लंबाई × चौड़ाई | त्रिभुज का क्षेत्रफल = ½ × आधार × ऊँचाई | वृत्त का क्षेत्रफल = πr²',
        example: 'यदि आधार 8 सेमी और ऊँचाई 5 सेमी है, तो त्रिभुज का क्षेत्रफल = 20 वर्ग सेमी',
      },
      {
        title: 'पाइथागोरस प्रमेय',
        detail: 'समकोण त्रिभुज में (कर्ण)² = (लंब)² + (आधार)² होता है।',
        example: '3² + 4² = 9 + 16 = 25 = 5²',
      },
    ],
  },
  science: {
    key: 'science',
    label: 'विज्ञान',
    englishLabel: 'Science',
    summary: 'जीव विज्ञान, रसायन और भौतिक विज्ञान की बुनियादी अवधारणाएँ।',
    points: [
      {
        title: 'प्रकाश संश्लेषण (Photosynthesis)',
        detail: 'हरे पौधे क्लोरोफिल और सूर्य के प्रकाश की उपस्थिति में कार्बन डाइऑक्साइड (CO₂) और जल (H₂O) से ग्लूकोज व ऑक्सीजन (O₂) बनाते हैं।',
        example: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
      },
      {
        title: 'रासायनिक सूत्र व पदार्थ',
        detail: 'जल का सूत्र H₂O, साधारण नमक का सूत्र NaCl, और कार्बन डाइऑक्साइड का सूत्र CO₂ है।',
        example: 'शुद्ध जल का pH मान 7 (उदासीन) होता है।',
      },
      {
        title: 'बल और गति (Force & Motion)',
        detail: 'न्यूटन के दूसरे नियम के अनुसार बल (F) = द्रव्यमान (m) × त्वरण (a)। बल की SI इकाई न्यूटन (N) है।',
        example: '2 किग्रा वस्तु को 3 मी/से² से त्वरित करने पर बल = 6 N',
      },
    ],
  },
  hindi: {
    key: 'hindi',
    label: 'हिंदी',
    englishLabel: 'Hindi Grammar',
    summary: 'संज्ञा, सर्वनाम, विशेषण, संधि और समास के सरल नियम।',
    points: [
      {
        title: 'संज्ञा व सर्वनाम',
        detail: 'किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को संज्ञा कहते हैं। संज्ञा के स्थान पर प्रयुक्त होने वाले शब्द (मैं, तुम, वह) सर्वनाम कहलाते हैं।',
        example: 'राम (संज्ञा) पुस्तक पढ़ता है → वह (सर्वनाम) पुस्तक पढ़ता है।',
      },
      {
        title: 'विशेषण व क्रिया',
        detail: 'जो शब्द संज्ञा या सर्वनाम की विशेषता बताते हैं उन्हें विशेषण कहते हैं। किसी कार्य के होने या करने का बोध कराने वाले शब्द क्रिया कहलाते हैं।',
        example: 'नीला (विशेषण) आकाश चमक रहा है (क्रिया)।',
      },
      {
        title: 'संधि और समास',
        detail: 'दो वर्णों के मेल से होने वाले विकार को संधि कहते हैं (विद्या + आलय = विद्यालय), जबकि दो या अधिक शब्दों के मेल से नया शब्द बनना समास कहलाता है।',
        example: 'सूर्य + उदय = सूर्योदय (गुण संधि)',
      },
    ],
  },
  sst: {
    key: 'sst',
    label: 'सामाजिक विज्ञान',
    englishLabel: 'Social Science',
    summary: 'भारतीय संविधान, इतिहास, भूगोल और नागरिक शास्त्र के मुख्य तथ्य।',
    points: [
      {
        title: 'भारतीय संविधान व गणतंत्र',
        detail: 'भारत का संविधान 26 नवंबर 1949 को अंगीकृत किया गया और 26 जनवरी 1950 को लागू हुआ। डॉ. भीमराव अंबेडकर संविधान प्रारूप समिति के अध्यक्ष थे।',
        example: '26 जनवरी को हर वर्ष गणतंत्र दिवस मनाया जाता है।',
      },
      {
        title: 'भूगोल व सौरमंडल',
        detail: 'कर्क रेखा भारत के 8 राज्यों से होकर गुजरती है। पृथ्वी अपनी धुरी पर 24 घंटे में एक घूर्णन पूरा करती है जिससे दिन-रात होते हैं।',
        example: 'गंगा भारत की सबसे लंबी नदी है (लगभग 2,525 किमी)।',
      },
      {
        title: 'मौलिक अधिकार',
        detail: 'भारतीय संविधान के भाग-3 में नागरिकों को 6 मौलिक अधिकार (समानता, स्वतंत्रता, शोषण के विरुद्ध, धार्मिक स्वतंत्रता, शिक्षा-संस्कृति, संवैधानिक उपचार) दिए गए हैं।',
      },
    ],
  },
  english: {
    key: 'english',
    label: 'अंग्रेजी',
    englishLabel: 'English',
    summary: 'Parts of Speech, Tense के नियम और रोज़मर्रा के वाक्य।',
    points: [
      {
        title: 'Parts of Speech (शब्द भेद)',
        detail: 'Noun (संज्ञा), Pronoun (सर्वनाम), Verb (क्रिया), Adjective (विशेषण), Adverb (क्रिया विशेषण), Preposition, Conjunction और Interjection अंग्रेजी व्याकरण के 8 मुख्य भाग हैं।',
        example: 'The quick (Adjective) fox jumps (Verb) over (Preposition) the fence.',
      },
      {
        title: 'Tenses (काल के 3 मुख्य रूप)',
        detail: 'Present (वर्तमान: Subject + V1/V5), Past (भूतकाल: Subject + V2), और Future (भविष्य: Subject + will/shall + V1)।',
        example: 'She writes a letter. / She wrote a letter. / She will write a letter.',
      },
      {
        title: 'Articles (A, An, The)',
        detail: 'व्यंजन ध्वनि (Consonant sound) से पहले "A", स्वर ध्वनि (Vowel sound: a, e, i, o, u) से पहले "An", और निश्चित वस्तु/प्रसिद्ध नाम के पहले "The" लगाते हैं।',
        example: 'a book, an apple, an honest person, the Sun',
      },
    ],
  },
  gk: {
    key: 'gk',
    label: 'सामान्य ज्ञान',
    englishLabel: 'General Knowledge',
    summary: 'भारत और विश्व से जुड़े महत्वपूर्ण सामान्य ज्ञान प्रश्नोत्तर।',
    points: [
      {
        title: 'भारत के राष्ट्रीय प्रतीक',
        detail: 'राष्ट्रीय पक्षी: मोर | राष्ट्रीय पशु: बाघ | राष्ट्रीय पुष्प: कमल | राष्ट्रीय वृक्ष: बरगद | राष्ट्रीय गान: जन गण मन (रवींद्रनाथ टैगोर)।',
      },
      {
        title: 'अंतरिक्ष व विज्ञान उपलब्धियाँ',
        detail: 'ISRO (भारतीय अंतरिक्ष अनुसंधान संगठन) का मुख्यालय बेंगलुरु में है। चंद्रयान-3 ने 23 अगस्त 2023 को चंद्रमा के दक्षिणी ध्रुव पर सफल लैंडिंग की।',
      },
      {
        title: 'विश्व व महाद्वीप',
        detail: 'विश्व में कुल 7 महाद्वीप हैं जिनमें एशिया सबसे बड़ा और ऑस्ट्रेलिया सबसे छोटा महाद्वीप है। प्रशांत महासागर विश्व का सबसे बड़ा और गहरा महासागर है।',
      },
    ],
  },
};

export const SUBJECT_ORDER: SubjectKey[] = ['math', 'science', 'hindi', 'sst', 'english', 'gk'];
