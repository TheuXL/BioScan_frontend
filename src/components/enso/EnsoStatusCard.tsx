import { ExternalLink, ThermometerSun } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoStatus } from '../../api/endpoints/enso';
import type { EnsoStatus } from '../../api/types/enso';
import { formatAnomaly, formatEnsoPeriod, formatRelativeTime } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoIndexValue } from './EnsoIndexValue';
import { EnsoPhaseBadge } from './EnsoPhaseBadge';

function EnsoSummary({ status }: { status: EnsoStatus }) {
  const { t } = useTranslation();
  const { episode } = status;

  if (!episode) {
    return <p className="text-xs text-on-surface-variant">{t('enso.neutralHint')}</p>;
  }

  const start = formatEnsoPeriod(episode.start.date, 'seasonal');
  return (
    <div className="space-y-1 text-xs text-on-surface-variant">
      <p>
        {status.established
          ? t('enso.established', { start, seasons: episode.seasons })
          : t('enso.emerging', { phase: t(`enso.phase.${status.phase}`), start })}
      </p>
      <p>
        {t('enso.peak', {
          value: formatAnomaly(episode.peak.value),
          period: formatEnsoPeriod(episode.peak.date, 'seasonal'),
        })}
      </p>
    </div>
  );
}

function EnsoStatusBody({ status }: { status: EnsoStatus }) {
  const { t } = useTranslation();
  const { latest } = status;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <EnsoPhaseBadge phase={status.phase} />
        {status.intensity && (
          <span className="text-sm text-on-surface">
            {t('enso.intensityLabel', { intensity: t(`enso.intensity.${status.intensity}`) })}
          </span>
        )}
      </div>
      <EnsoSummary status={status} />
      <div className="grid grid-cols-2 gap-2">
        {latest.roni && <EnsoIndexValue label={t('enso.indices.roni')} value={latest.roni} frequency="seasonal" />}
        {latest.oni && <EnsoIndexValue label={t('enso.indices.oni')} value={latest.oni} frequency="seasonal" />}
        {latest.nino34Weekly && (
          <EnsoIndexValue
            label={t('enso.indices.nino34_weekly')}
            value={latest.nino34Weekly}
            frequency="weekly"
            trend={status.trend}
            className="col-span-2"
          />
        )}
      </div>
      <p className="text-[11px] text-outline">{t('enso.roniNote')}</p>
      <a
        href={status.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-1 text-[11px] text-outline hover:text-secondary transition-colors"
      >
        {t('enso.source', { source: status.source, time: formatRelativeTime(status.updatedAt) })}
        <ExternalLink className="w-3 h-3" aria-hidden />
      </a>
    </div>
  );
}

export function EnsoStatusCard() {
  const { t } = useTranslation();
  const status = useQuery({
    queryKey: ['enso', 'status'],
    queryFn: fetchEnsoStatus,
    staleTime: 6 * 3_600_000,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
        <div>
          <h3 className="text-lg font-medium">{t('enso.title')}</h3>
          <p className="font-label text-on-surface-variant">{t('enso.subtitle')}</p>
        </div>
        <ThermometerSun className="w-5 h-5 text-alert-orange opacity-80" />
      </div>
      {status.isLoading && <PanelLoading />}
      {status.isError && <PanelError error={status.error} />}
      {status.data && <EnsoStatusBody status={status.data} />}
    </GlassCard>
  );
}
