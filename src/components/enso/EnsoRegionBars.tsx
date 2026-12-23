import { useTranslation } from 'react-i18next';
import type { RegionOutlook } from '../../api/types/enso';
import { formatEnsoPeriod, formatRainAnomaly } from '../../lib/format';

export function EnsoRegionBars({ regions }: { regions: RegionOutlook[] }) {
  const { t } = useTranslation();
  const values = regions.flatMap((region) => region.forecast?.months.map((month) => month.precipitationAnomaly ?? 0) ?? []);
  const limit = Math.max(20, ...values.map((value) => Math.abs(value)));

  return (
    <div className="space-y-2">
      <p className="font-label text-outline uppercase text-[10px]">{t('enso.brazil.regionChart')}</p>
      {regions.map((region) => (
        <div key={region.region} className="space-y-1">
          <p className="text-xs text-on-surface">{t(`enso.brazil.region.${region.region}`)}</p>
          <div className="space-y-1">
            {(region.forecast?.months ?? []).map((month) => {
              const value = month.precipitationAnomaly;
              const width = value === null ? 0 : (Math.abs(value) / limit) * 50;
              return (
                <div key={month.month} className="flex items-center gap-2 text-[11px]">
                  <span className="w-16 shrink-0 text-outline">{formatEnsoPeriod(month.month, 'monthly')}</span>
                  <div className="relative flex-1 h-2 rounded-full bg-white/5" dir="ltr">
                    <span className="absolute inset-y-0 left-1/2 w-px bg-white/30" />
                    {value !== null && (
                      <span
                        className={`absolute inset-y-0 rounded-full ${value >= 0 ? 'bg-alert-green' : 'bg-alert-orange'}`}
                        style={value >= 0 ? { left: '50%', width: `${width}%` } : { right: '50%', width: `${width}%` }}
                      />
                    )}
                  </div>
                  <span className="w-14 shrink-0 text-end font-mono text-on-surface">
                    {value === null ? '—' : formatRainAnomaly(value)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
