import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { EnsoFrequency, EnsoTrend, EnsoValue } from '../../api/types/enso';
import { formatAnomaly, formatEnsoPeriod } from '../../lib/format';

const TREND_ICONS: Record<EnsoTrend, typeof Minus> = {
  rising: TrendingUp,
  falling: TrendingDown,
  stable: Minus,
};

interface EnsoIndexValueProps {
  label: string;
  value: EnsoValue;
  frequency: EnsoFrequency;
  trend?: EnsoTrend | null;
  className?: string;
}

export function EnsoIndexValue({ label, value, frequency, trend, className = '' }: EnsoIndexValueProps) {
  const { t } = useTranslation();
  const TrendIcon = trend ? TREND_ICONS[trend] : null;

  return (
    <div className={`glass-panel rounded-lg p-2 ${className}`}>
      <p className="font-label text-outline uppercase text-[10px]">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-semibold text-on-surface">{formatAnomaly(value.value)}</span>
        {trend && TrendIcon && (
          <span className="flex items-center gap-1 text-xs text-on-surface-variant">
            <TrendIcon className="w-3.5 h-3.5" aria-hidden />
            {t(`enso.trend.${trend}`)}
          </span>
        )}
      </div>
      <p className="text-[11px] text-on-surface-variant">{formatEnsoPeriod(value.date, frequency)}</p>
    </div>
  );
}
