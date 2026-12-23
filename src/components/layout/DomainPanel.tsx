import { useMemo } from 'react';
import { Flame, Thermometer, Trash2 } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../ui/GlassCard';
import { DataChip } from '../ui/DataChip';
import { EnsoPanel } from '../enso/EnsoPanel';
import { PanelEmpty, PanelError, PanelLoading, PanelValue } from '../ui/PanelState';
import type { AppDomain } from '../../layers/types';
import { useEnsoView } from '../../hooks/useEnsoView';
import type { RespostaCamadaGloboV1 } from '../../api/types/globe';
import { fetchEvents } from '../../api/endpoints/events';
import { fetchOpenAqParameters } from '../../api/endpoints/openaq';
import { getLayerById } from '../../layers/registry';
import { topDebrisRegions } from '../../lib/panelData';
import { formatInteger, formatLayerCount } from '../../lib/format';
import {
  computeFireInsights,
  formatFireRegion,
  formatFrp,
} from '../../layers/incendio-nasa/fireInsights';
import {
  useHasActiveDomainLayers,
  useIsLayerActive,
  useLayerCount,
} from '../../hooks/useLayerActive';

interface DomainPanelProps {
  domain: AppDomain;
}

function SelectLayerPrompt() {
  const { t } = useTranslation();
  return (
    <GlassCard active className="w-full pointer-events-auto">
      <PanelEmpty message={t('panels.selectLayer')} />
    </GlassCard>
  );
}

function FirePanel() {
  const { t } = useTranslation();
  const fireActive = useIsLayerActive('incendio-nasa');
  const sismosActive = useIsLayerActive('sismos');
  const eventsActive = useIsLayerActive('eventos-naturais');
  const fireCounts = useLayerCount('incendio-nasa');
  const sismosCounts = useLayerCount('sismos');
  const queryClient = useQueryClient();

  const events = useQuery({
    queryKey: ['panel', 'events', 'open'],
    queryFn: () => fetchEvents({ limit: 5, status: 'open' }),
    enabled: eventsActive,
    staleTime: 120_000,
  });

  const fireInsights = useMemo(() => {
    if (!fireActive || !fireCounts?.count) return null;
    const fireCached = queryClient.getQueriesData<RespostaCamadaGloboV1>({
      queryKey: ['layer', 'incendio-nasa'],
    });
    const firePontos = fireCached.flatMap(([, data]) => data?.pontos ?? []);
    if (firePontos.length === 0) return null;
    return computeFireInsights(firePontos);
  }, [fireActive, fireCounts?.count, queryClient]);

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
        <h3 className="text-lg font-medium">{t('panels.fire.title')}</h3>
        <Flame className="w-5 h-5 text-error-container opacity-80" />
      </div>
      <div className="flex flex-col gap-4">
        {fireActive && fireCounts && (
          <div className="space-y-3">
            <PanelValue
              label={t('panels.fire.hotspotsInView')}
              value={fireCounts.count}
              decimals={0}
              sub={
                fireCounts.totalMatching != null && fireCounts.totalMatching > fireCounts.count
                  ? t('panels.fire.ofPeriod', { total: formatInteger(fireCounts.totalMatching) })
                  : t('panels.fire.detectedBySatellite')
              }
            />
            {fireInsights && (
              <div className="grid grid-cols-2 gap-2">
                {fireInsights.maxFrp != null && (
                  <div className="glass-panel rounded-lg p-2">
                    <p className="font-label text-outline uppercase text-[10px]">{t('panels.fire.maxFrp')}</p>
                    <p className="text-sm font-semibold text-on-surface">
                      {formatFrp(fireInsights.maxFrp)}
                    </p>
                  </div>
                )}
                {fireInsights.highConfidencePct != null && (
                  <div className="glass-panel rounded-lg p-2">
                    <p className="font-label text-outline uppercase text-[10px]">{t('panels.fire.highConfidence')}</p>
                    <p className="text-sm font-semibold text-on-surface">
                      {fireInsights.highConfidencePct}%
                    </p>
                  </div>
                )}
                {fireInsights.avgFrp != null && (
                  <div className="glass-panel rounded-lg p-2">
                    <p className="font-label text-outline uppercase text-[10px]">{t('panels.fire.avgFrp')}</p>
                    <p className="text-sm font-semibold text-on-surface">
                      {formatFrp(fireInsights.avgFrp)}
                    </p>
                  </div>
                )}
                {fireInsights.topRegion && (
                  <div className="glass-panel rounded-lg p-2 col-span-2">
                    <p className="font-label text-outline uppercase text-[10px]">{t('panels.fire.topRegion')}</p>
                    <p className="text-sm font-semibold text-on-surface">
                      {formatFireRegion(fireInsights.topRegion)}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {sismosActive && sismosCounts && (
          <PanelValue
            label={t('panels.fire.recentQuakes')}
            value={sismosCounts.count}
            decimals={0}
            sub={t('panels.fire.quakeLegend')}
          />
        )}

        {eventsActive && (
          <>
            {events.isLoading && <PanelLoading label={t('panels.fire.loadingEvents')} />}
            {events.isError && <PanelError error={events.error} />}
            {events.data?.events && events.data.events.length > 0 && (
              <div>
                <h4 className="font-label text-outline uppercase mb-2">{t('panels.fire.activeEvents')}</h4>
                <div className="space-y-2 text-sm">
                  {events.data.events.map((ev) => (
                    <div key={ev.id} className="glass-panel rounded p-2">
                      <p className="truncate">{ev.title}</p>
                      <p className="text-xs text-outline">{ev.categories?.[0]?.title ?? t('common.event')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {events.data?.events?.length === 0 && (
              <PanelEmpty message={t('panels.fire.noEvents')} />
            )}
          </>
        )}
      </div>
    </GlassCard>
  );
}

function OceanPanel() {
  const { t } = useTranslation();
  const oceanActive = useIsLayerActive('lixo-marinho-epa');
  const glaciersActive = useIsLayerActive('geleiras-glims');
  const counts = useLayerCount('lixo-marinho-epa');
  const glacierCounts = useLayerCount('geleiras-glims');
  const queryClient = useQueryClient();
  const layer = getLayerById('lixo-marinho-epa');
  const queryParams = { ...layer?.defaultQuery };

  const cached = queryClient.getQueryData<RespostaCamadaGloboV1>([
    'layer',
    'lixo-marinho-epa',
    queryParams,
  ]);
  const hotspots = cached?.pontos ? topDebrisRegions(cached.pontos) : [];

  if (!oceanActive && !glaciersActive) return null;

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <div className="mb-4">
        <h3 className="text-lg font-medium">{t('panels.ocean.title')}</h3>
        <p className="font-label text-on-surface-variant">{t('panels.ocean.subtitle')}</p>
      </div>
      <div className="space-y-4">
        {oceanActive && counts && (
          <>
            <PanelValue
              label={t('panels.ocean.debrisRecords')}
              value={counts.count}
              sub={formatLayerCount(counts.count)}
            />
            {hotspots.length > 0 && (
              <div>
                <span className="font-label text-outline uppercase flex items-center gap-1 mb-2">
                  <Trash2 className="w-3 h-3" /> {t('panels.ocean.topRegions')}
                </span>
                <div className="space-y-2 text-sm">
                  {hotspots.map((h) => (
                    <div key={h.label} className="flex justify-between glass-panel rounded p-2">
                      <span>{h.label}</span>
                      <DataChip variant="info">{h.count}</DataChip>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {counts.count === 0 && <PanelEmpty message={t('panels.ocean.noDebris')} />}
          </>
        )}

        {glaciersActive && glacierCounts && (
          <PanelValue
            label={t('panels.ocean.glaciersInView')}
            value={glacierCounts.count}
            sub={formatLayerCount(glacierCounts.count)}
          />
        )}
        {glaciersActive && glacierCounts?.count === 0 && (
          <PanelEmpty message={t('panels.ocean.zoomGlaciers')} />
        )}
      </div>
    </GlassCard>
  );
}

function ClimatePanel() {
  const { t } = useTranslation();
  const airActive = useIsLayerActive('estacoes-openaq');
  const counts = useLayerCount('estacoes-openaq');

  const openAqParams = useQuery({
    queryKey: ['panel', 'openaq', 'parameters'],
    queryFn: fetchOpenAqParameters,
    enabled: airActive,
    staleTime: 600_000,
    retry: false,
  });

  if (!airActive) return null;

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
        <Thermometer className="w-5 h-5 text-secondary-container" />
        {t('panels.climate.title')}
      </h3>
      {openAqParams.isLoading && <PanelLoading />}
      {openAqParams.isError && <PanelError error={openAqParams.error} />}
      {counts && (
        <PanelValue
          label={t('panels.climate.stations')}
          value={counts.count}
          sub={formatLayerCount(counts.count)}
        />
      )}
      {openAqParams.data?.results && (
        <div className="mt-4">
          <PanelValue
            label={t('panels.climate.pollutants')}
            value={openAqParams.data.results.length}
            sub={t('panels.climate.pollutantsSub')}
          />
        </div>
      )}
    </GlassCard>
  );
}

function ForestsPanel() {
  const { t } = useTranslation();
  const speciesActive = useIsLayerActive('especies-ameacadas');
  const counts = useLayerCount('especies-ameacadas');

  if (!speciesActive || !counts) return null;

  return (
    <GlassCard active className="w-full pointer-events-auto">
      <h3 className="text-lg font-medium mb-2">{t('panels.forests.title')}</h3>
      <PanelValue
        label={t('panels.forests.speciesAtRisk')}
        value={counts.count}
        sub={formatLayerCount(counts.count)}
      />
      {counts.count === 0 && <PanelEmpty message={t('common.noOccurrences')} />}
    </GlassCard>
  );
}

export function DomainPanel({ domain }: DomainPanelProps) {
  const hasActive = useHasActiveDomainLayers(domain);
  const { view } = useEnsoView();
  const wrapper =
    'relative z-20 flex-1 flex flex-col items-stretch md:items-end p-3 md:p-6 lg:p-8 gap-3 md:gap-4 pt-3 md:pt-6 lg:pt-8 pointer-events-none w-full max-w-none md:max-w-xs lg:max-w-sm ml-auto max-h-[22vh] md:max-h-[calc(100dvh-18.5rem)] lg:max-h-[calc(100dvh-7rem)] overflow-y-auto';

  if (domain === 'enso' && view) {
    return (
      <div className="relative z-20 w-full h-full overflow-hidden pt-28 md:pt-6 pointer-events-auto">
        <div className="h-full overflow-y-auto px-3 md:px-8 md:pr-44 pb-20">
          <div className="mx-auto w-full max-w-6xl">
            <EnsoPanel />
          </div>
        </div>
      </div>
    );
  }

  if (domain === 'enso') {
    return (
      <div className="relative z-20 flex-1 flex flex-col items-stretch md:items-end p-3 md:p-6 lg:p-8 gap-3 md:gap-4 pt-3 md:pt-6 lg:pt-8 pointer-events-auto w-full max-w-none md:max-w-xs lg:max-w-sm ml-auto max-h-[min(52dvh,calc(100dvh-12rem))] md:max-h-[calc(100dvh-18.5rem)] lg:max-h-[calc(100dvh-7rem)] overflow-y-auto">
        <EnsoPanel />
      </div>
    );
  }

  if (!hasActive) {
    return (
      <div className={wrapper}>
        <SelectLayerPrompt />
      </div>
    );
  }

  if (domain === 'fire') {
    return (
      <div className={`${wrapper} lg:max-w-md`}>
        <FirePanel />
      </div>
    );
  }
  if (domain === 'ocean') {
    return (
      <div className={wrapper}>
        <OceanPanel />
      </div>
    );
  }
  if (domain === 'climate') {
    return (
      <div className={wrapper}>
        <ClimatePanel />
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <ForestsPanel />
    </div>
  );
}
