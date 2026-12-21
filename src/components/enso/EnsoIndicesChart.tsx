import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoIndex } from '../../api/endpoints/enso';
import type { EnsoIndexName } from '../../api/types/enso';
import { formatEnsoPeriod, formatEnsoValue, isCelsiusEnsoIndex } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoLineChart } from './EnsoLineChart';

const ENSO_THRESHOLD = 0.5;
const CHART_INDICES: EnsoIndexName[] = ['roni', 'oni', 'nino34_weekly', 'mei', 'soi'];
const INVERTED_INDICES = new Set<EnsoIndexName>(['soi']);
const RANGES = { '10': 10, '30': 30, all: null } as const;

type RangeId = keyof typeof RANGES;

function rangeStart(range: RangeId): string | undefined {
  const years = RANGES[range];
  return years === null ? undefined : `${new Date().getUTCFullYear() - years}-01-01`;
}

function OptionButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded px-2 py-1 text-xs transition-colors border ${
        active
          ? 'bg-secondary-container/20 text-secondary-container border-secondary-container/40'
          : 'text-on-surface-variant border-white/10 hover:text-secondary'
      }`}
    >
      {label}
    </button>
  );
}

export function EnsoIndicesChart() {
  const { t } = useTranslation();
  const [index, setIndex] = useState<EnsoIndexName>('roni');
  const [range, setRange] = useState<RangeId>('30');
  const from = rangeStart(range);
  const inverted = INVERTED_INDICES.has(index);

  const series = useQuery({
    queryKey: ['enso', 'index', index, from],
    queryFn: () => fetchEnsoIndex(index, from),
    staleTime: 6 * 3_600_000,
  });

  const points = series.data?.points ?? [];
  const latest = points[points.length - 1];
  const frequency = series.data?.frequency ?? 'seasonal';

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <h3 className="text-lg font-medium mb-3">{t('enso.chart.title')}</h3>
      <div className="flex flex-wrap gap-1 mb-2">
        {CHART_INDICES.map((id) => (
          <OptionButton key={id} active={index === id} label={t(`enso.indices.${id}`)} onClick={() => setIndex(id)} />
        ))}
      </div>
      <div className="flex flex-wrap gap-1 mb-3">
        {(Object.keys(RANGES) as RangeId[]).map((id) => (
          <OptionButton key={id} active={range === id} label={t(`enso.chart.range.${id}`)} onClick={() => setRange(id)} />
        ))}
      </div>
      {series.isLoading && <PanelLoading />}
      {series.isError && <PanelError error={series.error} />}
      {series.data && points.length === 0 && <PanelEmpty message={t('errors.noData')} />}
      {latest && (
        <div className="space-y-2">
          <EnsoLineChart
            points={points}
            threshold={ENSO_THRESHOLD}
            celsius={isCelsiusEnsoIndex(index)}
            inverted={inverted}
            ariaLabel={t('enso.chart.ariaLabel', { index: t(`enso.indices.${index}`) })}
          />
          <p className="text-xs text-on-surface">
            {t('enso.chart.latest', {
              value: formatEnsoValue(latest.value, index),
              period: formatEnsoPeriod(latest.date, frequency),
            })}
          </p>
          <p className="text-[10px] text-outline">
            {t(inverted ? 'enso.chart.thresholdsInverted' : 'enso.chart.thresholds')}
          </p>
        </div>
      )}
    </GlassCard>
  );
}
