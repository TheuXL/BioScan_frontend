import type { EnsoValue } from '../../api/types/enso';
import { formatAnomaly } from '../../lib/format';

const WIDTH = 300;
const HEIGHT = 120;

interface EnsoLineChartProps {
  points: EnsoValue[];
  threshold: number;
  ariaLabel: string;
  celsius?: boolean;
  inverted?: boolean;
  startLabel?: string;
  endLabel?: string;
}

export function EnsoLineChart({
  points,
  threshold,
  ariaLabel,
  celsius = true,
  inverted = false,
  startLabel,
  endLabel,
}: EnsoLineChartProps) {
  const elNinoThreshold = inverted ? -threshold : threshold;
  const values = points.map((point) => point.value);
  const max = Math.max(threshold, ...values);
  const min = Math.min(-threshold, ...values);
  const span = max - min;
  const x = (position: number) => (points.length > 1 ? (position / (points.length - 1)) * WIDTH : WIDTH / 2);
  const y = (value: number) => HEIGHT - ((value - min) / span) * HEIGHT;
  const path = points
    .map((point, position) => `${position === 0 ? 'M' : 'L'}${x(position).toFixed(1)},${y(point.value).toFixed(1)}`)
    .join('');
  const firstYear = new Date(points[0].date).getUTCFullYear();
  const lastYear = new Date(points[points.length - 1].date).getUTCFullYear();

  return (
    <div dir="ltr">
      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-[10px] text-outline shrink-0 w-14 text-end">
          <span>{formatAnomaly(max, celsius)}</span>
          <span>{formatAnomaly(min, celsius)}</span>
        </div>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={ariaLabel}
          className="flex-1 min-w-0 h-32"
        >
          <line x1={0} x2={WIDTH} y1={y(0)} y2={y(0)} className="stroke-white/20" vectorEffect="non-scaling-stroke" />
          <line
            x1={0}
            x2={WIDTH}
            y1={y(elNinoThreshold)}
            y2={y(elNinoThreshold)}
            strokeDasharray="4 4"
            className="stroke-alert-orange/60"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={0}
            x2={WIDTH}
            y1={y(-elNinoThreshold)}
            y2={y(-elNinoThreshold)}
            strokeDasharray="4 4"
            className="stroke-secondary-container/60"
            vectorEffect="non-scaling-stroke"
          />
          <path d={path} fill="none" strokeWidth={1.5} className="stroke-secondary" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex justify-between text-[10px] text-outline ms-16">
        <span>{startLabel ?? firstYear}</span>
        <span>{endLabel ?? lastYear}</span>
      </div>
    </div>
  );
}
