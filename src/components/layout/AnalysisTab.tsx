import type { ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Flame, Waves, Thermometer, ThermometerSun, TreePine } from 'lucide-react';
import type { AppDomain } from '../../layers/types';
import type { RespostaCamadaGloboV1 } from '../../api/types/globe';
import { fetchEvents } from '../../api/endpoints/events';
import { fetchOpenAqParameters } from '../../api/endpoints/openaq';
import { fetchEarthquakeFeed } from '../../api/endpoints/globe';
import { getLayerById } from '../../layers/registry';
import { topDebrisRegions } from '../../lib/panelData';
import { formatInteger } from '../../lib/format';
import {
  useHasActiveDomainLayers,
  useIsLayerActive,
  useLayerCount,
} from '../../hooks/useLayerActive';
import { DataChip } from '../ui/DataChip';
import { PanelEmpty, PanelError, PanelLoading, PanelValue } from '../ui/PanelState';

interface AnalysisTabProps {
  domain: AppDomain;
}

function InsightCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="glass-panel rounded-lg p-3 space-y-2">
      <p className="font-label text-secondary-container">{title}</p>
      {children}
    </div>
  );
}

function SelectLayerPrompt() {
  const { t } = useTranslation();
  return <PanelEmpty message={t('common.selectLayer')} />;
}

function FireAnalysis() {
  const { t } = useTranslation();
  const fireActive = useIsLayerActive('incendio-nasa');
  const sismosActive = useIsLayerActive('sismos');
  const eventsActive = useIsLayerActive('eventos-naturais');
  const fireCounts = useLayerCount('incendio-nasa');
  const sismosCounts = useLayerCount('sismos');

  const earthquakes = useQuery({
    queryKey: ['analysis', 'earthquakes', 'all_day'],
    queryFn: () => fetchEarthquakeFeed('all_day'),
    enabled: sismosActive,
    staleTime: 120_000,
  });
  const events = useQuery({
    queryKey: ['panel', 'events', 'open'],
    queryFn: () => fetchEvents({ limit: 5, status: 'open' }),
    enabled: eventsActive,
    staleTime: 120_000,
  });

  const hasContent = fireActive || sismosActive || eventsActive;
  if (!hasContent) return <SelectLayerPrompt />;

  return (
    <div className="flex flex-col gap-3 px-2 text-sm overflow-y-auto max-h-[50vh]">
      {fireActive && fireCounts && (
        <InsightCard title={t('analysis.fire.hotspots')}>
          <PanelValue
            label={t('common.onMap')}
            value={fireCounts.count}
            decimals={0}
            sub={
              fireCounts.totalMatching != null && fireCounts.totalMatching > fireCounts.count
                ? t('common.ofTotal', { total: formatInteger(fireCounts.totalMatching) })
                : undefined
            }
          />
        </InsightCard>
      )}

      {sismosActive && (
        <>
          {sismosCounts && (
            <InsightCard title={t('analysis.fire.quakes')}>
              <PanelValue label={t('common.onMap')} value={sismosCounts.count} decimals={0} />
            </InsightCard>
          )}
          {earthquakes.isLoading && <PanelLoading label={t('analysis.fire.analyzingQuakes')} />}
          {earthquakes.data && (
            <InsightCard title={t('analysis.fire.seismicActivity')}>
              <PanelValue
                label={t('analysis.fire.last24h')}
                value={earthquakes.data.features?.length ?? 0}
                decimals={0}
                sub={t('analysis.fire.globalEvents')}
              />
            </InsightCard>
          )}
        </>
      )}

      {eventsActive && (
        <>
          {events.isLoading && <PanelLoading label={t('analysis.fire.analyzingEvents')} />}
          {events.isError && <PanelError error={events.error} />}
          {events.data?.events && events.data.events.length > 0 && (
            <InsightCard title={t('analysis.fire.activeEvents')}>
              <ul className="space-y-2">
                {events.data.events.map((ev) => (
                  <li key={ev.id} className="flex justify-between gap-2 text-xs">
                    <span className="truncate">{ev.title}</span>
                    <DataChip variant="warning">
                      {ev.categories?.[0]?.title ?? t('common.event')}
                    </DataChip>
                  </li>
                ))}
              </ul>
            </InsightCard>
          )}
        </>
      )}
    </div>
  );
}

function OceanAnalysis() {
  const { t } = useTranslation();
  const oceanActive = useIsLayerActive('lixo-marinho-epa');
  const glaciersActive = useIsLayerActive('geleiras-glims');
  const counts = useLayerCount('lixo-marinho-epa');
  const glacierCounts = useLayerCount('geleiras-glims');
  const queryClient = useQueryClient();
  const layer = getLayerById('lixo-marinho-epa');
  const queryParams = { ...layer?.defaultQuery };

  if (!oceanActive && !glaciersActive) return <SelectLayerPrompt />;

  const cached = queryClient.getQueryData<RespostaCamadaGloboV1>([
    'layer',
    'lixo-marinho-epa',
    queryParams,
  ]);
  const hotspots = cached?.pontos ? topDebrisRegions(cached.pontos, 4) : [];

  return (
    <div className="flex flex-col gap-3 px-2 text-sm overflow-y-auto max-h-[50vh]">
      {oceanActive && counts && (
        <InsightCard title={t('analysis.ocean.debris')}>
          <PanelValue
            label={t('analysis.ocean.records')}
            value={counts.count}
            sub={t('analysis.ocean.pointsOnMap', { count: formatInteger(counts.count) })}
          />
        </InsightCard>
      )}
      {oceanActive && hotspots.length > 0 && (
        <InsightCard title={t('analysis.ocean.topRegions')}>
          <ul className="space-y-2 text-xs">
            {hotspots.map((h) => (
              <li key={h.label} className="flex justify-between glass-panel rounded p-2">
                <span>{h.label}</span>
                <DataChip variant="info">{h.count}</DataChip>
              </li>
            ))}
          </ul>
        </InsightCard>
      )}
      {glaciersActive && glacierCounts && (
        <InsightCard title={t('analysis.ocean.glaciers')}>
          <PanelValue
            label={t('analysis.ocean.inView')}
            value={glacierCounts.count}
            sub={t('analysis.ocean.glaciersSub')}
          />
        </InsightCard>
      )}
      {oceanActive && counts?.count === 0 && <PanelEmpty message={t('analysis.ocean.noRecords')} />}
      {glaciersActive && glacierCounts?.count === 0 && (
        <PanelEmpty message={t('analysis.ocean.zoomGlaciers')} />
      )}
    </div>
  );
}

function ClimateAnalysis() {
  const { t } = useTranslation();
  const airActive = useIsLayerActive('estacoes-openaq');
  const counts = useLayerCount('estacoes-openaq');

  const openAq = useQuery({
    queryKey: ['panel', 'openaq', 'parameters'],
    queryFn: fetchOpenAqParameters,
    enabled: airActive,
    staleTime: 600_000,
    retry: false,
  });

  if (!airActive) return <SelectLayerPrompt />;

  return (
    <div className="flex flex-col gap-3 px-2 text-sm overflow-y-auto max-h-[50vh]">
      {openAq.isLoading && <PanelLoading label={t('analysis.climate.analyzing')} />}
      {openAq.isError && <PanelError error={openAq.error} />}
      {counts && (
        <InsightCard title={t('analysis.climate.stations')}>
          <PanelValue label={t('common.onMap')} value={counts.count} decimals={0} />
        </InsightCard>
      )}
      {openAq.data?.results && (
        <InsightCard title={t('analysis.climate.pollutants')}>
          <PanelValue
            label={t('analysis.climate.monitoredTypes')}
            value={openAq.data.results.length}
            decimals={0}
            sub={t('analysis.climate.globalNetwork')}
          />
        </InsightCard>
      )}
    </div>
  );
}

function ForestsAnalysis() {
  const { t } = useTranslation();
  const speciesActive = useIsLayerActive('especies-ameacadas');
  const counts = useLayerCount('especies-ameacadas');

  if (!speciesActive) return <SelectLayerPrompt />;

  return (
    <div className="flex flex-col gap-3 px-2 text-sm overflow-y-auto max-h-[50vh]">
      {counts && (
        <InsightCard title={t('analysis.forests.speciesAtRisk')}>
          <PanelValue
            label={t('common.onMap')}
            value={counts.count}
            decimals={0}
            sub={
              counts.totalMatching != null && counts.totalMatching > counts.count
                ? t('common.ofTotal', { total: formatInteger(counts.totalMatching) })
                : undefined
            }
          />
        </InsightCard>
      )}
      {counts?.count === 0 && <PanelEmpty message={t('common.noOccurrences')} />}
    </div>
  );
}

const DOMAIN_ICONS: Record<AppDomain, typeof Flame> = {
  fire: Flame,
  ocean: Waves,
  climate: Thermometer,
  forests: TreePine,
  enso: ThermometerSun,
};

export function AnalysisTab({ domain }: AnalysisTabProps) {
  const { t } = useTranslation();
  const hasActive = useHasActiveDomainLayers(domain);
  const Icon = DOMAIN_ICONS[domain];

  return (
    <div className="flex flex-col gap-2 min-h-0">
      <p className="px-2 text-xs text-on-surface-variant flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-secondary-container" />
        {t(`domains.${domain}.analysis`)}
      </p>
      {domain === 'enso' && <PanelEmpty message={t('analysis.enso.seePanel')} />}
      {!hasActive && domain !== 'enso' && <SelectLayerPrompt />}
      {hasActive && domain === 'fire' && <FireAnalysis />}
      {hasActive && domain === 'ocean' && <OceanAnalysis />}
      {hasActive && domain === 'climate' && <ClimateAnalysis />}
      {hasActive && domain === 'forests' && <ForestsAnalysis />}
    </div>
  );
}
