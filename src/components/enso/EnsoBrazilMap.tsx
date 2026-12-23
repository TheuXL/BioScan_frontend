import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { BrazilMapGrid } from '../../api/types/enso';
import { BRAZIL_STATES } from '../../lib/brazilStates';
import { formatAnomaly, formatRainAnomaly } from '../../lib/format';

const SIZE = 640;
const VIEW = { west: -74.2, east: -34.4, south: -34.2, north: 5.6 };

const TEMP_STOPS: [number, [number, number, number]][] = [
  [-5, [33, 102, 172]],
  [-2.5, [103, 169, 207]],
  [-1, [209, 229, 240]],
  [0, [236, 236, 230]],
  [1, [253, 219, 199]],
  [2.5, [239, 138, 98]],
  [4, [214, 72, 62]],
  [5, [165, 15, 36]],
];

const RAIN_STOPS: [number, [number, number, number]][] = [
  [-360, [102, 62, 12]],
  [-180, [166, 97, 26]],
  [-80, [223, 194, 125]],
  [0, [236, 236, 230]],
  [80, [128, 205, 193]],
  [180, [53, 151, 143]],
  [360, [1, 102, 94]],
];

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - VIEW.west) / (VIEW.east - VIEW.west)) * SIZE;
  const y = ((VIEW.north - lat) / (VIEW.north - VIEW.south)) * SIZE;
  return [x, y];
}

function unproject(x: number, y: number): [number, number] {
  const lon = VIEW.west + (x / SIZE) * (VIEW.east - VIEW.west);
  const lat = VIEW.north - (y / SIZE) * (VIEW.north - VIEW.south);
  return [lon, lat];
}

function mix(from: [number, number, number], to: [number, number, number], amount: number): [number, number, number] {
  return [
    Math.round(from[0] + (to[0] - from[0]) * amount),
    Math.round(from[1] + (to[1] - from[1]) * amount),
    Math.round(from[2] + (to[2] - from[2]) * amount),
  ];
}

function colorFor(value: number, stops: [number, [number, number, number]][]): [number, number, number] {
  if (value <= stops[0][0]) return stops[0][1];
  if (value >= stops[stops.length - 1][0]) return stops[stops.length - 1][1];
  const index = stops.findIndex((stop, position) => position < stops.length - 1 && value >= stop[0] && value <= stops[position + 1][0]);
  const [startValue, startColor] = stops[index];
  const [endValue, endColor] = stops[index + 1];
  return mix(startColor, endColor, (value - startValue) / (endValue - startValue));
}

function cell(map: BrazilMapGrid, column: number, row: number): number | null {
  if (column < 0 || row < 0 || column >= map.columns || row >= map.rows) return null;
  return map.values[row * map.columns + column];
}

function sample(map: BrazilMapGrid, lon: number, lat: number): number | null {
  const x = (lon - map.lonStart) / map.step;
  const y = (lat - map.latStart) / map.step;
  const column = Math.floor(x);
  const row = Math.floor(y);
  const corners = [
    cell(map, column, row),
    cell(map, column + 1, row),
    cell(map, column, row + 1),
    cell(map, column + 1, row + 1),
  ];
  if (corners.some((value) => value === null)) {
    const nearest = cell(map, Math.round(x), Math.round(y));
    return nearest;
  }
  const tx = x - column;
  const ty = y - row;
  const top = (corners[0] as number) * (1 - tx) + (corners[1] as number) * tx;
  const bottom = (corners[2] as number) * (1 - tx) + (corners[3] as number) * tx;
  return top * (1 - ty) + bottom * ty;
}

function traceStates(ctx: CanvasRenderingContext2D) {
  BRAZIL_STATES.forEach((state) => {
    state.rings.forEach((ring) => {
      ctx.beginPath();
      ring.forEach(([lon, lat], index) => {
        const [x, y] = project(lon, lat);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    });
  });
}

function buildMask(): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8ClampedArray(SIZE * SIZE * 4);
  ctx.fillStyle = '#fff';
  traceStates(ctx);
  return ctx.getImageData(0, 0, SIZE, SIZE).data;
}

export function EnsoBrazilMap({ map }: { map: BrazilMapGrid }) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mask = useMemo(() => buildMask(), []);
  const [hover, setHover] = useState<{ lon: number; lat: number; value: number | null } | null>(null);
  const temperature = map.variable === 'temperature';
  const stops = temperature ? TEMP_STOPS : RAIN_STOPS;

  const formatValue = (value: number | null) => {
    if (value === null) return '—';
    return temperature ? formatAnomaly(value) : formatRainAnomaly(value);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const image = ctx.createImageData(SIZE, SIZE);
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        const offset = (y * SIZE + x) * 4;
        const alpha = mask[offset + 3];
        if (alpha < 8) {
          image.data[offset + 3] = 0;
          continue;
        }
        const [lon, lat] = unproject(x + 0.5, y + 0.5);
        const value = sample(map, lon, lat);
        if (value === null) {
          image.data[offset + 3] = 0;
          continue;
        }
        const [red, green, blue] = colorFor(value, stops);
        image.data[offset] = red;
        image.data[offset + 1] = green;
        image.data[offset + 2] = blue;
        image.data[offset + 3] = alpha;
      }
    }
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.putImageData(image, 0, 0);
    ctx.strokeStyle = 'rgba(8, 16, 28, 0.55)';
    ctx.lineWidth = 1;
    BRAZIL_STATES.forEach((state) => {
      state.rings.forEach((ring) => {
        ctx.beginPath();
        ring.forEach(([lon, lat], index) => {
          const [x, y] = project(lon, lat);
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.stroke();
      });
    });
  }, [map, mask, stops]);

  const readPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * SIZE;
    const y = ((clientY - rect.top) / rect.height) * SIZE;
    const offset = (Math.floor(y) * SIZE + Math.floor(x)) * 4;
    if (mask[offset + 3] < 20) {
      setHover(null);
      return;
    }
    const [lon, lat] = unproject(x, y);
    setHover({ lon, lat, value: sample(map, lon, lat) });
  };

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={t(temperature ? 'enso.brazil.mapTempAria' : 'enso.brazil.mapRainAria')}
        className="w-full max-w-xl mx-auto aspect-square rounded-lg bg-[#07111d]"
        onMouseMove={(event) => readPointer(event.clientX, event.clientY)}
        onMouseLeave={() => setHover(null)}
        onClick={(event) => readPointer(event.clientX, event.clientY)}
      />
      <p className="text-xs text-on-surface">
        {hover
          ? t('enso.brazil.mapHover', { lat: hover.lat.toFixed(1), lon: hover.lon.toFixed(1), value: formatValue(hover.value) })
          : t('enso.brazil.mapHint')}
      </p>
      <div className="flex items-center gap-2 text-[10px] text-outline">
        <span>{formatValue(stops[0][0])}</span>
        <span
          className="h-2 flex-1 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${stops.map((stop) => `rgb(${stop[1].join(',')})`).join(', ')})`,
          }}
        />
        <span>{formatValue(stops[stops.length - 1][0])}</span>
      </div>
    </div>
  );
}
