import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoSignals } from '../../api/endpoints/enso';
import type { BrazilRegion, EnsoSignals, RegionCount, SignalStatus } from '../../api/types/enso';
import { formatAnomaly, formatEnsoPeriod, formatInteger } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoOptionButton } from './EnsoOptionButton';

const SIGNAL_DAYS = 7;
const SIGNAL_DAY_OPTIONS = [3, 7, 10];
const GISTEMP_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function countFor(counts: RegionCount[], region: BrazilRegion, status: SignalStatus = 'ok'): string {
  if (status === 'unavailable') return '—';
  return formatInteger(counts.find((item) => item.region === region)?.count ?? 0);
}

function EnsoSignalsBody({ signals }: { signals: EnsoSignals }) {
  const { t } = useTranslation();
  const { fires, events, alerts, globalTemperature } = signals;
  const columns = [
    t('enso.signals.fires'),
    t('enso.signals.events'),
    t('enso.signals.alerts'),
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-x-2 gap-y-1 text-xs">
        <span className="text-outline">{t('enso.signals.region')}</span>
        {columns.map((column) => (
          <span key={column} className="text-outline text-end">{column}</span>
        ))}
        {fires.byRegion.map(({ region }) => (
          <div key={region} className="contents text-on-surface">
            <span>{t(`enso.brazil.region.${region}`)}</span>
            <span className="text-end font-mono">{countFor(fires.byRegion, region, fires.status)}</span>
            <span className="text-end font-mono">{countFor(events.byRegion, region, events.status)}</span>
            <span className="text-end font-mono">{countFor(alerts.byRegion, region)}</span>
          </div>
        ))}
      </div>
      {globalTemperature && (
        <p className="text-xs text-on-surface-variant">
          {t('enso.signals.globalTemperature', {
            value: formatAnomaly(globalTemperature.anomaly),
            period: formatEnsoPeriod(
              new Date(Date.UTC(globalTemperature.year, GISTEMP_MONTHS.indexOf(globalTemperature.month), 1)).toISOString(),
              'monthly',
            ),
          })}
        </p>
      )}
      <p className="text-[10px] text-outline">{t('enso.signals.note', { days: signals.days })}</p>
      <div className="space-y-1">
        <p className="text-[11px] text-outline">
          {t('enso.signals.sources', { fires: fires.source, temperature: globalTemperature?.source ?? '—' })}
        </p>
        <EnsoExternalLink href={events.sourceUrl} label={events.source} />
      </div>
    </div>
  );
}

export function EnsoSignalsCard({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const [days, setDays] = useState(SIGNAL_DAYS);
  const selectedDays = detailed ? days : SIGNAL_DAYS;
  const signals = useQuery({
    queryKey: ['enso', 'signals', selectedDays],
    queryFn: () => fetchEnsoSignals(selectedDays),
    staleTime: 30 * 60_000,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <h3 className="text-lg font-medium">{t('enso.signals.title')}</h3>
      <p className="font-label text-on-surface-variant mb-3">{t('enso.signals.subtitle', { days: selectedDays })}</p>
      {detailed && (
        <div className="flex flex-wrap gap-1 mb-3">
          {SIGNAL_DAY_OPTIONS.map((option) => (
            <EnsoOptionButton
              key={option}
              active={days === option}
              label={t('enso.signals.days', { days: option })}
              onClick={() => setDays(option)}
            />
          ))}
        </div>
      )}
      {signals.isLoading && <PanelLoading />}
      {signals.isError && <PanelError error={signals.error} />}
      {signals.data && <EnsoSignalsBody signals={signals.data} />}
    </GlassCard>
  );
}
