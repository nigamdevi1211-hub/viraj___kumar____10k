import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  buildQuizDeck,
  calculateAccuracy,
  checkQuizAnswer,
  type QuizQuestion,
  type QuizSubjectFilter,
} from '../utils/quizLogic';
import { SUBJECT_NOTES, SUBJECT_ORDER } from '../utils/studyLogic';

const FILTER_OPTIONS: { id: QuizSubjectFilter; label: string }[] = [
  { id: 'all', label: 'सभी विषय' },
  ...SUBJECT_ORDER.map((key) => ({ id: key, label: SUBJECT_NOTES[key].label })),
];

export function QuizSection() {
  const [subjectFilter, setSubjectFilter] = useState<QuizSubjectFilter>('all');
  const [deck, setDeck] = useState<QuizQuestion[]>(() => buildQuizDeck('all'));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = deck[currentIndex];
  const accuracy = calculateAccuracy(score, answeredCount);

  function startNewQuiz(filter: QuizSubjectFilter) {
    setSubjectFilter(filter);
    setDeck(buildQuizDeck(filter));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  }

  function handleAnswer(optionIdx: number) {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optionIdx);
    setAnsweredCount((prev) => prev + 1);
    const result = checkQuizAnswer(currentQuestion, optionIdx);
    if (result.isCorrect) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  }

  const evaluation =
    selectedOption !== null && currentQuestion
      ? checkQuizAnswer(currentQuestion, selectedOption)
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">बदल-बदल कर आने वाली प्रश्नोत्तरी</h1>
          <p className="mt-1 text-sm text-slate-600">
            हर बार नए क्रम में प्रश्न पाएं और तुरंत सही उत्तर की जांच करें।
          </p>
        </div>

        <button
          type="button"
          onClick={() => startNewQuiz(subjectFilter)}
          className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>नया क्विज़ शुरू करें</span>
        </button>
      </div>

      {/* Subject filter */}
      <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1" role="group" aria-label="क्विज़ विषय फ़िल्टर">
        {FILTER_OPTIONS.map((item) => {
          const isActive = subjectFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => startNewQuiz(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {/* Clean unboxed metadata strip */}
        <div className="font-mono-tabular flex flex-wrap items-center gap-3 border-b border-slate-100 pb-4 text-xs font-medium text-slate-600 sm:text-sm">
          <span>
            स्कोर: <strong data-testid="quiz-score" className="text-slate-900">{score}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            प्रश्न:{' '}
            <strong className="text-slate-900">
              {Math.min(currentIndex + 1, deck.length)} / {deck.length}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            सटीकता: <strong className="text-slate-900">{accuracy}%</strong>
          </span>
          {currentQuestion && !finished && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-700">विषय: {currentQuestion.subjectLabel}</span>
            </>
          )}
        </div>

        {finished ? (
          <div className="py-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900">प्रश्नोत्तरी पूर्ण!</h2>
            <p className="mt-2 text-base text-slate-600">
              आपने <strong className="font-mono-tabular text-slate-900">{deck.length}</strong> में से{' '}
              <strong className="font-mono-tabular text-indigo-700">{score}</strong> प्रश्नों के सही उत्तर दिए ({accuracy}% सटीकता)।
            </p>
            <button
              type="button"
              onClick={() => startNewQuiz(subjectFilter)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>फिर से खेलें</span>
            </button>
          </div>
        ) : currentQuestion ? (
          <div className="mt-6 space-y-5">
            <h2 data-testid="quiz-question" className="text-xl font-bold leading-snug text-slate-900">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => {
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let stateClass =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                if (isAnswered) {
                  if (isCorrectOption) {
                    stateClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected) {
                    stateClass = 'border-rose-500 bg-rose-50 text-rose-950';
                  } else {
                    stateClass = 'border-slate-200 bg-slate-50 text-slate-500';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleAnswer(idx)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors sm:text-base ${stateClass}`}
                  >
                    <span>{option}</span>
                    {isAnswered && isCorrectOption && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>सही</span>
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrectOption && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        <span>गलत</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {evaluation && (
              <div
                data-testid="quiz-feedback"
                role="status"
                className={`rounded-lg border p-4 text-sm ${
                  evaluation.isCorrect
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-rose-200 bg-rose-50 text-rose-950'
                }`}
              >
                <p className="font-bold">
                  {evaluation.isCorrect
                    ? '✓ सही उत्तर!'
                    : `✗ गलत उत्तर — सही उत्तर: ${evaluation.correctOption}`}
                </p>
                <p className="mt-1 text-slate-700">{evaluation.explanation}</p>
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {currentIndex + 1 < deck.length ? 'अगला प्रश्न' : 'परिणाम देखें'}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
