import type { SubjectKey } from './studyLogic';

export interface QuizQuestion {
  id: string;
  subject: SubjectKey;
  subjectLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'm1',
    subject: 'math',
    subjectLabel: 'गणित',
    question: '(a + b)² का सही विस्तार सूत्र क्या है?',
    options: ['a² + b²', 'a² + 2ab + b²', 'a² - 2ab + b²', '2a + 2b'],
    correctIndex: 1,
    explanation: '(a + b)² = a² + 2ab + b² होता है।',
  },
  {
    id: 'm2',
    subject: 'math',
    subjectLabel: 'गणित',
    question: 'एक समकोण त्रिभुज के आधार 6 सेमी और ऊँचाई 4 सेमी है, तो उसका क्षेत्रफल क्या होगा?',
    options: ['24 वर्ग सेमी', '10 वर्ग सेमी', '12 वर्ग सेमी', '18 वर्ग सेमी'],
    correctIndex: 2,
    explanation: 'त्रिभुज का क्षेत्रफल = ½ × आधार × ऊँचाई = ½ × 6 × 4 = 12 वर्ग सेमी।',
  },
  {
    id: 'm3',
    subject: 'math',
    subjectLabel: 'गणित',
    question: '15 × 12 का मान कितना होता है?',
    options: ['160', '175', '180', '195'],
    correctIndex: 2,
    explanation: '15 × 12 = 180 होता है।',
  },
  {
    id: 'm4',
    subject: 'math',
    subjectLabel: 'गणित',
    question: 'किसी वृत्त की परिधि का सूत्र क्या है?',
    options: ['πr²', '2πr', '4πr', 'πd²'],
    correctIndex: 1,
    explanation: 'वृत्त की परिधि = 2πr होती है।',
  },
  {
    id: 's1',
    subject: 'science',
    subjectLabel: 'विज्ञान',
    question: 'पौधे सूर्य के प्रकाश की उपस्थिति में अपना भोजन किस प्रक्रिया से बनाते हैं?',
    options: ['श्वसन', 'प्रकाश संश्लेषण', 'वाष्पोत्सर्जन', 'किण्वन'],
    correctIndex: 1,
    explanation: 'पौधे क्लोरोफिल और सूर्य के प्रकाश से प्रकाश संश्लेषण द्वारा भोजन बनाते हैं।',
  },
  {
    id: 's2',
    subject: 'science',
    subjectLabel: 'विज्ञान',
    question: 'जल (Water) का रासायनिक सूत्र क्या है?',
    options: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
    correctIndex: 2,
    explanation: 'जल हाइड्रोजन के 2 और ऑक्सीजन के 1 परमाणु से बनता है (H₂O)।',
  },
  {
    id: 's3',
    subject: 'science',
    subjectLabel: 'विज्ञान',
    question: 'बल (Force) की अंतरराष्ट्रीय (SI) इकाई क्या है?',
    options: ['जूल', 'वाट', 'न्यूटन', 'पास्कल'],
    correctIndex: 2,
    explanation: 'बल की SI इकाई न्यूटन (Newton) है।',
  },
  {
    id: 's4',
    subject: 'science',
    subjectLabel: 'विज्ञान',
    question: 'शुद्ध जल का pH मान कितना होता है?',
    options: ['3', '5', '7', '11'],
    correctIndex: 2,
    explanation: 'शुद्ध जल उदासीन होता है और इसका pH मान 7 होता है।',
  },
  {
    id: 'h1',
    subject: 'hindi',
    subjectLabel: 'हिंदी',
    question: 'संज्ञा के स्थान पर प्रयोग किए जाने वाले शब्दों को क्या कहते हैं?',
    options: ['विशेषण', 'सर्वनाम', 'क्रिया', 'अव्यय'],
    correctIndex: 1,
    explanation: 'संज्ञा के स्थान पर आने वाले शब्द (जैसे मैं, तुम, वह) सर्वनाम कहलाते हैं।',
  },
  {
    id: 'h2',
    subject: 'hindi',
    subjectLabel: 'हिंदी',
    question: '"विद्यालय" शब्द का सही संधि-विच्छेद क्या है?',
    options: ['विद + आलय', 'विद्या + आलय', 'विद्या + लय', 'विद्य + आलय'],
    correctIndex: 1,
    explanation: 'विद्या + आलय = विद्यालय (दीर्घ स्वर संधि)।',
  },
  {
    id: 'h3',
    subject: 'hindi',
    subjectLabel: 'हिंदी',
    question: '"नीला आकाश" में "नीला" व्याकरण की दृष्टि से क्या है?',
    options: ['संज्ञा', 'सर्वनाम', 'विशेषण', 'क्रिया'],
    correctIndex: 2,
    explanation: '"नीला" शब्द आकाश (संज्ञा) की विशेषता बता रहा है, इसलिए यह विशेषण है।',
  },
  {
    id: 'h4',
    subject: 'hindi',
    subjectLabel: 'हिंदी',
    question: '"सूर्योदय" शब्द में कौन-सी संधि है?',
    options: ['गुण संधि', 'यण संधि', 'विसर्ग संधि', 'व्यंजन संधि'],
    correctIndex: 0,
    explanation: 'सूर्य + उदय = सूर्योदय (गुण स्वर संधि)।',
  },
  {
    id: 'ss1',
    subject: 'sst',
    subjectLabel: 'सामाजिक विज्ञान',
    question: 'भारत का संविधान किस तिथि को लागू हुआ था?',
    options: ['15 अगस्त 1947', '26 नवंबर 1949', '26 जनवरी 1950', '2 अक्टूबर 1952'],
    correctIndex: 2,
    explanation: 'भारत का संविधान 26 जनवरी 1950 को पूर्ण रूप से लागू हुआ।',
  },
  {
    id: 'ss2',
    subject: 'sst',
    subjectLabel: 'सामाजिक विज्ञान',
    question: 'भारतीय संविधान की प्रारूप समिति के अध्यक्ष कौन थे?',
    options: ['डॉ. राजेंद्र प्रसाद', 'डॉ. भीमराव अंबेडकर', 'पं. जवाहरलाल नेहरू', 'सरदार पटेल'],
    correctIndex: 1,
    explanation: 'डॉ. भीमराव अंबेडकर संविधान प्रारूप समिति के अध्यक्ष थे।',
  },
  {
    id: 'ss3',
    subject: 'sst',
    subjectLabel: 'सामाजिक विज्ञान',
    question: 'कर्क रेखा भारत के कितने राज्यों से होकर गुजरती है?',
    options: ['6 राज्य', '7 राज्य', '8 राज्य', '10 राज्य'],
    correctIndex: 2,
    explanation: 'कर्क रेखा भारत के 8 राज्यों से होकर गुजरती है।',
  },
  {
    id: 'ss4',
    subject: 'sst',
    subjectLabel: 'सामाजिक विज्ञान',
    question: 'भारत की सबसे लंबी नदी कौन-सी है?',
    options: ['यमुना', 'गोदावरी', 'गंगा', 'नर्मदा'],
    correctIndex: 2,
    explanation: 'गंगा भारत की सबसे लंबी नदी है।',
  },
  {
    id: 'e1',
    subject: 'english',
    subjectLabel: 'अंग्रेजी',
    question: 'सही Article चुनें: "He is ___ honest boy."',
    options: ['a', 'an', 'the', 'कोई नहीं'],
    correctIndex: 1,
    explanation: '"honest" का उच्चारण स्वर ध्वनि (ऑनेस्ट) से शुरू होता है, इसलिए "an" सही है।',
  },
  {
    id: 'e2',
    subject: 'english',
    subjectLabel: 'अंग्रेजी',
    question: '"Write" क्रिया का Past Tense (V2) रूप क्या है?',
    options: ['Writed', 'Written', 'Wrote', 'Writing'],
    correctIndex: 2,
    explanation: 'Write का Past Tense (V2) रूप "Wrote" और V3 रूप "Written" होता है।',
  },
  {
    id: 'e3',
    subject: 'english',
    subjectLabel: 'अंग्रेजी',
    question: 'वाक्य "She runs fast" में "fast" किस प्रकार का शब्द है?',
    options: ['Noun', 'Pronoun', 'Adverb', 'Preposition'],
    correctIndex: 2,
    explanation: '"fast" यहाँ क्रिया "runs" की विशेषता बता रहा है, अतः यह Adverb है।',
  },
  {
    id: 'e4',
    subject: 'english',
    subjectLabel: 'अंग्रेजी',
    question: '"Child" का सही बहुवचन (Plural) रूप क्या है?',
    options: ['Childs', 'Childes', 'Children', 'Childrens'],
    correctIndex: 2,
    explanation: 'Child का सही बहुवचन "Children" होता है।',
  },
  {
    id: 'g1',
    subject: 'gk',
    subjectLabel: 'सामान्य ज्ञान',
    question: 'भारत के राष्ट्रीय गान "जन गण मन" के रचयिता कौन हैं?',
    options: ['बंकिमचंद्र चटर्जी', 'रवींद्रनाथ टैगोर', 'महात्मा गांधी', 'सरोजिनी नायडू'],
    correctIndex: 1,
    explanation: 'राष्ट्रीय गान "जन गण मन" की रचना रवींद्रनाथ टैगोर ने की थी।',
  },
  {
    id: 'g2',
    subject: 'gk',
    subjectLabel: 'सामान्य ज्ञान',
    question: 'विश्व का सबसे बड़ा महासागर कौन-सा है?',
    options: ['हिंद महासागर', 'अटलांटिक महासागर', 'प्रशांत महासागर', 'आर्कटिक महासागर'],
    correctIndex: 2,
    explanation: 'प्रशांत महासागर (Pacific Ocean) विश्व का सबसे बड़ा और गहरा महासागर है।',
  },
  {
    id: 'g3',
    subject: 'gk',
    subjectLabel: 'सामान्य ज्ञान',
    question: 'ISRO (भारतीय अंतरिक्ष अनुसंधान संगठन) का मुख्यालय कहाँ स्थित है?',
    options: ['नई दिल्ली', 'मुंबई', 'बेंगलुरु', 'हैदराबाद'],
    correctIndex: 2,
    explanation: 'ISRO का मुख्यालय बेंगलुरु (कर्नाटक) में स्थित है।',
  },
  {
    id: 'g4',
    subject: 'gk',
    subjectLabel: 'सामान्य ज्ञान',
    question: 'चंद्रयान-3 ने चंद्रमा के दक्षिणी ध्रुव पर कब सफल लैंडिंग की थी?',
    options: ['14 जुलाई 2023', '23 अगस्त 2023', '15 अगस्त 2022', '5 सितंबर 2023'],
    correctIndex: 1,
    explanation: '23 अगस्त 2023 को चंद्रयान-3 ने चंद्रमा के दक्षिणी ध्रुव पर सफल लैंडिंग की थी।',
  },
];

export type QuizSubjectFilter = 'all' | SubjectKey;

export function shuffleQuestions<T>(items: readonly T[], randomFn: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuizDeck(
  filter: QuizSubjectFilter,
  randomFn: () => number = Math.random
): QuizQuestion[] {
  const filtered = filter === 'all' ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.subject === filter);
  return shuffleQuestions(filtered, randomFn);
}

export function checkQuizAnswer(question: QuizQuestion, selectedIndex: number) {
  const isCorrect = selectedIndex === question.correctIndex;
  return {
    isCorrect,
    correctOption: question.options[question.correctIndex],
    explanation: question.explanation,
  };
}

export function calculateAccuracy(correctCount: number, totalAnswered: number): number {
  if (totalAnswered <= 0) return 0;
  return Math.round((correctCount / totalAnswered) * 100);
}
