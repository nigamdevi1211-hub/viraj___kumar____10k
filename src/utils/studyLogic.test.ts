import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateMathExpression,
  generateMultiplicationTable,
  SUBJECT_NOTES,
  SUBJECT_ORDER,
} from './studyLogic';

test('generateMultiplicationTable generates 10 rows and clamps bounds', () => {
  const table12 = generateMultiplicationTable(12);
  assert.equal(table12.length, 10);
  assert.deepEqual(table12[0], { multiplicand: 12, multiplier: 1, product: 12 });
  assert.deepEqual(table12[9], { multiplicand: 12, multiplier: 10, product: 120 });

  const clampedHigh = generateMultiplicationTable(500);
  assert.equal(clampedHigh[0].multiplicand, 100);

  const clampedLow = generateMultiplicationTable(-5);
  assert.equal(clampedLow[0].multiplicand, 1);
});

test('evaluateMathExpression safely computes precedence and parentheses', () => {
  const r1 = evaluateMathExpression('25 * 4 + 10');
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.value, 110);

  const r2 = evaluateMathExpression('(12 + 8) / 4 - 2');
  assert.equal(r2.ok, true);
  if (r2.ok) assert.equal(r2.value, 3);

  const r3 = evaluateMathExpression('15 × 2 + 5');
  assert.equal(r3.ok, true);
  if (r3.ok) assert.equal(r3.value, 35);
});

test('evaluateMathExpression rejects unsafe input and division by zero', () => {
  const divZero = evaluateMathExpression('10 / 0');
  assert.equal(divZero.ok, false);

  const injection = evaluateMathExpression('process.exit(1)');
  assert.equal(injection.ok, false);

  const empty = evaluateMathExpression('   ');
  assert.equal(empty.ok, false);
});

test('SUBJECT_NOTES covers all 6 subjects including english and gk', () => {
  assert.equal(SUBJECT_ORDER.length, 6);
  for (const key of SUBJECT_ORDER) {
    assert.ok(SUBJECT_NOTES[key]);
    assert.ok(SUBJECT_NOTES[key].points.length >= 3);
  }
});
