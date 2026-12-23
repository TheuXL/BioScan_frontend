import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoIndex } from '../../api/endpoints/enso';
import type { EnsoIndexName } from '../../api/types/enso';
import { formatEnsoPeriod, formatEnsoValue, isCelsiusEnsoIndex } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelEmpty, PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoLineChart } from './EnsoLineChart';
import { EnsoOptionButton } from './EnsoOptionButton';

const ENSO_THRESHOLD = 0.5;
const CHART_INDICES: EnsoIndexName[] = ['roni', 'oni', 'nino34_weekly', 'mei', 'soi'];
const INVERTED_INDICES = new Set<EnsoIndexName>(['soi']);
const RANGES = { '10': 10, '30': 30, all: null } as const;

type RangeId = keyof typeof RANGES;

function rangeStart(range: RangeId): string | undefined {
  const years = RANGES[range];
  return years === null ? undefined : `${new Date().getUTCFullYear() - years}-01-01`;
}

export function EnsoIndicesChart() {
  const { t } = useTranslation();
  const [index, setIndex] = useState<EnsoIndexName>('roni');
  const [range, setRange] = useState<RangeId>('30');
  const [year, setYear] = useState<number | null>(null);
  const from = year ? `${year}-01-01` : rangeStart(range);
  const to = year ? `${year}-12-31` : undefined;
  const inverted = INVERTED_INDICES.has(index);
  const years = Array.from({ length: new Date().getUTCFullYear() - 1949 }, (_, offset) => new Date().getUTCFullYear() - offset);

  const series = useQuery({
    queryKey: ['enso', 'index', index, from, to],
    queryFn: () => fetchEnsoIndex(index, from, to),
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
          <EnsoOptionButton key={id} active={index === id} label={t(`enso.indices.${id}`)} onClick={() => setIndex(id)} />
        ))}
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {(Object.keys(RANGES) as RangeId[]).map((id) => (
          <EnsoOptionButton
            key={id}
            active={year === null && range === id}
            label={t(`enso.chart.range.${id}`)}
            onClick={() => {
              setYear(null);
              setRange(id);
            }}
          />
        ))}
      </div>
      <label className="flex items-center gap-2 mb-3 text-xs text-on-surface-variant">
        {t('enso.chart.year')}
        <select
          value={year ?? ''}
          onChange={(event) => setYear(event.target.value ? Number(event.target.value) : null)}
          className="min-h-11 rounded border border-white/10 bg-surface-container px-2 text-on-surface"
        >
          <option value="">{t('enso.chart.yearAll')}</option>
          {years.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </label>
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
            startLabel={formatEnsoPeriod(points[0].date, frequency)}
            endLabel={formatEnsoPeriod(latest.date, frequency)}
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
