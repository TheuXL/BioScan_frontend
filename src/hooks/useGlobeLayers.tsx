import { useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Viewer } from 'cesium';
import { getLayerById } from '../layers/registry';
import { useAppStore } from '../store/useAppStore';
import { useGlobeContext } from '../globe/GlobeContext';
import { renderLayerPoints, removeLayer } from '../globe/layerRenderer';
import { removeImageryLayer, showImageryLayer } from '../globe/imageryLayer';
import { removeAlertPolygons, renderAlertPolygons } from '../globe/alertPolygons';
import { humanApiError } from '../api/client';
import { selectPointsForViewport } from '../lib/globeLimits';
import { resolveLatestSstDate, SST_ANOMALY_LAYER_ID } from '../layers/anomalia-sst-gibs/sstAnomaly';
import { useVisibleBbox } from './useVisibleBbox';
import { useLayerQueryParams } from './useLayerQueryParams';

function isViewerAlive(viewer: Viewer | null): viewer is Viewer {
  return Boolean(viewer && !viewer.isDestroyed() && viewer.scene);
}

function PointLayerQuery({ layerId }: { layerId: string }) {
  const layer = getLayerById(layerId);
  const { viewer } = useGlobeContext();
  const setLayerStatus = useAppStore((s) => s.setLayerStatus);
  const setLayerCount = useAppStore((s) => s.setLayerCount);
  const visibleBbox = useAppStore((s) => s.visibleBbox);
  const cameraHeight = useAppStore((s) => s.cameraHeight);
  const renderKeyRef = useRef('');
  const { queryParams, usesApiBbox, apiBboxQuery } = useLayerQueryParams(layerId);

  const query = useQuery({
    queryKey: ['layer', layerId, queryParams],
    queryFn: () => layer!.fetchFn!(queryParams),
    enabled: !!layer?.fetchFn && isViewerAlive(viewer) && layer.disponivel,
    retry: 1,
    staleTime: usesApiBbox ? 30_000 : 120_000,
  });

  const visiblePoints = useMemo(() => {
    if (!query.data?.pontos) return [];
    if (usesApiBbox && apiBboxQuery) {
      return selectPointsForViewport(query.data.pontos, null, cameraHeight);
    }
    return selectPointsForViewport(query.data.pontos, visibleBbox, cameraHeight);
  }, [query.data?.pontos, usesApiBbox, apiBboxQuery, visibleBbox, cameraHeight]);

  useEffect(() => {
    if (!layer) return;
    if (query.isLoading) setLayerStatus(layerId, 'loading');
    else if (query.isError) setLayerStatus(layerId, 'error');
    else if (query.data) {
      if (visiblePoints.length === 0) setLayerStatus(layerId, 'empty');
      else setLayerStatus(layerId, 'success');
      setLayerCount(layerId, visiblePoints.length, query.data.totalMatching ?? query.data.count);
    }
  }, [
    query.isLoading,
    query.isError,
    query.data,
    visiblePoints.length,
    layer,
    layerId,
    setLayerStatus,
    setLayerCount,
  ]);

  useEffect(() => {
    if (!isViewerAlive(viewer) || !query.data) return;
    const activeViewer = viewer;

    const key = `${layerId}:${visiblePoints.length}:${visibleBbox?.minLatitude ?? ''}:${visibleBbox?.maxLongitude ?? ''}:${cameraHeight ?? ''}`;
    if (renderKeyRef.current === key && visiblePoints.length > 0) return;
    renderKeyRef.current = key;

    try {
      renderLayerPoints(activeViewer, layerId, visiblePoints);
    } catch (err) {
      console.warn(`[BioScan] Falha ao desenhar camada ${layerId}:`, err);
    }
  }, [viewer, query.data, layerId, visiblePoints, visibleBbox, cameraHeight]);

  useEffect(() => {
    if (query.isError) {
      console.warn(`[BioScan] Camada ${layerId}:`, humanApiError(query.error));
    }
  }, [query.isError, query.error, layerId]);

  useEffect(() => {
    return () => {
      if (!isViewerAlive(viewer)) return;
      try {
        removeLayer(viewer, layerId);
      } catch {
        /* ignore */
      }
    };
  }, [viewer, layerId]);

  return null;
}

function GeoJsonLayerQuery({ layerId }: { layerId: string }) {
  const layer = getLayerById(layerId);
  const { viewer } = useGlobeContext();
  const setLayerStatus = useAppStore((s) => s.setLayerStatus);
  const setLayerCount = useAppStore((s) => s.setLayerCount);

  const query = useQuery({
    queryKey: ['layer', layerId],
    queryFn: () => layer!.fetchGeoJsonFn!(),
    enabled: !!layer?.fetchGeoJsonFn && isViewerAlive(viewer) && layer.disponivel,
    retry: 1,
    staleTime: 120_000,
  });

  useEffect(() => {
    if (!layer) return;
    if (query.isLoading) setLayerStatus(layerId, 'loading');
    else if (query.isError) setLayerStatus(layerId, 'error');
    else if (query.data) {
      if (query.data.features.length === 0) setLayerStatus(layerId, 'empty');
      else setLayerStatus(layerId, 'success');
      setLayerCount(layerId, query.data.features.length, query.data.count);
    }
  }, [query.isLoading, query.isError, query.data, layer, layerId, setLayerStatus, setLayerCount]);

  useEffect(() => {
    if (!isViewerAlive(viewer) || !query.data) return;
    const activeViewer = viewer;
    void renderAlertPolygons(activeViewer, layerId, query.data).catch((err) => {
      console.warn(`[BioScan] Falha ao desenhar camada ${layerId}:`, err);
    });
  }, [viewer, query.data, layerId]);

  useEffect(() => {
    if (query.isError) {
      console.warn(`[BioScan] Camada ${layerId}:`, humanApiError(query.error));
    }
  }, [query.isError, query.error, layerId]);

  useEffect(() => {
    return () => {
      if (!isViewerAlive(viewer)) return;
      try {
        removeAlertPolygons(viewer, layerId);
      } catch {
        /* ignore */
      }
    };
  }, [viewer, layerId]);

  return null;
}

function ImageryLayerHost({ layerId }: { layerId: string }) {
  const layer = getLayerById(layerId);
  const { viewer } = useGlobeContext();
  const sstDate = useAppStore((s) => s.sstDate);
  const sstEndDate = useAppStore((s) => s.sstEndDate);
  const setLayerStatus = useAppStore((s) => s.setLayerStatus);

  useEffect(() => {
    if (!layer?.imagery || !layer.disponivel) return;
    if (!isViewerAlive(viewer)) return;
    if (layerId === SST_ANOMALY_LAYER_ID && !sstEndDate) {
      setLayerStatus(layerId, 'loading');
      return;
    }
    const date =
      layerId === SST_ANOMALY_LAYER_ID
        ? sstEndDate && sstDate > sstEndDate
          ? sstEndDate
          : sstDate
        : undefined;
    if (!date) return;

    try {
      showImageryLayer(
        viewer,
        layerId,
        layer.imagery.urlForDate(date),
        layer.imagery.maximumLevel,
        layer.imagery.credit,
      );
      setLayerStatus(layerId, 'success');
    } catch (err) {
      setLayerStatus(layerId, 'error');
      console.warn(`[BioScan] Falha ao desenhar camada ${layerId}:`, err);
    }

    return () => {
      if (!isViewerAlive(viewer)) return;
      try {
        removeImageryLayer(viewer, layerId);
      } catch {
        /* ignore */
      }
    };
  }, [viewer, layer, layerId, sstDate, sstEndDate, setLayerStatus]);

  return null;
}

function LayerHost({ layerId }: { layerId: string }) {
  const layer = getLayerById(layerId);
  if (!layer) return null;
  if (layer.mode === 'imagery') return <ImageryLayerHost layerId={layerId} />;
  if (layer.mode === 'geoJson') return <GeoJsonLayerQuery layerId={layerId} />;
  return <PointLayerQuery layerId={layerId} />;
}

export function useGlobeLayers() {
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);
  const sstDate = useAppStore((s) => s.sstDate);
  const sstEndDate = useAppStore((s) => s.sstEndDate);
  const setSstDate = useAppStore((s) => s.setSstDate);
  const setSstEndDate = useAppStore((s) => s.setSstEndDate);
  const { viewer } = useGlobeContext();

  useVisibleBbox();

  useEffect(() => {
    if (!activeLayerIds.includes(SST_ANOMALY_LAYER_ID)) return;
    let cancelled = false;
    void resolveLatestSstDate()
      .then((endDate) => {
        if (cancelled) return;
        setSstEndDate(endDate);
        if (!sstEndDate || sstDate > endDate) setSstDate(endDate);
      })
      .catch(() => {
        if (cancelled) return;
        setSstEndDate(sstDate);
      });
    return () => {
      cancelled = true;
    };
  }, [activeLayerIds, setSstDate, setSstEndDate, sstDate, sstEndDate]);

  useEffect(() => {
    if (!isViewerAlive(viewer)) return;
    const activeViewer = viewer;

    const activeSet = new Set(activeLayerIds);
    const toRemove: string[] = [];

    for (let i = 0; i < activeViewer.dataSources.length; i++) {
      const ds = activeViewer.dataSources.get(i);
      const name = ds.name ?? '';
      if (name.startsWith('bioscan-')) {
        const id = name.replace('bioscan-', '');
        if (!activeSet.has(id)) toRemove.push(id);
      }
    }

    for (const id of toRemove) {
      try {
        removeLayer(activeViewer, id);
        removeAlertPolygons(activeViewer, id);
      } catch {
        /* ignore */
      }
    }

    if (!activeSet.has(SST_ANOMALY_LAYER_ID)) {
      try {
        removeImageryLayer(activeViewer, SST_ANOMALY_LAYER_ID);
      } catch {
        /* ignore */
      }
    }
  }, [activeLayerIds, viewer]);

  return (
    <>
      {activeLayerIds.map((id) => (
        <LayerHost key={id} layerId={id} />
      ))}
    </>
  );
}

export function GlobeLayersHost() {
  return useGlobeLayers();
}
