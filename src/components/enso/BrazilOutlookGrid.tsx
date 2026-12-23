import { useState } from 'react';
import { MapPinned } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchEnsoBrazilMaps, fetchEnsoBrazilOutlook } from '../../api/endpoints/enso';
import type { BrazilMapVariable, BrazilOutlook, BrazilRegion } from '../../api/types/enso';
import { formatDateMedium } from '../../lib/format';
import { GlassCard } from '../ui/GlassCard';
import { PanelError, PanelLoading } from '../ui/PanelState';
import { EnsoBrazilMap } from './EnsoBrazilMap';
import { EnsoExternalLink } from './EnsoExternalLink';
import { EnsoOptionButton } from './EnsoOptionButton';
import { EnsoRegionBars } from './EnsoRegionBars';
import { EnsoRegionCard } from './EnsoRegionCard';

const REGIONS: BrazilRegion[] = ['north', 'northeast', 'midwest', 'southeast', 'south'];

function BrazilOutlookBody({ outlook, detailed }: { outlook: BrazilOutlook; detailed: boolean }) {
  const { t } = useTranslation();
  const [region, setRegion] = useState<BrazilRegion | undefined>();
  const [variable, setVariable] = useState<BrazilMapVariable>('precipitation');
  const [seasonKey, setSeasonKey] = useState<string | undefined>();
  const regions = region ? outlook.regions.filter((item) => item.region === region) : outlook.regions;
  const [season, year] = seasonKey?.split('-') ?? [];
  const maps = useQuery({
    queryKey: ['enso', 'brazil-maps', season, year, variable],
    queryFn: () => fetchEnsoBrazilMaps({
      season,
      year: year ? Number(year) : undefined,
      variable,
    }),
    enabled: detailed,
    staleTime: 12 * 3_600_000,
  });

  return (
    <div className="space-y-3">
      <p className="text-xs text-on-surface-variant">
        {outlook.phase === 'neutral'
          ? t('enso.brazil.neutral')
          : t('enso.brazil.intro', {
            phase: t(`enso.phase.${outlook.phase}`),
            season: t(`enso.brazil.season.${outlook.season}`),
          })}
      </p>
      {detailed && (
        <div className="space-y-2">
          <p className="font-label text-outline uppercase text-[10px]">{t('enso.brazil.mapTitle')}</p>
          <div className="flex flex-wrap gap-1">
            <EnsoOptionButton active={variable === 'precipitation'} label={t('enso.brazil.rain')} onClick={() => setVariable('precipitation')} />
            <EnsoOptionButton active={variable === 'temperature'} label={t('enso.brazil.temperature')} onClick={() => setVariable('temperature')} />
          </div>
          {maps.data && (
            <div className="flex flex-wrap gap-1">
              {maps.data.seasons.map((item) => {
                const key = `${item.season}-${item.year}`;
                const active = seasonKey ? seasonKey === key : maps.data.map?.season === item.season && maps.data.map.year === item.year;
                return (
                  <EnsoOptionButton
                    key={key}
                    active={Boolean(active)}
                    label={`${item.season} ${item.year}`}
                    onClick={() => setSeasonKey(key)}
                  />
                );
              })}
            </div>
          )}
          {maps.isLoading && <PanelLoading />}
          {maps.isError && <PanelError error={maps.error} />}
          {maps.data?.map && <EnsoBrazilMap map={maps.data.map} />}
          {maps.data && (
            <EnsoExternalLink
              href={maps.data.source.url}
              label={t('enso.brazil.mapAttribution', {
                name: maps.data.source.name,
                license: maps.data.source.license,
              })}
            />
          )}
          <EnsoRegionBars regions={regions} />
        </div>
      )}
      {detailed && (
        <div className="flex flex-wrap gap-1">
          <EnsoOptionButton active={!region} label={t('enso.alerts.allRegions')} onClick={() => setRegion(undefined)} />
          {REGIONS.map((id) => (
            <EnsoOptionButton
              key={id}
              active={region === id}
              label={t(`enso.brazil.region.${id}`)}
              onClick={() => setRegion(id)}
            />
          ))}
        </div>
      )}
      <div className="space-y-2">
        {regions.map((item) => (
          <EnsoRegionCard key={item.region} outlook={item} showGlobeActions={!detailed} />
        ))}
      </div>
      <p className="text-[10px] text-outline">{t('enso.brazil.disclaimer')}</p>
      <div className="space-y-1">
        <EnsoExternalLink
          href={outlook.attribution.url}
          label={t('enso.brazil.attribution', {
            name: outlook.attribution.name,
            license: outlook.attribution.license,
            date: outlook.updatedAt ? formatDateMedium(outlook.updatedAt, 'UTC') : '—',
          })}
        />
        {outlook.sources.map((source) => (
          <EnsoExternalLink key={source.url} href={source.url} label={source.name} />
        ))}
      </div>
    </div>
  );
}

export function BrazilOutlookGrid({ detailed = false }: { detailed?: boolean }) {
  const { t } = useTranslation();
  const outlook = useQuery({
    queryKey: ['enso', 'brazil-outlook'],
    queryFn: fetchEnsoBrazilOutlook,
    staleTime: 30 * 60_000,
  });

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
        <div>
          <h3 className="text-lg font-medium">{t('enso.brazil.title')}</h3>
          <p className="font-label text-on-surface-variant">{t('enso.brazil.subtitle')}</p>
        </div>
        <MapPinned className="w-5 h-5 text-secondary-container opacity-80" />
      </div>
      {outlook.isLoading && <PanelLoading />}
      {outlook.isError && <PanelError error={outlook.error} />}
      {outlook.data && <BrazilOutlookBody outlook={outlook.data} detailed={detailed} />}
    </GlassCard>
  );
}
