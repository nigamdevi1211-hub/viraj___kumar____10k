import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Download, Eraser, Eye, EyeOff, PaintBucket, Redo2, Trash2, Undo2 } from 'lucide-react';
import {
  canRedo,
  canUndo,
  clampOpacity,
  clearHistory,
  createInitialHistory,
  getSymmetryPoints,
  pushStroke,
  redoHistory,
  type CanvasHistoryState,
  type Point,
  type Stroke,
  type SymmetryMode,
  undoHistory,
} from '../utils/rangoliMath';

const CANVAS_WIDTH = 640;
const CANVAS_HEIGHT = 480;

const BRUSH_SWATCHES = [
  '#e11d48', // Kumkum Rose
  '#f59e0b', // Marigold
  '#10b981', // Emerald
  '#2563eb', // Indigo Blue
  '#7c3aed', // Royal Violet
  '#ffffff', // Chalk White
  '#0f172a', // Deep Ink
];

const BG_SWATCHES = [
  { color: '#ffffff', label: 'श्वेत' },
  { color: '#fef9c3', label: 'हल्का पीला' },
  { color: '#f1f5f9', label: 'हल्का स्लेट' },
  { color: '#1e1b4b', label: 'गहरा नीला' },
  { color: '#450a0a', label: 'गेरुआ/मैरून' },
];

function drawStrokeOnContext(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  width: number,
  height: number
) {
  if (stroke.points.length === 0) return;

  const center = { x: width / 2, y: height / 2 };
  const armCount = stroke.mirror && stroke.symmetry > 1 ? stroke.symmetry * 2 : stroke.symmetry;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke.size;

  if (stroke.isEraser) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.globalAlpha = 1;
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.globalAlpha = stroke.opacity;
  }

  const transformedSamples = stroke.points.map((pt) =>
    getSymmetryPoints(pt, center, stroke.symmetry, stroke.mirror)
  );

  for (let arm = 0; arm < armCount; arm++) {
    ctx.beginPath();
    const first = transformedSamples[0][arm];
    if (!first) continue;

    if (transformedSamples.length === 1) {
      ctx.arc(first.x, first.y, stroke.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < transformedSamples.length; i++) {
        const pt = transformedSamples[i][arm];
        if (pt) ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawGuidesOverlay(ctx: CanvasRenderingContext2D, symmetry: SymmetryMode, bgColor: string) {
  if (symmetry <= 1) return;
  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2;
  const radius = Math.hypot(cx, cy);

  // Choose subtle contrasting guide line tone based on background luminance
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.slice(0, 2) || 'ff', 16);
  const g = parseInt(hex.slice(2, 4) || 'ff', 16);
  const b = parseInt(hex.slice(4, 6) || 'ff', 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const lineColor = luminance < 0.45 ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.12)';

  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);

  for (let i = 0; i < symmetry; i++) {
    const angle = (2 * Math.PI * i) / symmetry;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = lineColor;
  ctx.fill();
  ctx.restore();
}

export function RangoliStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeLayerRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const [history, setHistory] = useState<CanvasHistoryState>(() => createInitialHistory());
  const [brushColor, setBrushColor] = useState('#e11d48');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(5);
  const [opacityPercent, setOpacityPercent] = useState(100);
  const [symmetry, setSymmetry] = useState<SymmetryMode>(8);
  const [mirror, setMirror] = useState(true);
  const [isEraser, setIsEraser] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);

  const renderComposite = useCallback(
    (strokes: Stroke[], activeStroke: Stroke | null, includeGuides: boolean) => {
      const mainCanvas = canvasRef.current;
      if (!mainCanvas) return;
      const mainCtx = mainCanvas.getContext('2d');
      if (!mainCtx) return;

      if (!strokeLayerRef.current) {
        const layer = document.createElement('canvas');
        layer.width = CANVAS_WIDTH;
        layer.height = CANVAS_HEIGHT;
        strokeLayerRef.current = layer;
      }
      const layerCanvas = strokeLayerRef.current;
      const layerCtx = layerCanvas.getContext('2d');
      if (!layerCtx) return;

      // Render strokes onto transparent offscreen layer so eraser reveals background color cleanly
      layerCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      for (const stroke of strokes) {
        drawStrokeOnContext(layerCtx, stroke, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
      if (activeStroke) {
        drawStrokeOnContext(layerCtx, activeStroke, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      // Composite background color + stroke layer onto visible canvas
      mainCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      mainCtx.fillStyle = bgColor;
      mainCtx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      mainCtx.drawImage(layerCanvas, 0, 0);

      if (includeGuides) {
        drawGuidesOverlay(mainCtx, symmetry, bgColor);
      }
    },
    [bgColor, symmetry]
  );

  useEffect(() => {
    renderComposite(history.present, activeStrokeRef.current, showGuides);
  }, [history.present, showGuides, renderComposite]);

  const handleUndo = useCallback(() => {
    setHistory((prev) => undoHistory(prev));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((prev) => redoHistory(prev));
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  function getCanvasPoint(e: ReactPointerEvent<HTMLCanvasElement>): Point {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getCanvasPoint(e);
    const newStroke: Stroke = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      points: [point],
      color: brushColor,
      size: brushSize,
      opacity: clampOpacity(opacityPercent / 100),
      symmetry,
      mirror,
      isEraser,
    };
    activeStrokeRef.current = newStroke;
    setIsDrawing(true);
    renderComposite(history.present, newStroke, showGuides);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!isDrawing || !activeStrokeRef.current) return;
    const point = getCanvasPoint(e);
    activeStrokeRef.current = {
      ...activeStrokeRef.current,
      points: [...activeStrokeRef.current.points, point],
    };
    renderComposite(history.present, activeStrokeRef.current, showGuides);
  }

  function finishStroke() {
    if (!activeStrokeRef.current) return;
    const committed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setHistory((prev) => pushStroke(prev, committed));
  }

  function handleClear() {
    activeStrokeRef.current = null;
    setIsDrawing(false);
    setHistory((prev) => clearHistory(prev));
  }

  function handleDownloadPng() {
    // Export without guide lines so the rangoli artwork is spotless
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_WIDTH;
    exportCanvas.height = CANVAS_HEIGHT;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    const layer = document.createElement('canvas');
    layer.width = CANVAS_WIDTH;
    layer.height = CANVAS_HEIGHT;
    const layerCtx = layer.getContext('2d');
    if (!layerCtx) return;

    for (const stroke of history.present) {
      drawStrokeOnContext(layerCtx, stroke, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.drawImage(layer, 0, 0);

    const link = document.createElement('a');
    link.download = `viraj-rangoli-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  }

  const undoDisabled = !canUndo(history);
  const redoDisabled = !canRedo(history);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">रंगोली व ड्राइंग स्टूडियो</h1>
          <p className="mt-1 text-sm text-slate-600">
            सममिति चुनें, पारदर्शिता और कैनवास का बैकग्राउंड रंग बदलें, Undo/Redo करें और PNG सेव करें।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoDisabled}
            aria-label="पूर्ववत (Undo)"
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoDisabled}
            aria-label="पुनः करें (Redo)"
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
            <span>Redo</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>PNG डाउनलोड करें</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Canvas Stage */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600">
            <span>
              मोड: <strong className="text-slate-900">{symmetry === 1 ? 'सामान्य ड्राइंग' : `${symmetry}x रंगोली सममिति`}</strong>
              {' · '}
              स्ट्रोक: <strong className="font-mono-tabular text-slate-900">{history.present.length}</strong>
            </span>
            <button
              type="button"
              onClick={() => setShowGuides((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {showGuides ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{showGuides ? 'गाइड छिपाएं' : 'गाइड दिखाएं'}</span>
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-100">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              data-testid="rangoli-canvas"
              data-stroke-count={history.present.length}
              data-bg-color={bgColor}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="block aspect-[4/3] w-full touch-none cursor-crosshair"
            />
          </div>
        </div>

        {/* Control Deck */}
        <aside className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4">
          {/* Symmetry Mode */}
          <div>
            <label htmlFor="symmetrySelect" className="block text-xs font-bold text-slate-700">
              सममिति मोड (Symmetry)
            </label>
            <select
              id="symmetrySelect"
              value={symmetry}
              onChange={(e) => setSymmetry(Number(e.target.value) as SymmetryMode)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              <option value={1}>सामान्य ड्राइंग (1x)</option>
              <option value={4}>रंगोली (4x सममिति)</option>
              <option value={6}>रंगोली (6x सममिति)</option>
              <option value={8}>रंगोली (8x सममिति)</option>
              <option value={12}>रंगोली (12x सममिति)</option>
            </select>

            {symmetry > 1 && (
              <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={mirror}
                  onChange={(e) => setMirror(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>दर्पण सममिति (Mirror Petals)</span>
              </label>
            )}
          </div>

          <hr className="border-slate-200" />

          {/* Brush Color */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="colorPicker" className="text-xs font-bold text-slate-700">
                ब्रश का रंग
              </label>
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                {brushColor.toUpperCase()}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                id="colorPicker"
                type="color"
                value={brushColor}
                onChange={(e) => {
                  setBrushColor(e.target.value);
                  setIsEraser(false);
                }}
                className="h-9 w-11 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
              />
              {BRUSH_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`रंग चुनें ${swatch}`}
                  onClick={() => {
                    setBrushColor(swatch);
                    setIsEraser(false);
                  }}
                  style={{ backgroundColor: swatch }}
                  className={`h-7 w-7 rounded-md border transition-transform ${
                    !isEraser && brushColor.toLowerCase() === swatch.toLowerCase()
                      ? 'scale-110 border-indigo-600 ring-2 ring-indigo-300'
                      : 'border-slate-300 hover:scale-105'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Canvas Background Color Picker */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="bgColorPicker" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <PaintBucket className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>कैनवास बैकग्राउंड रंग</span>
              </label>
              <span className="font-mono-tabular text-xs font-medium text-slate-500">
                {bgColor.toUpperCase()}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                id="bgColorPicker"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
              />
              {BG_SWATCHES.map((swatch) => (
                <button
                  key={swatch.color}
                  type="button"
                  title={swatch.label}
                  aria-label={`बैकग्राउंड रंग ${swatch.label}`}
                  onClick={() => setBgColor(swatch.color)}
                  style={{ backgroundColor: swatch.color }}
                  className={`h-7 w-7 rounded-md border transition-transform ${
                    bgColor.toLowerCase() === swatch.color.toLowerCase()
                      ? 'scale-110 border-indigo-600 ring-2 ring-indigo-300'
                      : 'border-slate-300 hover:scale-105'
                  }`}
                />
              ))}
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Brush Size Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <label htmlFor="brushSize">ब्रश साइज</label>
              <span className="font-mono-tabular text-slate-600">{brushSize} px</span>
            </div>
            <input
              id="brushSize"
              type="range"
              min={2}
              max={24}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          {/* Adjustable Opacity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <label htmlFor="brushOpacity">पारदर्शिता (Opacity)</label>
              <span data-testid="opacity-value" className="font-mono-tabular text-slate-600">
                {opacityPercent}%
              </span>
            </div>
            <input
              id="brushOpacity"
              type="range"
              min={10}
              max={100}
              step={5}
              value={opacityPercent}
              onChange={(e) => setOpacityPercent(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <hr className="border-slate-200" />

          {/* Tool Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsEraser((prev) => !prev)}
              aria-pressed={isEraser}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                isEraser
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>{isEraser ? 'रबर सक्रिय' : 'रबर (Eraser)'}</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={history.present.length === 0}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>साफ़ करें</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
