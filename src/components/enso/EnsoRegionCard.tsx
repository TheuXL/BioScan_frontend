import { useTranslation } from 'react-i18next';
import type { RegionOutlook } from '../../api/types/enso';
import { formatAnomaly, formatEnsoPeriod, formatRainAnomaly } from '../../lib/format';
import { DataChip } from '../ui/DataChip';
import { AGREEMENT_CHIP, SEVERITY_CHIP } from './ensoColors';
import { EnsoRegionGlobeActions } from './EnsoRegionGlobeActions';

function EnsoRegionForecast({ forecast }: { forecast: NonNullable<RegionOutlook['forecast']> }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-1">
      <p className="font-label text-outline uppercase text-[10px]">{t('enso.brazil.forecast')}</p>
      <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 text-[11px]">
        <span className="text-outline">{t('enso.brazil.month')}</span>
        <span className="text-outline text-end">{t('enso.brazil.rain')}</span>
        <span className="text-outline text-end">{t('enso.brazil.temperature')}</span>
        {forecast.months.map((month) => (
          <div key={month.month} className="contents font-mono text-on-surface">
            <span>{formatEnsoPeriod(month.month, 'monthly')}</span>
            <span className="text-end">
              {month.precipitationAnomaly === null ? '—' : formatRainAnomaly(month.precipitationAnomaly)}
            </span>
            <span className="text-end">
              {month.temperatureAnomaly === null ? '—' : formatAnomaly(month.temperatureAnomaly)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnsoRegionCard({ outlook, showGlobeActions = true }: { outlook: RegionOutlook; showGlobeActions?: boolean }) {
  const { t } = useTranslation();
  const { pattern, forecast, alerts } = outlook;

  return (
    <article className="rounded-lg border border-white/10 bg-white/5 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-medium text-on-surface">{t(`enso.brazil.region.${outlook.region}`)}</h4>
        {pattern && (
          <DataChip variant={AGREEMENT_CHIP[outlook.agreement]}>
            {t(`enso.brazil.agreement.${outlook.agreement}`)}
          </DataChip>
        )}
      </div>
      {pattern ? (
        <div className="space-y-1 text-xs text-on-surface-variant">
          <p>
            {t('enso.brazil.pattern', {
              rain: t(`enso.brazil.level.${pattern.rain}`),
              temperature: t(`enso.brazil.level.${pattern.temperature}`),
            })}
          </p>
          {!pattern.inSeason && <p className="text-[11px] text-outline">{t('enso.brazil.outOfSeason')}</p>}
          <div className="flex flex-wrap gap-1">
            {pattern.risks.map((risk) => (
              <DataChip key={risk}>{t(`enso.brazil.risk.${risk}`)}</DataChip>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-on-surface-variant">{t('enso.brazil.noPattern')}</p>
      )}
      {forecast ? (
        <EnsoRegionForecast forecast={forecast} />
      ) : (
        <p className="text-[11px] text-outline">{t('enso.brazil.noForecast')}</p>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
        <span>{t('enso.brazil.alerts', { count: alerts.active })}</span>
        {alerts.maxSeverity && (
          <DataChip variant={SEVERITY_CHIP[alerts.maxSeverity]}>
            {t(`enso.alerts.severity.${alerts.maxSeverity}`)}
          </DataChip>
        )}
      </div>
      {showGlobeActions && (
        <EnsoRegionGlobeActions bbox={outlook.bbox} layers={pattern?.suggestedLayers ?? []} />
      )}
    </article>
  );
}
