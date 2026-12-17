import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQuizDeck,
  calculateAccuracy,
  checkQuizAnswer,
  QUIZ_BANK,
} from './quizLogic';

test('QUIZ_BANK has questions for all 6 subjects', () => {
  const subjects = new Set(QUIZ_BANK.map((q) => q.subject));
  assert.equal(subjects.size, 6);
});

test('buildQuizDeck filters by subject and preserves all items when shuffled', () => {
  const allDeck = buildQuizDeck('all', () => 0.42);
  assert.equal(allDeck.length, QUIZ_BANK.length);

  const mathDeck = buildQuizDeck('math', () => 0.5);
  assert.ok(mathDeck.length >= 4);
  assert.ok(mathDeck.every((q) => q.subject === 'math'));
});

test('checkQuizAnswer and calculateAccuracy evaluate answers accurately', () => {
  const q = QUIZ_BANK[0];
  const right = checkQuizAnswer(q, q.correctIndex);
  assert.equal(right.isCorrect, true);

  const wrong = checkQuizAnswer(q, (q.correctIndex + 1) % 4);
  assert.equal(wrong.isCorrect, false);

  assert.equal(calculateAccuracy(0, 0), 0);
  assert.equal(calculateAccuracy(3, 4), 75);
});
