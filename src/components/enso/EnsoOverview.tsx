import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  fetchEnsoAlerts,
  fetchEnsoBrazilOutlook,
  fetchEnsoForecast,
  fetchEnsoNews,
  fetchEnsoSignals,
  fetchEnsoStatus,
} from '../../api/endpoints/enso';
import { formatAnomaly, formatDateMedium } from '../../lib/format';
import type { EnsoViewId } from '../../lib/ensoViews';
import { EnsoPhaseBadge } from './EnsoPhaseBadge';
import { EnsoSummaryCard } from './EnsoSummaryCard';

const NEWS_PREVIEW = 1;
const SIGNAL_DAYS = 7;

interface EnsoOverviewProps {
  onOpen: (view: EnsoViewId) => void;
}

export function EnsoOverview({ onOpen }: EnsoOverviewProps) {
  const { t } = useTranslation();
  const status = useQuery({ queryKey: ['enso', 'status'], queryFn: fetchEnsoStatus, staleTime: 6 * 3_600_000 });
  const forecast = useQuery({ queryKey: ['enso', 'forecast'], queryFn: fetchEnsoForecast, staleTime: 12 * 3_600_000 });
  const brazil = useQuery({ queryKey: ['enso', 'brazil-outlook'], queryFn: fetchEnsoBrazilOutlook, staleTime: 30 * 60_000 });
  const alerts = useQuery({
    queryKey: ['enso', 'alerts', undefined, undefined, undefined],
    queryFn: () => fetchEnsoAlerts({}),
    staleTime: 10 * 60_000,
  });
  const signals = useQuery({
    queryKey: ['enso', 'signals', SIGNAL_DAYS],
    queryFn: () => fetchEnsoSignals(SIGNAL_DAYS),
    staleTime: 30 * 60_000,
  });
  const news = useQuery({
    queryKey: ['enso', 'news', NEWS_PREVIEW],
    queryFn: () => fetchEnsoNews(NEWS_PREVIEW),
    staleTime: 15 * 60_000,
  });

  return (
    <div className="flex flex-col gap-3 w-full shrink-0">
      <EnsoSummaryCard view="status" title={t('enso.title')} subtitle={t('enso.subtitle')} onOpen={onOpen}>
        {status.data && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <EnsoPhaseBadge phase={status.data.phase} />
              {status.data.intensity && (
                <span className="text-sm text-on-surface">
                  {t('enso.intensityLabel', { intensity: t(`enso.intensity.${status.data.intensity}`) })}
                </span>
              )}
            </div>
            {status.data.latest.roni && (
              <p className="text-xs text-on-surface-variant">
                {t('enso.indices.roni')} {formatAnomaly(status.data.latest.roni.value)}
              </p>
            )}
          </>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard view="forecast" title={t('enso.forecast.title')} subtitle={t('enso.views.forecast.hint')} onOpen={onOpen}>
        {forecast.data && (
          <p className="text-xs text-on-surface-variant">
            {t('enso.forecast.issued', { date: formatDateMedium(forecast.data.issuedAt, 'UTC') })}
          </p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard view="brazil" title={t('enso.brazil.title')} subtitle={t('enso.brazil.subtitle')} onOpen={onOpen}>
        {brazil.data && (
          <p className="text-xs text-on-surface-variant">
            {t(`enso.phase.${brazil.data.phase}`)} · {t(`enso.brazil.season.${brazil.data.season}`)}
          </p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard view="alerts" title={t('enso.alerts.title')} subtitle={t('enso.alerts.subtitle')} onOpen={onOpen}>
        {alerts.data && (
          <p className="text-xs text-on-surface-variant">
            {t('enso.brazil.alerts', { count: alerts.data.count })}
          </p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard
        view="signals"
        title={t('enso.signals.title')}
        subtitle={t('enso.signals.subtitle', { days: SIGNAL_DAYS })}
        onOpen={onOpen}
      >
        {signals.data?.fires.status === 'ok' && (
          <p className="text-xs text-on-surface-variant">
            {t('enso.signals.fires')}: {signals.data.fires.total}
          </p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard view="news" title={t('enso.news.title')} subtitle={t('enso.news.subtitle')} onOpen={onOpen}>
        {news.data?.items[0] && (
          <p className="text-xs text-on-surface-variant line-clamp-2">{news.data.items[0].title}</p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard
        view="explainer"
        title={t('enso.explainer.title')}
        subtitle={t('enso.explainer.subtitle')}
        onOpen={onOpen}
      />

      <EnsoSummaryCard view="history" title={t('enso.chart.title')} subtitle={t('enso.views.history.hint')} onOpen={onOpen}>
        {status.data?.latest.roni && (
          <p className="text-xs text-on-surface-variant">
            {t('enso.chart.latest', {
              value: formatAnomaly(status.data.latest.roni.value),
              period: status.data.latest.roni.label,
            })}
          </p>
        )}
      </EnsoSummaryCard>

      <EnsoSummaryCard
        view="episodes"
        title={t('enso.episodes.title')}
        subtitle={t('enso.episodes.subtitle')}
        onOpen={onOpen}
      />
    </div>
  );
}
