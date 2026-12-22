import { useEffect, useRef } from 'react';
import { flyToBbox } from '../globe/camera';
import { useGlobeContext } from '../globe/GlobeContext';
import { PACIFIC_SOUTH_AMERICA_BBOX, SST_ANOMALY_LAYER_ID } from '../layers/anomalia-sst-gibs/sstAnomaly';
import { useAppStore } from '../store/useAppStore';

export function useEnsoGlobe() {
  const activeDomain = useAppStore((s) => s.activeDomain);
  const activeLayerIds = useAppStore((s) => s.activeLayerIds);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const { viewer } = useGlobeContext();
  const focusedRef = useRef(false);

  useEffect(() => {
    if (activeDomain !== 'enso') {
      focusedRef.current = false;
      return;
    }
    if (!viewer || viewer.isDestroyed() || focusedRef.current) return;

    focusedRef.current = true;
    if (!activeLayerIds.includes(SST_ANOMALY_LAYER_ID)) {
      toggleLayer(SST_ANOMALY_LAYER_ID);
    }
    flyToBbox(viewer, PACIFIC_SOUTH_AMERICA_BBOX);
  }, [activeDomain, activeLayerIds, toggleLayer, viewer]);
}
