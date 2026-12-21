import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoForecast } from '../../api/endpoints/enso';
import type { EnsoForecast, EnsoPhase } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { PHASE_BAR_CLASS } from './ensoColors';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoProbabilityBar } from './EnsoProbabilityBar';

const LEGEND_PHASES: EnsoPhase[] = ['la_nina', 'neutral', 'el_nino'];

function EnsoForecastBody({ forecast }: { forecast: EnsoForecast }) {
  const { t } = useTranslation();
  const discussion = forecast.sources[0];

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="font-label text-outline uppercase text-[10px]">{t('enso.forecast.synopsis')}</p>
        <p lang="en" dir="ltr" className="text-xs text-on-surface text-start">
          {forecast.synopsis}
        </p>
      </div>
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

export function EnsoForecastCard() {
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
      {forecast.data && <EnsoForecastBody forecast={forecast.data} />}
    </GlassCard>
  );
}
