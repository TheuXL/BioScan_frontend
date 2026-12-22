import { useMemo } from 'react';
import { SST_ANOMALY_LAYER_ID } from '../layers/anomalia-sst-gibs/sstAnomaly';
import { getLayerById } from '../layers/registry';
import { useAppStore } from '../store/useAppStore';
import {
  buildApiBboxQuery,
  buildGlimsBboxQuery,
  buildUsgsBboxQuery,
  GLOBE_DEFAULT_LIMIT,
  isWorldView,
  maxRenderedForZoom,
} from '../lib/globeLimits';

export function useLayerQueryParams(layerId: string) {
  const layer = getLayerById(layerId);
  const fireDateRange = useAppStore((s) => s.fireDateRange);
  const sstDate = useAppStore((s) => s.sstDate);
  const visibleBbox = useAppStore((s) => s.visibleBbox);
  const cameraHeight = useAppStore((s) => s.cameraHeight);

  const usesApiBbox = Boolean(layer?.supportsViewportFilter);
  const world = isWorldView(visibleBbox, cameraHeight);
  const renderLimit = maxRenderedForZoom(cameraHeight);

  const apiBboxQuery = useMemo(() => {
    if (!usesApiBbox || !visibleBbox || world) return undefined;
    if (layerId === 'sismos') return buildUsgsBboxQuery(visibleBbox);
    if (layerId === 'geleiras-glims') return buildGlimsBboxQuery(visibleBbox);
    return buildApiBboxQuery(visibleBbox);
  }, [usesApiBbox, visibleBbox, world, layerId]);

  const queryParams = {
    ...layer?.defaultQuery,
    ...(usesApiBbox
      ? {
          limit: world ? GLOBE_DEFAULT_LIMIT : Math.max(renderLimit, GLOBE_DEFAULT_LIMIT),
          ...apiBboxQuery,
        }
      : {}),
    ...(layerId === 'incendio-nasa' && fireDateRange
      ? { startDate: fireDateRange.startDate, endDate: fireDateRange.endDate }
      : {}),
    ...(layerId === SST_ANOMALY_LAYER_ID ? { date: sstDate } : {}),
  };

  return { queryParams, usesApiBbox, apiBboxQuery };
}
