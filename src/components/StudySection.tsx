import { useState, type FormEvent } from 'react';
import { BookOpen, Calculator, Grid3X3 } from 'lucide-react';
import {
  evaluateMathExpression,
  generateMultiplicationTable,
  SUBJECT_NOTES,
  SUBJECT_ORDER,
  type SubjectKey,
} from '../utils/studyLogic';

const PRESET_TABLES = [2, 5, 9, 12, 15, 19];
const CALC_KEYS = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+'];

export function StudySection() {
  const [tableInput, setTableInput] = useState('2');
  const [activeTableNum, setActiveTableNum] = useState(2);

  const [calcInput, setCalcInput] = useState('25 * 4 + 10');
  const [calcOutput, setCalcOutput] = useState<{ ok: boolean; text: string }>({
    ok: true,
    text: 'उत्तर: 110',
  });

  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('math');

  const tableRows = generateMultiplicationTable(activeTableNum);
  const currentSubject = SUBJECT_NOTES[selectedSubject];

  function handleGenerateTable(e?: FormEvent) {
    if (e) e.preventDefault();
    const parsed = parseInt(tableInput, 10);
    const validNum = Number.isFinite(parsed) ? Math.min(100, Math.max(1, parsed)) : 2;
    setTableInput(String(validNum));
    setActiveTableNum(validNum);
  }

  function handleCalculate(e?: FormEvent) {
    if (e) e.preventDefault();
    const result = evaluateMathExpression(calcInput);
    if (result.ok) {
      setCalcOutput({ ok: true, text: `उत्तर: ${result.formatted}` });
    } else {
      setCalcOutput({ ok: false, text: result.error });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">पढ़ाई — गणित और सभी विषय</h1>
          <p className="mt-1 text-sm text-slate-600">
            पहाड़ा जनरेटर, सुरक्षित गणित कैलकुलेटर और 6 विषयों के संक्षिप्त अध्ययन नोट्स।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Multiplication Table Generator */}
        <section
          aria-labelledby="table-heading"
          className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2.5">
            <Grid3X3 className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 id="table-heading" className="text-lg font-bold text-slate-900">
              गणित - पहाड़ा जनरेटर
            </h2>
          </div>

          <form onSubmit={handleGenerateTable} className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[140px] flex-1">
              <label htmlFor="tableNum" className="block text-xs font-semibold text-slate-600">
                संख्या चुनें (1 से 100)
              </label>
              <input
                id="tableNum"
                type="number"
                min={1}
                max={100}
                value={tableInput}
                onChange={(e) => setTableInput(e.target.value)}
                className="font-mono-tabular mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              पहाड़ा देखें
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">त्वरित:</span>
            {PRESET_TABLES.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setTableInput(String(num));
                  setActiveTableNum(num);
                }}
                className={`font-mono-tabular rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeTableNum === num
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <div
            data-testid="table-result"
            className="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/60"
          >
            {tableRows.map((row) => (
              <div
                key={row.multiplier}
                className="font-mono-tabular flex items-center justify-between px-4 py-2 text-sm font-medium text-slate-800"
              >
                <span>
                  {row.multiplicand} × {row.multiplier}
                </span>
                <span className="font-bold text-indigo-700">= {row.product}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Safe Math Calculator */}
        <section
          aria-labelledby="calc-heading"
          className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7"
        >
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 id="calc-heading" className="text-lg font-bold text-slate-900">
              आसान कैलकुलेटर
            </h2>
          </div>

          <form onSubmit={handleCalculate} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="calcInput" className="block text-xs font-semibold text-slate-600">
                गणितीय समीकरण लिखें
              </label>
              <input
                id="calcInput"
                type="text"
                value={calcInput}
                onChange={(e) => setCalcInput(e.target.value)}
                placeholder="जैसे: 25 * 4 + 10"
                className="font-mono-tabular mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              हल करें
            </button>
          </form>

          <div
            data-testid="calc-result"
            role="status"
            className={`font-mono-tabular mt-4 rounded-lg border px-4 py-3 text-base font-bold ${
              calcOutput.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {calcOutput.text}
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-slate-500">त्वरित कीपैड</p>
            <div className="grid grid-cols-6 gap-2">
              {CALC_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCalcInput((prev) => prev + key)}
                  className="font-mono-tabular min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCalcInput('');
                  setCalcOutput({ ok: true, text: 'उत्तर: 0' });
                }}
                className="min-h-[40px] rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                साफ़ (C)
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* All Subject Notes */}
      <section aria-labelledby="notes-heading" className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 id="notes-heading" className="text-lg font-bold text-slate-900">
              सभी विषय के मुख्य नोट्स
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="विषय चुनें">
            {SUBJECT_ORDER.map((key) => {
              const note = SUBJECT_NOTES[key];
              const isSelected = selectedSubject === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSubject(key)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isSelected
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {note.label}
                </button>
              );
            })}
          </div>
        </div>

        <div data-testid="subject-note-panel" className="mt-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {currentSubject.label} · {currentSubject.englishLabel}
            </p>
            <p className="mt-1 text-base font-medium text-slate-800">{currentSubject.summary}</p>
          </div>

          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {currentSubject.points.map((point) => (
              <article key={point.title} className="py-4">
                <h3 className="text-base font-bold text-slate-900">{point.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{point.detail}</p>
                {point.example && (
                  <p className="font-mono-tabular mt-2 text-xs font-medium text-indigo-700">
                    उदाहरण: {point.example}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
