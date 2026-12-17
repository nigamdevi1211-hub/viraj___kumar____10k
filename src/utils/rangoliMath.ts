export interface Point {
  x: number;
  y: number;
}

export type SymmetryMode = 1 | 4 | 6 | 8 | 12;

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  opacity: number; // 0.1 to 1.0
  symmetry: SymmetryMode;
  mirror: boolean;
  isEraser: boolean;
}

export interface CanvasHistoryState {
  past: Stroke[][];
  present: Stroke[];
  future: Stroke[][];
}

export function createInitialHistory(): CanvasHistoryState {
  return {
    past: [],
    present: [],
    future: [],
  };
}

export function pushStroke(state: CanvasHistoryState, stroke: Stroke): CanvasHistoryState {
  return {
    past: [...state.past, state.present],
    present: [...state.present, stroke],
    future: [],
  };
}

export function undoHistory(state: CanvasHistoryState): CanvasHistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  const newPast = state.past.slice(0, -1);
  return {
    past: newPast,
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoHistory(state: CanvasHistoryState): CanvasHistoryState {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  const newFuture = state.future.slice(1);
  return {
    past: [...state.past, state.present],
    present: next,
    future: newFuture,
  };
}

export function clearHistory(state: CanvasHistoryState): CanvasHistoryState {
  if (state.present.length === 0) return state;
  return {
    past: [...state.past, state.present],
    present: [],
    future: [],
  };
}

export function canUndo(state: CanvasHistoryState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: CanvasHistoryState): boolean {
  return state.future.length > 0;
}

export function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(1, Math.max(0.1, Number(value.toFixed(2))));
}

/**
 * Generates rotated (and optionally mirrored) copies of a point around a center.
 * Used for both rendering strokes and testing symmetry geometry deterministically.
 */
export function getSymmetryPoints(
  point: Point,
  center: Point,
  symmetry: SymmetryMode,
  mirror = true
): Point[] {
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  const results: Point[] = [];

  for (let i = 0; i < symmetry; i++) {
    const angle = (2 * Math.PI * i) / symmetry;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Rotated point
    results.push({
      x: center.x + dx * cos - dy * sin,
      y: center.y + dx * sin + dy * cos,
    });

    // Optional reflection across local radial axis for kaleidoscopic rangoli petals
    if (mirror && symmetry > 1) {
      const mx = dx;
      const my = -dy;
      results.push({
        x: center.x + mx * cos - my * sin,
        y: center.y + mx * sin + my * cos,
      });
    }
  }

  return results;
}
