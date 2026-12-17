import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canRedo,
  canUndo,
  clampOpacity,
  clearHistory,
  createInitialHistory,
  getSymmetryPoints,
  pushStroke,
  redoHistory,
  type Stroke,
  undoHistory,
} from './rangoliMath';

function makeStroke(id: string, opacity = 1): Stroke {
  return {
    id,
    points: [
      { x: 260, y: 120 },
      { x: 270, y: 130 },
    ],
    color: '#e11d48',
    size: 6,
    opacity,
    symmetry: 8,
    mirror: true,
    isEraser: false,
  };
}

test('Undo and Redo history transitions work cleanly and reset future on new stroke', () => {
  let state = createInitialHistory();
  assert.equal(canUndo(state), false);
  assert.equal(canRedo(state), false);

  state = pushStroke(state, makeStroke('s1', 0.8));
  state = pushStroke(state, makeStroke('s2', 0.5));
  assert.equal(state.present.length, 2);
  assert.equal(canUndo(state), true);
  assert.equal(canRedo(state), false);

  state = undoHistory(state);
  assert.equal(state.present.length, 1);
  assert.equal(state.present[0].id, 's1');
  assert.equal(canRedo(state), true);

  state = redoHistory(state);
  assert.equal(state.present.length, 2);
  assert.equal(state.present[1].id, 's2');
  assert.equal(canRedo(state), false);

  state = undoHistory(state);
  state = pushStroke(state, makeStroke('s3', 0.9));
  assert.equal(state.present.length, 2);
  assert.equal(state.present[1].id, 's3');
  assert.equal(canRedo(state), false);

  state = clearHistory(state);
  assert.equal(state.present.length, 0);
  assert.equal(canUndo(state), true);
  state = undoHistory(state);
  assert.equal(state.present.length, 2);
});

test('clampOpacity enforces 0.1 to 1.0 bounds', () => {
  assert.equal(clampOpacity(0), 0.1);
  assert.equal(clampOpacity(0.65), 0.65);
  assert.equal(clampOpacity(1.5), 1);
  assert.equal(clampOpacity(Number.NaN), 1);
});

test('getSymmetryPoints generates expected rotational and mirrored coordinates', () => {
  const center = { x: 250, y: 200 };
  const point = { x: 300, y: 200 };

  const single = getSymmetryPoints(point, center, 1, false);
  assert.equal(single.length, 1);
  assert.deepEqual(single[0], point);

  const fourFold = getSymmetryPoints({ x: 250, y: 150 }, center, 4, false);
  assert.equal(fourFold.length, 4);
  assert.ok(Math.abs(fourFold[1].x - 300) < 1e-6);
  assert.ok(Math.abs(fourFold[1].y - 200) < 1e-6);

  const eightMirrored = getSymmetryPoints({ x: 270, y: 160 }, center, 8, true);
  assert.equal(eightMirrored.length, 16);
});
