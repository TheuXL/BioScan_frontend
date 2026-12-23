import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { EnsoPlume, EnsoPlumePoint, EnsoValue } from '../../api/types/enso';
import { formatLocale } from '../../i18n';
import { formatAnomaly } from '../../lib/format';
import { EnsoOptionButton } from './EnsoOptionButton';

const WIDTH = 640;
const HEIGHT = 260;
const PAD = { top: 22, right: 16, bottom: 36, left: 42 };
const MODEL_COLORS = ['#FF8C42', '#4ADE80', '#FFD166', '#C4B5FD', '#F472B6', '#93C5FD'];

interface ChartPoint {
  time: number;
  value: number;
}

function monthlyObserved(points: EnsoValue[]): ChartPoint[] {
  const groups = new Map<string, number[]>();
  points.forEach((point) => {
    const date = new Date(point.date);
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    const bucket = groups.get(key) ?? [];
    bucket.push(point.value);
    groups.set(key, bucket);
  });
  return [...groups.entries()].map(([key, values]) => {
    const [year, month] = key.split('-').map(Number);
    return {
      time: Date.UTC(year, month, 1),
      value: values.reduce((sum, value) => sum + value, 0) / values.length,
    };
  });
}

function axisTicks(min: number, max: number): number[] {
  const ticks: number[] = [];
  for (let value = Math.ceil(min); value <= Math.floor(max); value += 1) ticks.push(value);
  return ticks;
}

function forecastPoints(points: EnsoPlumePoint[], origin?: ChartPoint): ChartPoint[] {
  const mapped = points.map((point) => ({ time: new Date(point.date).getTime(), value: point.value }));
  if (!origin) return mapped;
  return [origin, ...mapped.filter((point) => point.time > origin.time)];
}

export function EnsoPlumeChart({ observed, plume }: { observed: EnsoValue[]; plume: EnsoPlume }) {
  const { t } = useTranslation();
  const [showModels, setShowModels] = useState(false);
  const observedPoints = useMemo(() => monthlyObserved(observed), [observed]);
  const models = plume.models.filter((model) => model.points.length > 0);
  const ensemble = models.find((model) => model.id === 'NMME') ?? models[0];
  const members = models.filter((model) => model.id !== ensemble?.id);

  const origin = observedPoints[observedPoints.length - 1];
  const forecastStart = origin?.time ?? (ensemble ? new Date(ensemble.points[0].date).getTime() : 0);
  const series = [
    { id: 'observed', color: '#F8FBFF', width: 2.4, dashed: false, points: observedPoints },
    ...(ensemble
      ? [{
        id: ensemble.id,
        color: '#00F1FE',
        width: 2.6,
        dashed: false,
        points: forecastPoints(ensemble.points, origin),
      }]
      : []),
    ...(showModels
      ? members.map((model, index) => ({
        id: model.id,
        color: MODEL_COLORS[index % MODEL_COLORS.length],
        width: 1.3,
        dashed: true,
        points: forecastPoints(model.points, origin),
      }))
      : []),
  ].filter((item) => item.points.length > 0);

  const times = series.flatMap((item) => item.points.map((point) => point.time));
  const values = series.flatMap((item) => item.points.map((point) => point.value));
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);
  const rawMax = Math.max(0.8, ...values);
  const rawMin = Math.min(-0.8, ...values);
  const max = Math.ceil(rawMax * 2) / 2;
  const min = Math.floor(rawMin * 2) / 2;
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (time: number) => PAD.left + ((time - minTime) / (maxTime - minTime || 1)) * plotWidth;
  const y = (value: number) => PAD.top + plotHeight - ((value - min) / (max - min || 1)) * plotHeight;

  const monthTicks: number[] = [];
  const cursor = new Date(minTime);
  cursor.setUTCDate(1);
  while (cursor.getTime() <= maxTime) {
    if (cursor.getUTCMonth() % 3 === 0) monthTicks.push(cursor.getTime());
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  const monthLabel = (time: number) =>
    new Intl.DateTimeFormat(formatLocale(), { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(time));

  return (
    <div dir="ltr" className="space-y-2">
      <div className="flex flex-wrap gap-1">
        <EnsoOptionButton
          active={showModels}
          label={t('enso.forecast.models')}
          onClick={() => setShowModels((current) => !current)}
        />
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t('enso.forecast.plumeChart')} className="w-full h-64">
        {forecastStart > 0 && (
          <rect
            x={x(forecastStart)}
            y={PAD.top}
            width={Math.max(0, WIDTH - PAD.right - x(forecastStart))}
            height={plotHeight}
            fill="rgba(0, 241, 254, 0.05)"
          />
        )}
        {axisTicks(min, max).map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              className={tick === 0 ? 'stroke-white/25' : 'stroke-white/10'}
            />
            <text x={PAD.left - 8} y={y(tick) + 3} textAnchor="end" className="fill-outline text-[11px]">
              {formatAnomaly(tick, false)}
            </text>
          </g>
        ))}
        <text x={PAD.left - 8} y={12} textAnchor="end" className="fill-outline text-[10px]">°C</text>
        {monthTicks.map((tick) => (
          <text key={tick} x={x(tick)} y={HEIGHT - 12} textAnchor="middle" className="fill-outline text-[10px]">
            {monthLabel(tick)}
          </text>
        ))}
        {forecastStart > 0 && (
          <line
            x1={x(forecastStart)}
            x2={x(forecastStart)}
            y1={PAD.top}
            y2={PAD.top + plotHeight}
            className="stroke-secondary-container/50"
            strokeDasharray="3 4"
          />
        )}
        {series.map((item) => (
          <path
            key={item.id}
            d={item.points.map((point, index) => `${index === 0 ? 'M' : 'L'}${x(point.time).toFixed(1)},${y(point.value).toFixed(1)}`).join('')}
            fill="none"
            stroke={item.color}
            strokeWidth={item.width}
            strokeDasharray={item.dashed ? '5 4' : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div className="flex flex-wrap gap-3 text-[10px] text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-white" aria-hidden />
          {t('enso.forecast.observed')}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-secondary-container" aria-hidden />
          {ensemble?.name ?? 'NMME'}
        </span>
        {showModels && members.map((model, index) => (
          <span key={model.id} className="flex items-center gap-1">
            <span className="w-3 h-0.5" style={{ background: MODEL_COLORS[index % MODEL_COLORS.length] }} aria-hidden />
            {model.name}
          </span>
        ))}
      </div>
    </div>
  );
}
