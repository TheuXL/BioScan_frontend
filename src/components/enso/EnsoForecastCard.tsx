import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoForecast, fetchEnsoIndex, fetchEnsoPlume } from '../../api/endpoints/enso';
import type { EnsoForecast, EnsoPhase } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { PHASE_BAR_CLASS } from './ensoColors';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoPlumeChart } from './EnsoPlumeChart';
import { EnsoProbabilityBar } from './EnsoProbabilityBar';
import { EnsoProbabilityChart } from './EnsoProbabilityChart';

const LEGEND_PHASES: EnsoPhase[] = ['la_nina', 'neutral', 'el_nino'];

function EnsoForecastBody({ forecast, detailed }: { forecast: EnsoForecast; detailed: boolean }) {
  const { t } = useTranslation();
  const discussion = forecast.sources[0];
  const observedFrom = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth() - 18, 1)).toISOString().slice(0, 10);
  const observed = useQuery({
    queryKey: ['enso', 'index', 'nino34_weekly', observedFrom],
    queryFn: () => fetchEnsoIndex('nino34_weekly', observedFrom),
    enabled: detailed,
    staleTime: 6 * 3_600_000,
  });
  const plume = useQuery({
    queryKey: ['enso', 'plume'],
    queryFn: fetchEnsoPlume,
    enabled: detailed,
    staleTime: 12 * 3_600_000,
  });

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.synopsis')}</p>
        <p lang="en" dir="ltr" className="text-xs text-on-surface text-start">
          {forecast.synopsis}
        </p>
      </div>
      {detailed && forecast.discussionText && (
        <div className="space-y-1">
          <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.discussion')}</p>
          <p lang="en" dir="ltr" className="text-xs text-on-surface-variant text-start leading-relaxed whitespace-pre-line">
            {forecast.discussionText}
          </p>
        </div>
      )}
      {detailed && (
        <div className="space-y-1.5">
          <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.probabilityChart')}</p>
          <EnsoProbabilityChart probabilities={forecast.probabilities} />
        </div>
      )}
      {detailed && (
        <div className="space-y-1.5">
          <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.plumeChart')}</p>
          {plume.isLoading || observed.isLoading ? <p className="text-xs text-outline">{t('enso.forecast.plumeLoading')}</p> : null}
          {plume.isError && <p className="text-xs text-on-surface-variant">{t('enso.forecast.plumeUnavailable')}</p>}
          {plume.data && observed.data && (
            <>
              <EnsoPlumeChart observed={observed.data.points} plume={plume.data} />
              <p className="text-[10px] text-outline">
                {t('enso.forecast.plumeNote', { date: formatDateMedium(plume.data.issuedAt, 'UTC') })}
              </p>
            </>
          )}
        </div>
      )}
      <div className="space-y-1.5">
        <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.probabilities')}</p>
        {forecast.probabilities.map((probability) => (
          <EnsoProbabilityBar key={probability.date} probability={probability} />
        ))}
        <div className="flex flex-wrap gap-3 pt-1 text-[10px] text-on-surface-variant">
          {LEGEND_PHASES.map((phase) => (
            <span key={phase} className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full ${PHASE_BAR_CLASS[phase]}`} aria-hidden />
              {t(`enso.phase.${phase}`)}
            </span>
          ))}
        </div>
      </div>
      {forecast.nextIssue && (
        <p className="text-[11px] text-outline">
          {t('enso.forecast.nextIssue', { date: formatDateMedium(forecast.nextIssue, 'UTC') })}
        </p>
      )}
      <div className="space-y-1">
        {discussion && <EnsoExternalLink href={discussion.url} label={t('enso.forecast.discussionLink')} />}
        <EnsoExternalLink href={forecast.iriUrl} label={t('enso.forecast.iriLink')} />
      </div>
    </div>
  );
}

export function EnsoForecastCard({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const forecast = useQuery({
    queryKey: ['enso', 'forecast'],
    queryFn: fetchEnsoForecast,
    staleTime: 12 * 3_600_000,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="mb-4 border-b border-white/10 pb-2">
        <h3 className="text-lg font-medium">{t('enso.forecast.title')}</h3>
        {forecast.data && (
          <p className="font-label text-on-surface-variant">
            {t('enso.forecast.issued', { date: formatDateMedium(forecast.data.issuedAt, 'UTC') })}
          </p>
        )}
      </div>
      {forecast.isLoading && <PanelLoading />}
      {forecast.isError && <PanelError error={forecast.error} />}
      {forecast.data && <EnsoForecastBody forecast={forecast.data} detailed={detailed} />}
    </GlassCard>
  );
}
